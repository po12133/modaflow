import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmailDetails } from "@/components/emails/email-details";
import { ResendButton } from "@/components/emails/resend-button";
import { ApiError } from "@/lib/api";
import { getMe } from "@/lib/dal";
import { getEmailLog } from "@/services/admin";

export const metadata: Metadata = { title: "Correo" };

export const instant = false;

async function load(id: string) {
  try {
    return await getEmailLog(id);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) notFound();
    throw error;
  }
}

export default async function EmailDetailPage({ params }: PageProps<"/correos/[id]">) {
  const { id } = await params;
  const [email, me] = await Promise.all([load(id), getMe()]);
  return (
    <div className="grid max-w-3xl gap-4">
      <Link href="/correos" className="text-sm font-semibold text-primary hover:underline">
        ← Correos
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight">{email.label}</h1>
        {me?.role === "SUPERADMIN" && email.resendable && <ResendButton id={email.id} />}
      </div>
      <EmailDetails email={email} />
      <div className="grid gap-2 rounded-2xl border bg-card p-4 shadow-sm">
        <b>{email.subject}</b>
        {email.body ? (
          <pre className="font-sans text-sm whitespace-pre-wrap text-ink-2">{email.body}</pre>
        ) : (
          <p className="text-sm text-muted-foreground">El contenido no se guarda porque incluye un código o enlace de acceso.</p>
        )}
      </div>
    </div>
  );
}
