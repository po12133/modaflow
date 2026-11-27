import { describe, expect, it } from "vitest";
import { contactSchema, supportSchema, whatsappLink } from "./contact-schemas";

describe("contact schemas", () => {
  it("accepts a complete contact message and normalizes it", () => {
    const r = contactSchema.safeParse({ name: " Ana ", email: " ANA@Correo.com ", phone: "", subject: "Consulta", message: "Quiero saber más del plan Pro." });
    expect(r.success && r.data).toMatchObject({ name: "Ana", email: "ana@correo.com", phone: null });
  });

  it("rejects short or invalid fields", () => {
    const r = contactSchema.safeParse({ name: "A", email: "no", phone: "", subject: "x", message: "corto" });
    expect(r.success ? [] : r.error.issues.map((i) => i.path[0])).toEqual(["subject", "message", "name", "email"]);
    expect(supportSchema.safeParse({ subject: "Error al vender", message: "No puedo cobrar con QR desde ayer." }).success).toBe(true);
  });

  it("builds WhatsApp links from stored numbers", () => {
    expect(whatsappLink("+591 700-00000")).toBe("https://wa.me/59170000000");
  });
});
