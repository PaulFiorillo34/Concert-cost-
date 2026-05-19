"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@/lib/concert-calculations";
import type { WeatherMetrics } from "@/types/weather";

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

const COLORS = [
  "oklch(var(--p))",
  "oklch(var(--s))",
  "oklch(var(--a))",
  "oklch(var(--in))",
  "oklch(var(--su))",
];

export function WeatherCharts({ metrics }: { metrics: WeatherMetrics }) {
  if (metrics.totalLogged < 2) {
    return (
      <div className="app-card card">
        <div className="card-body py-10 text-center text-base-content/70">
          Log weather for at least two concerts to see comparison charts.
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <ChartBlock title="Avg fun rating by weather">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={metrics.avgFunByCondition} margin={{ bottom: 48 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10 }}
              angle={-20}
              textAnchor="end"
              height={60}
            />
            <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="avgFun" fill="oklch(var(--p))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartBlock>

      <ChartBlock title="Spending by season">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={metrics.spendingBySeason}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="season" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v) => formatCurrency(Number(v ?? 0))}
            />
            <Bar dataKey="total" fill="oklch(var(--s))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartBlock>

      {metrics.outdoorComfortByCondition.length > 0 && (
        <ChartBlock title="Outdoor comfort by condition">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics.outdoorComfortByCondition} margin={{ bottom: 48 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10 }}
                angle={-20}
                textAnchor="end"
                height={60}
              />
              <YAxis domain={[0, 10]} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="avgComfort" fill="oklch(var(--a))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartBlock>
      )}

      <ChartBlock title="Severity vs fun rating">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              type="number"
              dataKey="severity"
              name="Severity"
              domain={[1, 10]}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              type="number"
              dataKey="funRating"
              name="Fun"
              domain={[1, 10]}
              tick={{ fontSize: 11 }}
            />
            <Tooltip contentStyle={tooltipStyle} cursor={{ strokeDasharray: "3 3" }} />
            <Scatter data={metrics.severityVsFun} fill="oklch(var(--p))" />
          </ScatterChart>
        </ResponsiveContainer>
      </ChartBlock>

      <ChartBlock title="Most common conditions" hint="By logged shows">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={metrics.conditionCounts} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis type="number" tick={{ fontSize: 11 }} />
            <YAxis
              type="category"
              dataKey="label"
              width={90}
              tick={{ fontSize: 10 }}
            />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
              {metrics.conditionCounts.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartBlock>
    </div>
  );
}
