import { Globe, Store, UserRound, type LucideIcon } from "lucide-react";

export interface SettingsSection {
  href: string;
  label: string;
  hint: string;
  icon: LucideIcon;
}

export const SETTINGS_SECTIONS: SettingsSection[] = [
  { href: "/dashboard/configuracion", label: "Tienda", hint: "Nombre, WhatsApp, dirección, ubicación, logo y colores", icon: Store },
  { href: "/dashboard/catalogo/configuracion", label: "Catálogo online", hint: "Publicación, mensaje de bienvenida y prendas agotadas", icon: Globe },
  { href: "/dashboard/cuenta", label: "Mi cuenta", hint: "Tu nombre, correo y contraseña", icon: UserRound },
];
