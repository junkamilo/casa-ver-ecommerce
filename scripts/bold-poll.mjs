/**
 * Concilia cada 60 s los pedidos PENDING de Bold con la tienda local, mientras el webhook no llegue.
 * Llama al mismo endpoint de respaldo (/api/cron/bold-fallback), que consulta el estado del link en Bold
 * y, si está pagado, marca el pedido como pagado y lo envía al POS.
 *
 * Uso: npm run bold:poll            (con `npm run dev` corriendo en el puerto 3000)
 *      npm run bold:poll -- --port=3001 --every=30
 */
const port = process.argv.find((a) => a.startsWith("--port="))?.slice("--port=".length) ?? "3000";
const every = Number(process.argv.find((a) => a.startsWith("--every="))?.slice("--every=".length) ?? "60");
const url = `http://localhost:${port}/api/cron/bold-fallback`;

async function tick() {
  const hora = new Date().toLocaleTimeString("es-CO");
  try {
    const res = await fetch(url, { cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.log(`[${hora}] HTTP ${res.status}`, data.error ?? "");
      return;
    }
    const marcados = (data.details ?? []).filter((d) => d.action === "marked_paid");
    const errores = (data.details ?? []).filter((d) => String(d.action).startsWith("error"));
    console.log(`[${hora}] revisados ${data.checked ?? 0} · pagados ahora ${data.updated ?? 0} · errores ${data.errors ?? 0}`);
    for (const d of marcados) console.log(`   ✔ ${d.orderNumber} marcado como pagado`);
    for (const d of errores) console.log(`   ✘ ${d.orderNumber}: ${d.action}`);
  } catch (err) {
    console.log(`[${hora}] sin conexión con ${url}: ${err.message}`);
  }
}

console.log(`Conciliación Bold cada ${every} s → ${url} (Ctrl+C para parar)`);
await tick();
setInterval(tick, every * 1000);
