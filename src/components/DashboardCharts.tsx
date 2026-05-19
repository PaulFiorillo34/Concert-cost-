"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Concert } from "@/types/concert";
import {
  categoryTotals,
  concertLabel,
  formatCurrency,
  formatNumber,
  funPointsPer100,
  totalCost,
} from "@/lib/concert-calculations";

const tooltipStyle = {
  borderRadius: "0.75rem",
  border: "1px solid oklch(var(--b3))",
  background: "oklch(var(--b1))",
};

function ChartBlock({
  title,
  children,
  hint,
}: {
  title: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="app-card card">
      <div className="card-body">
        <h3 className="text-section-title mb-1">{title}</h3>
        {hint && <p className="text-muted mb-3">{hint}</p>}
        <div className="h-64 w-full min-w-0 sm:h-72">{children}</div>
      </div>
    </div>
  );
}

export function DashboardCharts({ concerts }: { concerts: Concert[] }) {
  const categoryData = categoryTotals(concerts);
  const singleConcert = concerts.length === 1;

  const byConcert = concerts.map((c) => ({
    name: concertLabel(c),
    totalCost: totalCost(c),
    funRating: Number(c.fun_rating),
    funPer100: funPointsPer100(c) ?? 0,
  }));

  if (!concerts.length) return null;

  const compareHint = singleConcert
    ? "Add more concerts to compare shows side by side."
    : undefined;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <ChartBlock title="Spending by cost category" hint={compareHint}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={categoryData}
            margin={{ top: 8, right: 8, left: 0, bottom: 48 }}
          >
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11 }}
              angle={-25}
              textAnchor="end"
              interval={0}
              height={70}
            />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} />
            <Tooltip
              formatter={(v) => formatCurrency(Number(v ?? 0))}
              contentStyle={tooltipStyle}
            />
            <Bar
              dataKey="value"
              fill="oklch(var(--p))"
              radius={[4, 4, 0, 0]}
              animationDuration={600}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartBlock>

      <ChartBlock title="Total cost by concert" hint={compareHint}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={byConcert}
            margin={{ top: 8, right: 8, left: 0, bottom: 48 }}
          >
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11 }}
              angle={-25}
              textAnchor="end"
              interval={0}
              height={70}
            />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} />
            <Tooltip
              formatter={(v) => formatCurrency(Number(v ?? 0))}
              contentStyle={tooltipStyle}
            />
            <Bar
              dataKey="totalCost"
              fill="oklch(var(--s))"
              radius={[4, 4, 0, 0]}
              animationDuration={600}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartBlock>

      <ChartBlock title="Fun rating by concert" hint={compareHint}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={byConcert}
            margin={{ top: 8, right: 8, left: 0, bottom: 48 }}
          >
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11 }}
              angle={-25}
              textAnchor="end"
              interval={0}
              height={70}
            />
            <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar
              dataKey="funRating"
              fill="oklch(var(--a))"
              radius={[4, 4, 0, 0]}
              animationDuration={600}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartBlock>

      <ChartBlock title="Fun Points per $100 by concert" hint={compareHint}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={byConcert}
            margin={{ top: 8, right: 8, left: 0, bottom: 48 }}
          >
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11 }}
              angle={-25}
              textAnchor="end"
              interval={0}
              height={70}
            />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              formatter={(v) => formatNumber(Number(v ?? 0))}
              contentStyle={tooltipStyle}
            />
            <Bar
              dataKey="funPer100"
              fill="oklch(var(--in))"
              radius={[4, 4, 0, 0]}
              animationDuration={600}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartBlock>
    </div>
  );
}
