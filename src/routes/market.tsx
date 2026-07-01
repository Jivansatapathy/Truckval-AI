import { useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { FilterPanel } from "@/components/filter-panel";
import { useListingFilters } from "@/hooks/use-listing-filters";
import { LISTINGS } from "@/lib/truck-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Globe2, Truck, Euro, Gauge, CalendarClock, TrendingUp, TrendingDown } from "lucide-react";

export const Route = createFileRoute("/market")({
  head: () => ({
    meta: [
      { title: "Market Overview · TruckVal AI" },
      {
        name: "description",
        content: "High-level market health metrics for European used trucks.",
      },
    ],
  }),
  component: MarketPage,
});

const fmtEur = (n: number) =>
  new Intl.NumberFormat("en-EU", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
const fmtKm = (n: number) =>
  new Intl.NumberFormat("en-EU", { maximumFractionDigits: 0 }).format(n) + " km";

const PRICE_BANDS = [
  { label: "< €30k", min: 0, max: 30_000 },
  { label: "€30k–60k", min: 30_000, max: 60_000 },
  { label: "€60k–90k", min: 60_000, max: 90_000 },
  { label: "€90k+", min: 90_000, max: Infinity },
];

function MarketPage() {
  const filters = useListingFilters();
  const filtered = filters.filtered;

  const kpis = useMemo(() => {
    const n = filtered.length || 1;
    const avgPrice = filtered.reduce((s, l) => s + l.price, 0) / n;
    const avgMileage = filtered.reduce((s, l) => s + l.mileage, 0) / n;
    const avgAge = filtered.reduce((s, l) => s + (2025 - l.year), 0) / n;
    const baseAvgPrice = LISTINGS.reduce((s, l) => s + l.price, 0) / LISTINGS.length;
    const baseAvgMileage = LISTINGS.reduce((s, l) => s + l.mileage, 0) / LISTINGS.length;
    return {
      total: filtered.length,
      avgPrice,
      avgMileage,
      avgAge,
      priceDelta: ((avgPrice - baseAvgPrice) / baseAvgPrice) * 100,
      mileageDelta: ((avgMileage - baseAvgMileage) / baseAvgMileage) * 100,
    };
  }, [filtered]);

  const byMake = useMemo(() => {
    const map = new Map<string, { sum: number; n: number; min: number; max: number }>();
    filtered.forEach((l) => {
      const v = map.get(l.make) ?? { sum: 0, n: 0, min: Infinity, max: -Infinity };
      v.sum += l.price;
      v.n += 1;
      v.min = Math.min(v.min, l.price);
      v.max = Math.max(v.max, l.price);
      map.set(l.make, v);
    });
    return Array.from(map.entries())
      .map(([make, v]) => ({
        make,
        avg: Math.round(v.sum / v.n),
        count: v.n,
        min: v.min,
        max: v.max,
      }))
      .sort((a, b) => b.avg - a.avg);
  }, [filtered]);

  const byCountry = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((l) => map.set(l.country, (map.get(l.country) ?? 0) + 1));
    return Array.from(map.entries())
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count);
  }, [filtered]);

  const priceBands = useMemo(
    () =>
      PRICE_BANDS.map((b) => ({
        ...b,
        count: filtered.filter((l) => l.price >= b.min && l.price < b.max).length,
      })),
    [filtered],
  );
  const maxBandCount = Math.max(1, ...priceBands.map((b) => b.count));

  return (
    <PageShell badgeLabel="TRUCKVAL · MARKET" subtitle="Market overview">
      <div className="mb-4">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          <Globe2 className="h-3 w-3 text-primary" />
          <span>Market overview</span>
        </div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Market</h1>
        <p className="text-sm text-muted-foreground">
          At-a-glance health metrics across the current view
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <FilterPanel filters={filters} className="lg:col-span-3" />

        <div className="space-y-4 lg:col-span-9">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi
              label="Total Listings"
              value={kpis.total.toLocaleString()}
              icon={Truck}
              hint="Matching current filters"
            />
            <Kpi
              label="Average Price"
              value={fmtEur(kpis.avgPrice)}
              icon={Euro}
              delta={kpis.priceDelta}
              deltaInvert
            />
            <Kpi
              label="Average Mileage"
              value={fmtKm(kpis.avgMileage)}
              icon={Gauge}
              delta={kpis.mileageDelta}
              deltaInvert
            />
            <Kpi
              label="Average Age"
              value={`${kpis.avgAge.toFixed(1)} yrs`}
              icon={CalendarClock}
              hint="From registration"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Makes by average price</CardTitle>
                <CardDescription className="text-xs">Ranked highest to lowest</CardDescription>
              </CardHeader>
              <CardContent>
                {byMake.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No data for current filters.</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-[10px] uppercase tracking-wider text-muted-foreground">
                        <th className="pb-2">Make</th>
                        <th className="pb-2 text-right">Listings</th>
                        <th className="pb-2 text-right">Range</th>
                        <th className="pb-2 text-right">Avg</th>
                      </tr>
                    </thead>
                    <tbody>
                      {byMake.map((m) => (
                        <tr key={m.make} className="border-b last:border-0">
                          <td className="py-2 font-medium">{m.make}</td>
                          <td className="py-2 text-right font-mono tabular text-muted-foreground">
                            {m.count}
                          </td>
                          <td className="py-2 text-right font-mono text-xs tabular text-muted-foreground">
                            {fmtEur(m.min)}–{fmtEur(m.max)}
                          </td>
                          <td className="py-2 text-right font-mono font-semibold tabular text-primary">
                            {fmtEur(m.avg)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Listings by country</CardTitle>
                <CardDescription className="text-xs">Ranked by volume</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {byCountry.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No data for current filters.</p>
                ) : (
                  byCountry.map((c) => (
                    <div key={c.country} className="flex items-center gap-3 text-sm">
                      <span className="w-24 shrink-0">{c.country}</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${(c.count / filtered.length) * 100}%` }}
                        />
                      </div>
                      <span className="w-8 shrink-0 text-right font-mono tabular text-muted-foreground">
                        {c.count}
                      </span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Price band distribution</CardTitle>
                <CardDescription className="text-xs">
                  Where listings fall across the price spectrum
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {priceBands.map((b) => (
                  <div key={b.label} className="flex items-center gap-3 text-sm">
                    <span className="w-24 shrink-0 font-mono text-xs">{b.label}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${(b.count / maxBandCount) * 100}%` }}
                      />
                    </div>
                    <span className="w-10 shrink-0 text-right font-mono tabular text-muted-foreground">
                      {b.count}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

function Kpi({
  label,
  value,
  icon: Icon,
  delta,
  deltaInvert,
  hint,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  delta?: number;
  deltaInvert?: boolean;
  hint?: string;
}) {
  const showDelta = typeof delta === "number" && isFinite(delta);
  const positive = showDelta ? (deltaInvert ? delta! < 0 : delta! > 0) : false;
  const DeltaIcon = showDelta && delta! >= 0 ? TrendingUp : TrendingDown;
  return (
    <Card className="relative overflow-hidden">
      <div className="absolute right-0 top-0 h-16 w-16 -translate-y-4 translate-x-4 rounded-full bg-primary/10 blur-2xl" />
      <CardContent className="flex flex-col gap-2 p-4">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-[11px] uppercase tracking-wider">{label}</span>
          <Icon className="h-4 w-4 text-primary" />
        </div>
        <div className="font-mono text-2xl font-semibold tracking-tight tabular">{value}</div>
        <div className="flex items-center gap-2 text-[11px]">
          {showDelta ? (
            <span
              className={
                "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono " +
                (positive ? "bg-primary/15 text-primary" : "bg-destructive/15 text-destructive")
              }
            >
              <DeltaIcon className="h-3 w-3" />
              {delta!.toFixed(1)}%
            </span>
          ) : null}
          <span className="text-muted-foreground">{hint ?? "vs market avg"}</span>
        </div>
      </CardContent>
    </Card>
  );
}
