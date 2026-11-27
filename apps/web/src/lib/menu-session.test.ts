import { describe, expect, it } from "vitest";
import { type MenuScope, nextMenuOrigin, showsBackButton } from "./menu-session";

const scope: MenuScope = {
  menuPath: "/dashboard/mas",
  inMenu: (p) => p === "/dashboard/mas" || p.startsWith("/dashboard/pagos") || p.startsWith("/dashboard/cuenta"),
};

describe("menu session", () => {
  it("remembers where the menu was opened from", () => {
    expect(nextMenuOrigin(null, "/dashboard/mas", "/dashboard/reportes?periodo=hoy", scope)).toBe("/dashboard/reportes?periodo=hoy");
    expect(nextMenuOrigin(null, "/dashboard/mas", null, scope)).toBe("/dashboard");
  });

  it("keeps the origin inside menu screens and drops it outside", () => {
    expect(nextMenuOrigin("/dashboard/reportes", "/dashboard/pagos", "/dashboard/mas", scope)).toBe("/dashboard/reportes");
    expect(nextMenuOrigin("/dashboard/reportes", "/dashboard/mas", "/dashboard/pagos", scope)).toBe("/dashboard/reportes");
    expect(nextMenuOrigin("/dashboard/reportes", "/dashboard/productos", "/dashboard/pagos", scope)).toBeNull();
    expect(nextMenuOrigin(null, "/dashboard/cuenta", "/dashboard", scope)).toBeNull();
  });

  it("hides the back button on the main tabs and the menu", () => {
    const roots = ["/dashboard", "/dashboard/reportes", "/dashboard/mas"];
    expect(showsBackButton("/dashboard/reportes", "/dashboard", roots)).toBe(false);
    expect(showsBackButton("/dashboard/mas", "/dashboard", roots)).toBe(false);
    expect(showsBackButton("/dashboard/pagos", "/dashboard", roots)).toBe(true);
    expect(showsBackButton("/dashboard", null, roots)).toBe(false);
  });
});
