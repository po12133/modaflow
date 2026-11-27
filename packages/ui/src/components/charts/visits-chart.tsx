"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DataTable, EmptyChart, TooltipBox } from "./chart-parts";
import { formatNumber } from "../../lib/format";
import { CHART_COLORS } from "../../config/charts";
export interface VisitPoint {
  key: string;
  label: string;
  visits: number | null;
  visitors: number | null;
}

const { current: VISITS, previous: VISITORS, grid: GRID, axis: AXIS } = CHART_COLORS;

export function VisitsChart({ points, label = "Gráfico de visitas" }: { points: VisitPoint[]; label?: string }) {
  if (!points.some((p) => (p.visits ?? 0) > 0)) return <EmptyChart text="Todavía no hay visitas en este periodo." />;
  return (
    <figure className="grid gap-2">
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-ink-2">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block size-2.5 rounded-sm" style={{ background: VISITS }} />
          Visitas
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block size-2.5 rounded-sm" style={{ background: VISITORS }} />
          Visitantes únicos
        </span>
      </figcaption>
      <div className="h-56 w-full" role="img" aria-label={label}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: AXIS }}
              tickLine={false}
              axisLine={{ stroke: GRID }}
              minTickGap={12}
              interval="preserveStartEnd"
            />
            <YAxis tick={{ fontSize: 11, fill: AXIS }} tickLine={false} axisLine={false} width={40} allowDecimals={false} />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0]!.payload as VisitPoint;
                return (
                  <TooltipBox
                    title={String(label)}
                    rows={[
                      { label: "Visitas", value: formatNumber(d.visits ?? 0), color: VISITS },
                      { label: "Visitantes únicos", value: formatNumber(d.visitors ?? 0), color: VISITORS },
                    ]}
                  />
                );
              }}
            />
            <Line type="monotone" dataKey="visits" stroke={VISITS} strokeWidth={2.5} dot={false} connectNulls={false} />
            <Line type="monotone" dataKey="visitors" stroke={VISITORS} strokeWidth={2} dot={false} connectNulls={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <details className="text-xs">
        <summary className="cursor-pointer font-semibold text-muted-foreground">Ver como tabla</summary>
        <DataTable
          headers={["Periodo", "Visitas", "Visitantes"]}
          rows={points.filter((p) => p.visits !== null).map((p) => [p.label, formatNumber(p.visits ?? 0), formatNumber(p.visitors ?? 0)])}
        />
      </details>
    </figure>
  );
}
