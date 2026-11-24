import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api } from "@/lib/api";
import { flowCookie, GOOGLE_COOKIE, newFlow, serializeFlow } from "@/lib/google-flow";

export async function GET() {
  const flow = newFlow();
  let url: string | null = null;
  try {
    ({ url } = await api<{ url: string }>("/auth/google/start", {
      method: "POST",
      body: { state: flow.state, nonce: flow.nonce, codeChallenge: flow.codeChallenge },
      auth: false,
    }));
  } catch {
    url = null;
  }
  if (!url) redirect("/login?google=unavailable");
  (await cookies()).set(GOOGLE_COOKIE, serializeFlow(flow), flowCookie);
  redirect(url);
}
