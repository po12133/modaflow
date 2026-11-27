import { redirect } from "next/navigation";
import { getMe, homeFor } from "@/lib/dal";

export async function RedirectIfSignedIn() {
  const me = await getMe().catch(() => null);
  if (me) redirect(homeFor(me));
  return null;
}
