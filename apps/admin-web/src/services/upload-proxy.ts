import "server-only";
import type { NextRequest } from "next/server";
import { forwardImageUpload as forward } from "@modaflow/ui/lib/upload-proxy";
import { ADMIN_API_URL, ADMIN_SESSION_COOKIE } from "@/config/session";

export function forwardImageUpload(request: NextRequest, path: string) {
  return forward(request, { apiUrl: ADMIN_API_URL, cookie: ADMIN_SESSION_COOKIE, path });
}

export function forwardExpenseReceipt(request: NextRequest, id: string) {
  return forward(request, {
    apiUrl: ADMIN_API_URL,
    cookie: ADMIN_SESSION_COOKIE,
    path: `/admin/expenses/${id}/receipt`,
    missingMessage: "No se recibió el comprobante.",
    tooLargeMessage: "El comprobante supera los 10 MB.",
    fileName: "comprobante",
  });
}

export function forwardBackupUpload(request: NextRequest) {
  return forward(request, {
    apiUrl: ADMIN_API_URL,
    cookie: ADMIN_SESSION_COOKIE,
    path: "/admin/backups/import",
    maxBytes: 500 * 1024 * 1024,
    missingMessage: "No se recibió el archivo de backup.",
    tooLargeMessage: "El backup supera los 500 MB.",
    fileName: "backup.mfbackup",
  });
}

export function forwardDemoUpload(request: NextRequest) {
  return forward(request, {
    apiUrl: ADMIN_API_URL,
    cookie: ADMIN_SESSION_COOKIE,
    path: "/admin/demo/import",
    maxBytes: 300 * 1024 * 1024,
    missingMessage: "No se recibió el archivo de la demo.",
    tooLargeMessage: "El archivo de la demo supera los 300 MB.",
    fileName: "demo.mfdemo",
  });
}
