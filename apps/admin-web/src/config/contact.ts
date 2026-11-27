import type { ContactSource, ContactStatus } from "@/types/contact";

export const CONTACT_SOURCE_LABELS: Record<ContactSource, string> = { PUBLIC: "Sitio web", CUSTOMER: "Cliente" };

export const CONTACT_FILTERS: { label: string; status?: ContactStatus; source?: ContactSource }[] = [
  { label: "Sin atender", status: "NEW" },
  { label: "Atendidos", status: "ATTENDED" },
  { label: "Sitio web", source: "PUBLIC" },
  { label: "Clientes", source: "CUSTOMER" },
  { label: "Todos" },
];
