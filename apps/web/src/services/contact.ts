import "server-only";
import { cache } from "react";
import { api } from "@/lib/api";
import type { ContactInfo, SupportMessage } from "@/types/contact";

const FALLBACK: ContactInfo = { name: "ModaFlow", email: null, whatsapp: null };

export const getContactInfo = cache(() => api<ContactInfo>("/contact/info", { auth: false }).catch(() => FALLBACK));

export const getSupportMessages = () => api<SupportMessage[]>("/support/messages");
