"use client";

import { useState } from "react";
import { LOCALE } from "../constants";
import type { CartPriceChange } from "@/modules/checkout/domain/cart-prices";

/**
 * Avisa que el precio de algún producto del carrito cambió al consultar al POS. Flota arriba y no mueve el
 * diseño del checkout. Se puede cerrar; vuelve a aparecer solo si cambia la lista de precios.
 */
export default function AvisoPreciosActualizados({ cambios }: { cambios: CartPriceChange[] }) {
  const clave = cambios.map((c) => `${c.name}:${c.from}:${c.to}`).join("|");
  const [cerradoPara, setCerradoPara] = useState<string | null>(null);

  if (cambios.length === 0 || cerradoPara === clave) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-4 top-4 z-50 mx-auto max-w-md rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 shadow-lg"
    >
      <p className="font-semibold">Actualizamos el precio de tu compra</p>
      <ul className="mt-1 space-y-0.5">
        {cambios.map((c) => (
          <li key={`${c.name}-${c.to}`}>
            {c.name}: de ${c.from.toLocaleString(LOCALE)} a ${c.to.toLocaleString(LOCALE)}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => setCerradoPara(clave)}
        className="mt-2 text-xs font-bold underline"
      >
        Entendido
      </button>
    </div>
  );
}
