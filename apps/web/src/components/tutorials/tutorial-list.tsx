import Link from "next/link";
import { Boxes, Camera, ChartLine, ChevronRight, CreditCard, Globe, Inbox, ShoppingCart, type LucideIcon } from "lucide-react";
import type { Tutorial, TutorialIcon } from "@/types/tutorials";

const ICONS: Record<TutorialIcon, LucideIcon> = {
  camera: Camera,
  cart: ShoppingCart,
  globe: Globe,
  inbox: Inbox,
  boxes: Boxes,
  chart: ChartLine,
  card: CreditCard,
};

export function TutorialList({ tutorials }: { tutorials: readonly Tutorial[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {tutorials.map((t) => {
        const Icon = ICONS[t.icon];
        return (
          <li key={t.slug}>
            <Link
              href={`/dashboard/tutoriales/${t.slug}`}
              className="flex h-full items-center gap-3 rounded-2xl border bg-card p-4 shadow-sm hover:border-ring"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{t.title}</span>
                <span className="block text-xs text-muted-foreground">{t.summary}</span>
                <span className="mt-1 block text-xs font-semibold text-primary">{t.steps.length} pasos</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
