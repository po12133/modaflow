export interface ContactInfo {
  name: string;
  email: string | null;
  whatsapp: string | null;
}

export interface SupportMessage {
  id: string;
  subject: string;
  message: string;
  status: "NEW" | "ATTENDED";
  createdAt: string;
  attendedAt: string | null;
}
