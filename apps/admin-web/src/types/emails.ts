export type EmailLogStatus = "SENT" | "FAILED" | "SKIPPED" | "DISABLED";
export type EmailGroup = "ACCOUNT" | "SUBSCRIPTION" | "TEAM";

export interface EmailKind {
  kind: string;
  label: string;
  group: EmailGroup;
  required: boolean;
  secret: boolean;
  enabled: boolean;
  sent: number;
  failed: number;
}

export interface EmailKindsView {
  statsDays: number;
  emailConfigured: boolean;
  items: EmailKind[];
}

interface Named {
  id: string;
  name: string;
}

export interface EmailLogRow {
  id: string;
  kind: string;
  label: string;
  recipients: string[];
  subject: string;
  status: EmailLogStatus;
  error: string | null;
  resendOfId: string | null;
  createdAt: string;
  resendable: boolean;
  user: Named | null;
  tenant: Named | null;
  staff: Named | null;
}

export interface EmailLogDetail extends EmailLogRow {
  body: string | null;
}
