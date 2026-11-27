import { describe, expect, it } from "vitest";
import { nextHistory, parentPath, previousPage } from "./back-navigation";

describe("parentPath", () => {
  it("goes one level up inside the dashboard", () => {
    expect(parentPath("/dashboard/productos/abc")).toBe("/dashboard/productos");
    expect(parentPath("/dashboard/productos")).toBe("/dashboard");
  });

  it("skips folders without a page and applies overrides", () => {
    expect(parentPath("/dashboard/suscripcion/pago/123")).toBe("/dashboard/suscripcion");
    expect(parentPath("/dashboard/ventas/nueva")).toBe("/dashboard");
    expect(parentPath("/dashboard/inventario")).toBe("/dashboard/productos");
  });

  it("has no parent on the dashboard home or outside it", () => {
    expect(parentPath("/dashboard")).toBeNull();
    expect(parentPath("/login")).toBeNull();
  });
});

describe("history stack", () => {
  it("replaces the entry when only the query changes, like switching tabs", () => {
    const stack = nextHistory(["/dashboard", "/dashboard/catalogo/solicitudes?tab=nuevas"], "/dashboard/catalogo/solicitudes?tab=listas");
    expect(stack).toEqual(["/dashboard", "/dashboard/catalogo/solicitudes?tab=listas"]);
  });

  it("truncates when returning to a page already in the stack", () => {
    expect(nextHistory(["/dashboard", "/dashboard/ventas", "/dashboard/ventas/1"], "/dashboard/ventas")).toEqual(["/dashboard", "/dashboard/ventas"]);
  });

  it("returns the previous page with a different path", () => {
    expect(previousPage(["/dashboard", "/dashboard/catalogo/solicitudes?tab=listas"], "/dashboard/catalogo/solicitudes")).toBe("/dashboard");
    expect(previousPage(["/dashboard"], "/dashboard")).toBeNull();
  });
});
