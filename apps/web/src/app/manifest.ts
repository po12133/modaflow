import type { MetadataRoute } from "next";
import { BRAND_COLORS } from "@modaflow/ui/config/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ModaFlow",
    short_name: "ModaFlow",
    description: "Inventario, ventas y reportes para tu tienda de ropa.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: BRAND_COLORS.moradoModa,
    icons: [
      { src: "/brand/app-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/app-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
