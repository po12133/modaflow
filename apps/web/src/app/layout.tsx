import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Poppins } from "next/font/google";
import { BRAND_COLORS, BRAND_ICONS, BRAND_SLOGAN } from "@modaflow/ui/config/brand";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const poppins = Poppins({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const SITE_DESCRIPTION = "Inventario, ventas, catálogo online y reportes para tiendas de ropa en Bolivia, desde tu celular. Prueba gratis 14 días.";

export const metadata: Metadata = {
  title: {
    default: `ModaFlow — ${BRAND_SLOGAN} Gestiona tu tienda de ropa desde el celular`,
    template: "%s · ModaFlow",
  },
  description: SITE_DESCRIPTION,
  metadataBase: new URL(process.env.WEB_APP_URL ?? "http://localhost:3000"),
  applicationName: "ModaFlow",
  openGraph: {
    type: "website",
    siteName: "ModaFlow",
    locale: "es_BO",
    title: "ModaFlow — Gestiona tu tienda de ropa desde el celular",
    description: SITE_DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: "ModaFlow — Gestiona tu tienda de ropa desde el celular", description: SITE_DESCRIPTION },
  icons: BRAND_ICONS,
};

export const viewport: Viewport = {
  themeColor: BRAND_COLORS.moradoModa,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${jakarta.variable} ${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
