import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { rateLimit, getClientIP, RATE_LIMIT_CONFIGS } from "@/lib/ratelimit";
import { resolvePosLinePrices } from "@/modules/checkout/infrastructure/pos-line-prices";

const bodySchema = z.object({
  variantIds: z.array(z.string().min(1)).min(1).max(50),
});

/**
 * Precio actual de cada variante del carrito, consultado al POS: el mismo que se cobra al crear el pedido.
 * El carrito lo usa al cargar y al entrar al checkout, para que lo que se muestra sea lo que se cobra.
 */
export async function POST(request: NextRequest) {
  const ip = getClientIP(request);
  const rateLimitResult = await rateLimit(`${ip}:cart`, RATE_LIMIT_CONFIGS.cart);
  if (!rateLimitResult.success) {
    return NextResponse.json(
      { ok: false, error: "Demasiadas solicitudes. Intenta de nuevo más tarde." },
      { status: 429, headers: { "Retry-After": String(rateLimitResult.retryAfter) } },
    );
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Datos inválidos" }, { status: 400 });
  }

  const ids = [...new Set(parsed.data.variantIds)];
  try {
    const precios = await resolvePosLinePrices(ids.map((variantId) => ({ variantId, name: variantId })));
    return NextResponse.json({ ok: true, prices: Object.fromEntries(precios) });
  } catch {
    // Sin precios del POS, el carrito conserva los suyos; el pedido se confirma igual con el precio del POS.
    return NextResponse.json({ ok: false, message: "No pudimos consultar los precios." }, { status: 503 });
  }
}
