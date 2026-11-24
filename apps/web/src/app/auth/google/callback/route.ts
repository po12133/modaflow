import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { ApiError, api, apiRequest, persistSessionFromResponse } from "@/lib/api";
import { homeFor } from "@/lib/dal";
import { flowCookie, GOOGLE_COOKIE, type GoogleNotice, parseFlow } from "@/lib/google-flow";
import type { Me } from "@/lib/types";

async function signIn(code: string, flow: { nonce: string; verifier: string }): Promise<GoogleNotice | null> {
  try {
    const { response } = await apiRequest("/auth/google/callback", {
      method: "POST",
      body: { code, codeVerifier: flow.verifier, nonce: flow.nonce },
      auth: false,
    });
    await persistSessionFromResponse(response);
    return null;
  } catch (error) {
    return error instanceof ApiError && error.code === "ACCOUNT_SUSPENDED" ? "suspended" : "error";
  }
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const store = await cookies();
  const flow = parseFlow(store.get(GOOGLE_COOKIE)?.value);
  store.set(GOOGLE_COOKIE, "", { ...flowCookie, maxAge: 0 });

  if (params.get("error") === "access_denied") redirect("/login");
  const code = params.get("code");
  if (!flow || !code || params.get("state") !== flow.state) redirect("/login?google=error");

  const notice = await signIn(code, flow);
  if (notice) redirect(`/login?google=${notice}`);
  redirect(homeFor(await api<Me>("/auth/me")));
}
