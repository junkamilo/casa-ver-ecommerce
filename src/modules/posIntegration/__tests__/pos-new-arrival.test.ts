import { mapPosLabels } from "../domain/pos-mapper";

describe("etiqueta NEW_ARRIVAL del POS (Nuevos ingresos)", () => {
  it("marca el producto como nuevo ingreso", () => {
    expect(mapPosLabels([{ code: "NEW_ARRIVAL", assignedAt: null }]).isNewArrival).toBe(true);
  });

  it("sin la etiqueta NEW_ARRIVAL no es nuevo ingreso desde el POS", () => {
    expect(mapPosLabels([{ code: "PRODUCT_NEW", assignedAt: null }]).isNewArrival).toBe(false);
  });
});
