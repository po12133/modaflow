import { describe, expect, it } from "vitest";
import { pageMetadata } from "./seo";

describe("pageMetadata", () => {
  it("shares the page title and canonical path", () => {
    const m = pageMetadata("Contáctanos", "Escríbenos.", "/contacto");
    expect(m.alternates?.canonical).toBe("/contacto");
    expect(m.openGraph).toMatchObject({ title: "Contáctanos · ModaFlow", description: "Escríbenos.", url: "/contacto" });
    expect(m.twitter).toMatchObject({ title: "Contáctanos · ModaFlow", images: ["/opengraph-image"] });
    expect(m.openGraph).toMatchObject({ images: [{ url: "/opengraph-image" }] });
  });
});
