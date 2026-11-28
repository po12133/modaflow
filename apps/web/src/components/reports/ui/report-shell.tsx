import type { ReactNode } from "react";
import { CalendarDays } from "lucide-react";
import { periodRangeText } from "@/lib/reports";
import { toQuery } from "@modaflow/ui/lib/query";
import type { PeriodParams, ReportPeriodView } from "@/types/reports";
import { LinkSelect } from "@modaflow/ui/components/choice-select";
import { PeriodPicker } from "@modaflow/ui/components/period-picker";
import { ExportButtons } from "./export-buttons";

const TABS = [
  ["", "Resumen"],
  ["/ventas", "Ventas"],
  ["/productos", "Productos"],
  ["/inventario", "Inventario"],
  ["/catalogo", "Catálogo"],
] as const;

export function ReportShell({
  title,
  store,
  period,
  periodQuery,
  exportQuery,
  tab,
  advanced,
  children,
}: {
  title: string;
  store: string;
  period: ReportPeriodView;
  periodQuery: PeriodParams;
  exportQuery?: Record<string, string | undefined>;
  tab: (typeof TABS)[number][0];
  advanced: boolean;
  children: ReactNode;
}) {
  return (
    <div className="grid min-w-0 gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{store}</p>
          <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-ink-2">
            <CalendarDays className="size-4 text-primary" aria-hidden="true" />
            {period.label} · {periodRangeText(period)}
          </p>
        </div>
        {exportQuery && <ExportButtons query={exportQuery} advanced={advanced} />}
      </header>
      <div className="grid gap-2 sm:grid-cols-2">
        <LinkSelect
          label="Vista del reporte"
          value={`/dashboard/reportes${tab}${toQuery({ ...periodQuery })}`}
          options={TABS.map(([path, label]) => [`/dashboard/reportes${path}${toQuery({ ...periodQuery })}`, label] as const)}
        />
        <PeriodPicker period={period.key} from={period.from} to={period.to} />
      </div>
      {children}
    </div>
  );
}
