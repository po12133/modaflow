import type { NextRequest } from "next/server";
import { uuid } from "@/lib/actions";
import { forwardImageUpload } from "@/services/upload-proxy";

export async function POST(request: NextRequest) {
  const version = request.nextUrl.searchParams.get("version");
  if (version !== null) {
    if (!uuid.safeParse(version).success) return Response.json({ message: "Versión de plan no válida." }, { status: 400 });
    return forwardImageUpload(request, `/admin/settings/plan-qrs/${version}`);
  }
  return forwardImageUpload(request, "/admin/settings/payment-qr");
}
