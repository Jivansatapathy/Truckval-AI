import { useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { FilterPanel } from "@/components/filter-panel";
import { useListingFilters } from "@/hooks/use-listing-filters";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics · TruckVal AI" },
      {
        name: "description",
        content: "Market analytics and pricing trends for European used trucks.",
      },
    ],
  }),
  component: AnalyticsPage,
});

const fmtEur = (n: number) =>
  new Intl.NumberFormat("en-EU", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
const fmtKm = (n: number) =>
  new Intl.NumberFormat("en-EU", { maximumFractionDigits: 0 }).format(n) + " km";

const CHART_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

const tooltipStyle = {
  background: "var(--color-popover)",
  border: "1px solid var(--color-border)",
  borderRadius: 8,
  fontSize: 12,
  color: "var(--color-popover-foreground)",
};

function AnalyticsPage() {
  const filters = useListingFilters();
  const filtered = filters.filtered;

  const scatterData = filtered.map((l) => ({ mileage: l.mileage, price: l.price, make: l.make }));

  const byMake = useMemo(() => {
    const map = new Map<string, { sum: number; n: number }>();
    filtered.forEach((l) => {
      const v = map.get(l.make) ?? { sum: 0, n: 0 };
      v.sum += l.price;
      v.n += 1;
      map.set(l.make, v);
    });
    return Array.from(map.entries()).map(([make, v]) => ({ make, avg: Math.round(v.sum / v.n) }));
  }, [filtered]);

  const byYear = useMemo(() => {
    const map = new Map<number, { sum: number; n: number }>();
    filtered.forEach((l) => {
      const v = map.get(l.year) ?? { sum: 0, n: 0 };
      v.sum += l.price;
      v.n += 1;
      map.set(l.year, v);
    });
    return Array.from(map.entries())
      .map(([year, v]) => ({ year, avg: Math.round(v.sum / v.n) }))
      .sort((a, b) => a.year - b.year);
  }, [filtered]);

  const byCountry = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((l) => map.set(l.country, (map.get(l.country) ?? 0) + 1));
    return Array.from(map.entries()).map(([country, count]) => ({ country, count }));
  }, [filtered]);

  const byAxle = useMemo(() => {
    const map = new Map<string, { sum: number; n: number }>();
    filtered.forEach((l) => {
      const v = map.get(l.axleConfig) ?? { sum: 0, n: 0 };
      v.sum += l.price;
      v.n += 1;
      map.set(l.axleConfig, v);
    });
    return Array.from(map.entries())
      .map(([axle, v]) => ({ axle, avg: Math.round(v.sum / v.n), count: v.n }))
      .sort((a, b) => a.axle.localeCompare(b.axle));
  }, [filtered]);

  return (
    <PageShell badgeLabel="TRUCKVAL · ANALYTICS" subtitle="Market trends">
      <div className="mb-4">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          <BarChart3 className="h-3 w-3 text-primary" />
          <span>Market analytics</span>
        </div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground">
          {filtered.length.toLocaleString()} listings in current view
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <FilterPanel filters={filters} className="lg:col-span-3" />

        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <Card className="flex min-h-64 items-center justify-center">
              <CardContent className="py-12 text-center text-sm text-muted-foreground">
                No listings match your filters.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Price vs Mileage</CardTitle>
                  <CardDescription className="text-xs">Each dot is a listing</CardDescription>
                </CardHeader>
                <CardContent className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                      <CartesianGrid strokeOpacity={0.15} />
                      <XAxis
                        type="number"
                        dataKey="mileage"
                        name="Mileage"
                        tickFormatter={(v) => (v / 1000).toFixed(0) + "k"}
                        tick={{ fontSize: 11 }}
                        stroke="var(--color-muted-foreground)"
                      />
                      <YAxis
                        type="number"
                        dataKey="price"
                        name="Price"
                        tickFormatter={(v) => "€" + (v / 1000).toFixed(0) + "k"}
                        tick={{ fontSize: 11 }}
                        stroke="var(--color-muted-foreground)"
                      />
                      <Tooltip
                        cursor={{ strokeDasharray: "3 3" }}
                        contentStyle={tooltipStyle}
                        formatter={(value: number, name) =>
                          name === "Price" ? fmtEur(value) : fmtKm(value)
                        }
                      />
                      <Scatter data={scatterData} fill="var(--color-chart-1)" fillOpacity={0.7} />
                    </ScatterChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Average Price by Make</CardTitle>
                  <CardDescription className="text-xs">Across selected market</CardDescription>
                </CardHeader>
                <CardContent className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={byMake} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                      <CartesianGrid strokeOpacity={0.15} vertical={false} />
                      <XAxis
                        dataKey="make"
                        tick={{ fontSize: 11 }}
                        stroke="var(--color-muted-foreground)"
                      />
                      <YAxis
                        tickFormatter={(v) => "€" + (v / 1000).toFixed(0) + "k"}
                        tick={{ fontSize: 11 }}
                        stroke="var(--color-muted-foreground)"
                      />
                      <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => fmtEur(v)} />
                      <Bar dataKey="avg" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Average Price by Year</CardTitle>
                  <CardDescription className="text-xs">Depreciation curve</CardDescription>
                </CardHeader>
                <CardContent className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={byYear} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                      <CartesianGrid strokeOpacity={0.15} />
                      <XAxis
                        dataKey="year"
                        tick={{ fontSize: 11 }}
                        stroke="var(--color-muted-foreground)"
                      />
                      <YAxis
                        tickFormatter={(v) => "€" + (v / 1000).toFixed(0) + "k"}
                        tick={{ fontSize: 11 }}
                        stroke="var(--color-muted-foreground)"
                      />
                      <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => fmtEur(v)} />
                      <Line
                        type="monotone"
                        dataKey="avg"
                        stroke="var(--color-chart-2)"
                        strokeWidth={2}
                        dot={{ r: 3, fill: "var(--color-chart-2)" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Listings by Country</CardTitle>
                  <CardDescription className="text-xs">Distribution across EU</CardDescription>
                </CardHeader>
                <CardContent className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Pie
                        data={byCountry}
                        dataKey="count"
                        nameKey="country"
                        innerRadius={45}
                        outerRadius={75}
                        paddingAngle={2}
                      >
                        {byCountry.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Average Price by Axle Configuration</CardTitle>
                  <CardDescription className="text-xs">
                    Drivetrain premium/discount, with listing counts
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={byAxle} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                      <CartesianGrid strokeOpacity={0.15} vertical={false} />
                      <XAxis
                        dataKey="axle"
                        tick={{ fontSize: 11 }}
                        stroke="var(--color-muted-foreground)"
                      />
                      <YAxis
                        tickFormatter={(v) => "€" + (v / 1000).toFixed(0) + "k"}
                        tick={{ fontSize: 11 }}
                        stroke="var(--color-muted-foreground)"
                      />
                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(v: number, name, item) =>
                          name === "avg"
                            ? [fmtEur(v), `Avg price (${item.payload.count} listings)`]
                            : v
                        }
                      />
                      <Bar dataKey="avg" fill="var(--color-chart-3)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
