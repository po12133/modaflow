import { NextResponse, type NextRequest } from "next/server";
import { getExpenseReceiptUrl } from "@/services/expenses";
import { forwardExpenseReceipt } from "@/services/upload-proxy";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest, { params }: RouteContext<"/api/expenses/[id]/receipt">) {
  const { id } = await params;
  if (!UUID.test(id)) return NextResponse.json({ statusCode: 404, code: "EXPENSE_NOT_FOUND", message: "No se encontró el gasto." }, { status: 404 });
  return forwardExpenseReceipt(request, id);
}

export async function GET(_request: NextRequest, { params }: RouteContext<"/api/expenses/[id]/receipt">) {
  const { id } = await params;
  if (!UUID.test(id)) return new NextResponse("No encontrado", { status: 404 });
  try {
    const { url } = await getExpenseReceiptUrl(id);
    return NextResponse.redirect(url);
  } catch {
    return new NextResponse("No se pudo abrir el comprobante.", { status: 404 });
  }
}
