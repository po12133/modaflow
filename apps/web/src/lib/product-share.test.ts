import { describe, expect, it } from "vitest";
import { allSelected, groupShareText, inventoryView, productLine, togglePage, toggleSelected } from "./product-share";

const base = { name: "Short de jean", salePrice: "110.00", sizes: ["36", "38"], slug: "short-de-jean-p00001", catalogPublished: true, totalStock: 4 };
const URL = "https://modaflow.test/mi-tienda";

describe("product share", () => {
  it("adds the catalog link only for published products", () => {
    expect(productLine(base, URL)).toBe(`• Short de jean — Bs 110 (36, 38)\n  ${URL}/producto/short-de-jean-p00001`);
    expect(productLine({ ...base, catalogPublished: false, sizes: [], totalStock: 0 }, URL)).toBe("• Short de jean — Bs 110 · agotado");
  });

  it("builds a group message with the catalog link", () => {
    const text = groupShareText("Mi Tienda", URL, [base, { ...base, name: "Blusa", catalogPublished: false }]);
    expect(text.startsWith("Mira estas 2 prendas de Mi Tienda:")).toBe(true);
    expect(text.endsWith(`Catálogo: ${URL}`)).toBe(true);
  });

  it("reads the saved view and toggles selections across pages", () => {
    expect(inventoryView("list")).toBe("list");
    expect(inventoryView("otra")).toBe("cards");
    const a = { ...base, id: "a" };
    const b = { ...base, id: "b" };
    const c = { ...base, id: "c" };
    expect(toggleSelected([a], b).map((i) => i.id)).toEqual(["a", "b"]);
    expect(toggleSelected([a, b], a).map((i) => i.id)).toEqual(["b"]);
    const withPage = togglePage([a], [b, c]);
    expect(withPage.map((i) => i.id)).toEqual(["a", "b", "c"]);
    expect(allSelected(new Set(["a", "b", "c"]), [b, c])).toBe(true);
    expect(togglePage(withPage, [b, c]).map((i) => i.id)).toEqual(["a"]);
  });
});
