import "server-only";
import { createHash, randomBytes } from "node:crypto";

export const GOOGLE_COOKIE = "mf_google";
export const GOOGLE_COOKIE_PATH = "/auth/google";

const token = (bytes: number) => randomBytes(bytes).toString("base64url");

export interface GoogleFlow {
  state: string;
  nonce: string;
  verifier: string;
}

export function newFlow(): GoogleFlow & { codeChallenge: string } {
  const flow = { state: token(24), nonce: token(24), verifier: token(32) };
  return { ...flow, codeChallenge: createHash("sha256").update(flow.verifier).digest("base64url") };
}

export const serializeFlow = (f: GoogleFlow) => `${f.state}.${f.nonce}.${f.verifier}`;

export function parseFlow(value: string | undefined): GoogleFlow | null {
  const [state, nonce, verifier] = (value ?? "").split(".");
  return state && nonce && verifier ? { state, nonce, verifier } : null;
}

export const flowCookie = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
  path: GOOGLE_COOKIE_PATH,
  maxAge: 600,
};

export type GoogleNotice = "error" | "suspended" | "unavailable";
