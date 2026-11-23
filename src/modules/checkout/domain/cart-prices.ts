/**
 * Precios del carrito frente al POS. El precio que manda es el del POS (el mismo que se cobra al crear el pedido):
 * el carrito guarda el precio de cuando se agregó el producto, y puede quedar viejo.
 */

export interface CartPriceItem {
  variantId: string;
  name: string;
  price: number;
}

export interface CartPriceChange {
  name: string;
  from: number;
  to: number;
}

/**
 * Devuelve los ítems con el precio del POS (por variantId) y la lista de lo que cambió.
 * Un variantId sin precio válido del POS conserva su precio.
 */
export function aplicarPreciosDelPos<T extends CartPriceItem>(
  items: T[],
  precios: Record<string, number>,
): { items: T[]; cambios: CartPriceChange[] } {
  const cambios: CartPriceChange[] = [];
  const actualizados = items.map((item) => {
    const to = precios[item.variantId];
    if (typeof to !== "number" || !Number.isFinite(to) || to <= 0 || to === item.price) return item;
    cambios.push({ name: item.name, from: item.price, to });
    return { ...item, price: to };
  });
  return { items: actualizados, cambios };
}
