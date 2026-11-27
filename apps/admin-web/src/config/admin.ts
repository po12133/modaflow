import {
  Activity,
  BarChart3,
  DatabaseBackup,
  Gauge,
  Inbox,
  Bell,
  Building2,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Layers,
  Mail,
  Percent,
  Receipt,
  Settings,
  Tags,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export const ADMIN_NAV: [string, string, LucideIcon][] = [
  ["/", "Dashboard", LayoutDashboard],
  ["/negocios", "Negocios", Building2],
  ["/usuarios", "Usuarios", Users],
  ["/planes", "Planes", Layers],
  ["/descuentos", "Descuentos", Percent],
  ["/categorias", "Categorías", Tags],
  ["/suscripciones", "Suscripciones", CreditCard],
  ["/pagos", "Pagos", Receipt],
  ["/estadisticas", "Estadísticas", BarChart3],
  ["/analitica", "Analítica del sitio", Activity],
  ["/consumo", "Consumo", Gauge],
  ["/gastos", "Gastos", Wallet],
  ["/mensajes", "Mensajes", Inbox],
  ["/notificaciones", "Notificaciones", Bell],
  ["/correos", "Correos", Mail],
  ["/auditoria", "Auditoría", ClipboardList],
  ["/equipo", "Equipo", UserCog],
  ["/backups", "Backups", DatabaseBackup],
  ["/configuracion", "Configuración", Settings],
];

export const ADMIN_PERIODS: [string, string][] = [
  ["today", "Hoy"],
  ["last7", "Últimos 7 días"],
  ["this_month", "Este mes"],
  ["last_month", "Mes anterior"],
  ["this_year", "Este año"],
  ["custom", "Personalizado"],
];

export const SUBSCRIPTION_STATUS_TONES: Record<string, string> = {
  TRIALING: "bg-[#e7efff] text-[#2357b8]",
  ACTIVE: "bg-success/15 text-success-foreground",
  EXPIRED: "bg-amber/15 text-[#7a4f00]",
  SUSPENDED: "bg-destructive/10 text-destructive",
  CANCELED: "bg-muted text-ink-2",
};

export const HISTORY_LABELS: Record<string, string> = {
  TRIAL_STARTED: "Inicio de prueba",
  TRIAL_EXTENDED: "Prueba extendida",
  ACTIVATED: "Activación",
  RENEWED: "Renovación",
  PLAN_CHANGED: "Cambio de plan",
  SUSPENDED: "Suspensión",
  REACTIVATED: "Reactivación",
  CANCELED: "Cancelación",
  EXPIRED: "Vencimiento",
  REFERRAL_REWARDED: "Días gratis por invitación",
};
