import type { EmailGroup, EmailLogStatus } from "@/types/emails";

export const EMAIL_GROUP_LABELS: Record<EmailGroup, string> = {
  ACCOUNT: "Cuenta",
  SUBSCRIPTION: "Suscripción y pagos",
  TEAM: "Avisos al equipo",
};

export const EMAIL_STATUS: Record<EmailLogStatus, { label: string; tone: string }> = {
  SENT: { label: "Enviado", tone: "bg-success/15 text-success-foreground" },
  FAILED: { label: "Falló", tone: "bg-destructive/10 text-destructive" },
  SKIPPED: { label: "Sin correo configurado", tone: "bg-amber/15 text-[#7a4f00]" },
  DISABLED: { label: "Desactivado", tone: "bg-muted text-ink-2" },
};
