import type { NextRequest } from "next/server";
import { forwardDemoUpload } from "@/services/upload-proxy";

export async function POST(request: NextRequest) {
  return forwardDemoUpload(request);
}
