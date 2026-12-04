"use client";

import { LoaderCircle, MonitorPlay } from "lucide-react";
import { useFormStatus } from "react-dom";
import { Button } from "@modaflow/ui/components/ui/button";
import { enterDemoAction } from "@/actions/demo";
import { cn } from "@modaflow/ui/lib/utils";

function Submit({ label, className }: { label: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="outline" size="lg" disabled={pending} className={cn("w-full", className)}>
      {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <MonitorPlay className="size-4" aria-hidden="true" />}
      {label}
    </Button>
  );
}

/** Enters the shared demo shop's panel without a password. */
export function DemoSignIn({ label = "Panel demo", className }: { label?: string; className?: string }) {
  return (
    <form action={enterDemoAction} className="contents">
      <Submit label={label} className={className} />
    </form>
  );
}
