import Link from "next/link";
import { LogoMark } from "@modaflow/ui/components/brand";

export function StoreFooter() {
  return (
    <footer className="mt-10 pb-24 lg:pb-8">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex justify-center border-t pt-5">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground/80 transition-colors hover:text-muted-foreground">
            <LogoMark className="size-4 opacity-80" /> Hecho con ModaFlow
          </Link>
        </div>
      </div>
    </footer>
  );
}
