import type { NextRequest } from "next/server";
import type { QrTarget } from "@/config/payment-qrs";
import { isQrSlot, qrApiPath, validQrTarget } from "@/lib/qr-target";
import { forwardImageUpload } from "@/services/upload-proxy";

function targetOf(request: NextRequest): QrTarget | null {
  const version = request.nextUrl.searchParams.get("version");
  if (version !== null) return { version };
  const slot = request.nextUrl.searchParams.get("slot") ?? "general";
  return isQrSlot(slot) ? { slot } : null;
}

export async function POST(request: NextRequest) {
  const target = targetOf(request);
  if (!target || !validQrTarget(target)) return Response.json({ message: "QR no válido." }, { status: 400 });
  return forwardImageUpload(request, qrApiPath(target));
}
