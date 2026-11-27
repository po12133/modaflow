import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@modaflow/ui/components/ui/button";

export function NewProductButton() {
  return (
    <Button asChild size="lg" className="h-11 bg-brand-gradient font-bold">
      <Link href="/dashboard/productos/nuevo">
        <Plus aria-hidden="true" /> Registrar prenda
      </Link>
    </Button>
  );
}
