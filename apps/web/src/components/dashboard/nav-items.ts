import {
  Bell,
  Camera,
  ChartLine,
  CreditCard,
  Globe,
  GraduationCap,
  History,
  LifeBuoy,
  House,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Feature not built yet: shows an "En desarrollo" tag. */
  soon?: boolean;
  /** Other route prefixes that belong to this section. */
  also?: string[];
  /** Route prefixes that look like this section but belong to another one. */
  except?: string[];
}

/** Main sections, shared by the desktop sidebar and the mobile bottom bar. */
export const MAIN_NAV: NavItem[] = [
  { href: "/dashboard", label: "Inicio", icon: House },
  { href: "/dashboard/productos", label: "Inventario", icon: Package, also: ["/dashboard/inventario"] },
  { href: "/dashboard/ventas/nueva", label: "Vender", icon: ShoppingCart, also: ["/dashboard/vender"] },
  { href: "/dashboard/reportes", label: "Reportes", icon: ChartLine, also: ["/dashboard/ventas"], except: ["/dashboard/ventas/nueva"] },
  { href: "/dashboard/catalogo", label: "Catálogo", icon: Globe, except: ["/dashboard/catalogo/configuracion"] },
];

export const SETTINGS_ITEM: NavItem = {
  href: "/dashboard/ajustes",
  label: "Configuración",
  icon: Settings,
  also: ["/dashboard/configuracion", "/dashboard/cuenta", "/dashboard/catalogo/configuracion"],
};

export const ACCOUNT_NAV: NavItem[] = [
  { href: "/dashboard/suscripcion", label: "Suscripción", icon: CreditCard },
  { href: "/dashboard/pagos", label: "Historial de pagos", icon: History },
  { href: "/dashboard/notificaciones", label: "Notificaciones", icon: Bell },
  SETTINGS_ITEM,
  { href: "/dashboard/tutoriales", label: "Tutoriales", icon: GraduationCap },
  { href: "/dashboard/soporte", label: "Atención al cliente", icon: LifeBuoy },
];

export const MORE_ITEM: NavItem = { href: "/dashboard/mas", label: "Más", icon: Menu };

export const REGISTER_ITEM: NavItem = { href: "/dashboard/productos/nuevo", label: "Registrar", icon: Camera };

export function isActive(pathname: string, href: string): boolean {
  return href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export function itemActive(pathname: string, item: NavItem): boolean {
  if ((item.except ?? []).some((p) => isActive(pathname, p))) return false;
  return isActive(pathname, item.href) || (item.also ?? []).some((p) => isActive(pathname, p));
}

export const navItem = (href: string): NavItem => MAIN_NAV.find((i) => i.href === href)!;

export const MENU_ITEMS: NavItem[] = [{ ...navItem("/dashboard/catalogo"), label: "Catálogo online" }, ...ACCOUNT_NAV];

export const TAB_ROOTS = [
  "/dashboard",
  "/dashboard/productos",
  "/dashboard/inventario",
  "/dashboard/inventario/movimientos",
  REGISTER_ITEM.href,
  "/dashboard/ventas/nueva",
  "/dashboard/reportes",
];
