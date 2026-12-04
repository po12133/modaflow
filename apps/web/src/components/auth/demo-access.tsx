import Link from "next/link";
import { Store } from "lucide-react";
import { Button } from "@modaflow/ui/components/ui/button";
import { cn } from "@modaflow/ui/lib/utils";
import { getDemoAccess } from "@/lib/dal";
import { DemoSignIn } from "./demo-sign-in";

/** Public entry points to the demo: its panel (no password) and its online catalog. */
export async function DemoAccessButtons({ className, buttonClassName }: { className?: string; buttonClassName?: string }) {
  const demo = await getDemoAccess();
  if (!demo.available) return null;
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row", className)}>
      <DemoSignIn label="Panel demo" className={buttonClassName} />
      {demo.catalogSlug && (
        <Button asChild variant="outline" size="lg" className={cn("w-full", buttonClassName)}>
          <Link href={`/${demo.catalogSlug}`} target="_blank" rel="noopener">
            <Store className="size-4" aria-hidden="true" />
            Catálogo demo
          </Link>
        </Button>
      )}
    </div>
  );
}
