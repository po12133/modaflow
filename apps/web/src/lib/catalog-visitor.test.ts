import { describe, expect, it } from "vitest";
import { eventForPath, externalReferrer, isWhatsappHref, utmSourceOf } from "./catalog-visitor";

describe("catalog visitor", () => {
  it("tells product views from page views", () => {
    expect(eventForPath("/mi-tienda/producto/blusa-roja", "mi-tienda")).toEqual({ type: "PRODUCT_VIEW", productSlug: "blusa-roja" });
    expect(eventForPath("/mi-tienda", "mi-tienda")).toEqual({ type: "PAGE_VIEW" });
    expect(eventForPath("/mi-tienda/carrito", "mi-tienda")).toEqual({ type: "PAGE_VIEW" });
  });

  it("keeps only referrers from other sites", () => {
    expect(externalReferrer("https://l.instagram.com/?u=x", "modaflow.bo")).toBe("https://l.instagram.com");
    expect(externalReferrer("https://modaflow.bo/mi-tienda", "modaflow.bo")).toBeUndefined();
    expect(externalReferrer("", "modaflow.bo")).toBeUndefined();
  });

  it("reads the utm source and detects WhatsApp links", () => {
    expect(utmSourceOf("?utm_source=instagram&x=1")).toBe("instagram");
    expect(utmSourceOf("")).toBeUndefined();
    expect(isWhatsappHref("https://wa.me/59170000000?text=hola")).toBe(true);
    expect(isWhatsappHref("https://api.whatsapp.com/send?phone=591")).toBe(true);
    expect(isWhatsappHref("/mi-tienda/carrito")).toBe(false);
    expect(isWhatsappHref(null)).toBe(false);
  });
});
