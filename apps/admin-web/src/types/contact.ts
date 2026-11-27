export type ContactStatus = "NEW" | "ATTENDED";
export type ContactSource = "PUBLIC" | "CUSTOMER";

export interface ContactMessageRow {
  id: string;
  source: ContactSource;
  status: ContactStatus;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  createdAt: string;
  attendedAt: string | null;
  tenant: { id: string; name: string } | null;
  attendedBy: { name: string } | null;
}

export interface ContactMessagePage {
  items: ContactMessageRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  unattended: number;
}
