import { describe, expect, it } from "@jest/globals";
import { aplicarPreciosDelPos } from "../domain/cart-prices";

const item = (variantId: string, name: string, price: number) => ({ variantId, name, price, quantity: 1 });

describe("aplicarPreciosDelPos", () => {
  it("usa el precio del POS y deja constancia del cambio (el carrito tenía el precio viejo)", () => {
    const { items, cambios } = aplicarPreciosDelPos(
      [item("pos-set-1-2", "SET ASIMETRICO PANT", 183900)],
      { "pos-set-1-2": 185100 },
    );
    expect(items[0].price).toBe(185100);
    expect(cambios).toEqual([{ name: "SET ASIMETRICO PANT", from: 183900, to: 185100 }]);
  });

  it("no informa cambios cuando el precio ya coincide", () => {
    const { items, cambios } = aplicarPreciosDelPos([item("a", "Set", 185100)], { a: 185100 });
    expect(items[0].price).toBe(185100);
    expect(cambios).toEqual([]);
  });

  it("conserva el precio de un ítem que el POS no devolvió o con un valor inválido", () => {
    const { items, cambios } = aplicarPreciosDelPos(
      [item("a", "Sin dato", 50000), item("b", "Cero", 60000), item("c", "NaN", 70000)],
      { b: 0, c: Number.NaN },
    );
    expect(items.map((i) => i.price)).toEqual([50000, 60000, 70000]);
    expect(cambios).toEqual([]);
  });

  it("no modifica la lista original", () => {
    const original = [item("a", "Set", 183900)];
    aplicarPreciosDelPos(original, { a: 185100 });
    expect(original[0].price).toBe(183900);
  });
});
