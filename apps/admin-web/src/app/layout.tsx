import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Poppins } from "next/font/google";
import { BRAND_COLORS, BRAND_ICONS } from "@modaflow/ui/config/brand";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-sans", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });
const poppins = Poppins({ variable: "--font-display", subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: "Administración", template: "%s · Admin ModaFlow" },
  description: "Panel interno del equipo de ModaFlow.",
  robots: { index: false, follow: false },
  icons: BRAND_ICONS,
};

export const viewport: Viewport = { themeColor: BRAND_COLORS.moradoModa, width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${jakarta.variable} ${poppins.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
