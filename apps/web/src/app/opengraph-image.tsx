import { ImageResponse } from "next/og";
import { BRAND_COLORS } from "@modaflow/ui/config/brand";
import { brandAssetDataUrl } from "@/services/brand-assets";

export const alt = "ModaFlow: gestiona tu tienda de ropa desde tu celular";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await brandAssetDataUrl("logo-vertical.png");
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 28,
        background: `linear-gradient(135deg, ${BRAND_COLORS.blancoSuave} 0%, #ece8ff 60%, #fde7f0 100%)`,
      }}
    >
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- rendered by ImageResponse
        <img src={logo} alt="" width={382} height={320} />
      ) : (
        <div style={{ fontSize: 96, fontWeight: 800, color: BRAND_COLORS.moradoModa }}>ModaFlow</div>
      )}
      <div style={{ display: "flex", fontSize: 40, fontWeight: 700, color: BRAND_COLORS.azulNoche }}>Gestiona tu tienda de ropa desde tu celular</div>
      <div style={{ display: "flex", fontSize: 28, color: BRAND_COLORS.grisNeutro }}>Inventario, ventas, catálogo online y reportes</div>
    </div>,
    size,
  );
}
