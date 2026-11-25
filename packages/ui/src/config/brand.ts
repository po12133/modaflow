export const BRAND_NAME = "ModaFlow";
export const BRAND_SLOGAN = "Tu negocio fluye.";

export const BRAND_COLORS = {
  moradoModa: "#5B3DF5",
  coralFlow: "#F24B8A",
  azulNoche: "#1B1F3B",
  grisNeutro: "#6B7280",
  blancoSuave: "#F8F9FC",
  verdeExito: "#22C55E",
} as const;

export interface BrandAsset {
  src: string;
  width: number;
  height: number;
}

export const BRAND_ASSETS = {
  horizontal: { src: "/brand/logo-horizontal.png", width: 832, height: 240 },
  horizontalCompact: { src: "/brand/logo-horizontal-compact.png", width: 555, height: 160 },
  vertical: { src: "/brand/logo-vertical.png", width: 573, height: 480 },
  verticalNegative: { src: "/brand/logo-vertical-negativo.png", width: 587, height: 480 },
  isotipo: { src: "/brand/isotipo.png", width: 340, height: 256 },
  appIcon: { src: "/brand/app-icon-192.png", width: 192, height: 192 },
} as const satisfies Record<string, BrandAsset>;

export const BRAND_ICONS = {
  icon: [
    { url: "/favicon.ico", sizes: "48x48" },
    { url: "/brand/app-icon-192.png", type: "image/png", sizes: "192x192" },
    { url: "/brand/app-icon-512.png", type: "image/png", sizes: "512x512" },
  ],
  apple: { url: "/brand/apple-icon.png", sizes: "180x180" },
};
