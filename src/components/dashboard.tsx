import { useMemo, useState } from "react";
import { useNavigate, Link } from "@tanstack/react-router";
import {
  LISTINGS,
  MAKES,
  COUNTRIES_LIST,
  EURO_LIST,
  AXLE_LIST,
  type Listing,
} from "@/lib/truck-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ListingsTable, MAX_COMPARE } from "./listings-table";
import { ValuationPanel } from "./valuation-panel";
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
import {
  TrendingUp,
  TrendingDown,
  Truck,
  Gauge,
  Euro,
  CalendarClock,
  Filter,
  RotateCcw,
  Activity,
  Columns3,
  X,
} from "lucide-react";

const ALL = "__all__";

function fmtEur(n: number) {
  return new Intl.NumberFormat("en-EU", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
}
function fmtKm(n: number) {
  return new Intl.NumberFormat("en-EU", { maximumFractionDigits: 0 }).format(n) + " km";
}

const CHART_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

export function Dashboard() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [make, setMake] = useState<string>(ALL);
  const [model, setModel] = useState<string>(ALL);
  const [country, setCountry] = useState<string>(ALL);
  const [euro, setEuro] = useState<string>(ALL);
  const [axle, setAxle] = useState<string>(ALL);
  const [yearRange, setYearRange] = useState<[number, number]>([2015, 2024]);
  const [mileageRange, setMileageRange] = useState<[number, number]>([0, 1_500_000]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 200_000]);
  const [search, setSearch] = useState("");

  const modelsForMake = useMemo(
    () =>
      Array.from(
        new Set(LISTINGS.filter((l) => make === ALL || l.make === make).map((l) => l.model)),
      ).sort(),
    [make],
  );

  const filtered: Listing[] = useMemo(() => {
    return LISTINGS.filter((l) => {
      if (make !== ALL && l.make !== make) return false;
      if (model !== ALL && l.model !== model) return false;
      if (country !== ALL && l.country !== country) return false;
      if (euro !== ALL && l.euroStandard !== euro) return false;
      if (axle !== ALL && l.axleConfig !== axle) return false;
      if (l.year < yearRange[0] || l.year > yearRange[1]) return false;
      if (l.mileage < mileageRange[0] || l.mileage > mileageRange[1]) return false;
      if (l.price < priceRange[0] || l.price > priceRange[1]) return false;
      if (search) {
        const s = search.toLowerCase();
        if (
          !l.vin.toLowerCase().includes(s) &&
          !l.dealer.toLowerCase().includes(s) &&
          !l.model.toLowerCase().includes(s)
        )
          return false;
      }
      return true;
    });
  }, [make, model, country, euro, axle, yearRange, mileageRange, priceRange, search]);

  const kpis = useMemo(() => {
    const n = filtered.length || 1;
    const avgPrice = filtered.reduce((s, l) => s + l.price, 0) / n;
    const avgMileage = filtered.reduce((s, l) => s + l.mileage, 0) / n;
    const avgAge = filtered.reduce((s, l) => s + (2025 - l.year), 0) / n;
    // baselines for delta vs full dataset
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

  function resetFilters() {
    setMake(ALL);
    setModel(ALL);
    setCountry(ALL);
    setEuro(ALL);
    setAxle(ALL);
    setYearRange([2015, 2024]);
    setMileageRange([0, 1_500_000]);
    setPriceRange([0, 200_000]);
    setSearch("");
  }

  function toggleSelect(vin: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(vin)) next.delete(vin);
      else if (next.size < MAX_COMPARE) next.add(vin);
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-4 p-4 lg:p-6">
      {/* Top bar / breadcrumb */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
            <Activity className="h-3 w-3 text-primary" />
            <span>Live market terminal</span>
            <span className="ml-2 inline-flex items-center gap-1 font-mono">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
              EU/HD-TRUCKS
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Used Truck Valuation</h1>
          <p className="text-sm text-muted-foreground">
            {filtered.length.toLocaleString()} listings · live mock feed · seeded{" "}
            {new Date().toLocaleDateString()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Search VIN, dealer, model…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64 font-mono text-xs"
          />
          <Button variant="outline" size="sm" onClick={resetFilters}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
          </Button>
        </div>
      </div>

      {/* KPI strip */}
      <div id="section-dashboard" className="grid gap-3 scroll-mt-20 sm:grid-cols-2 lg:grid-cols-4">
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

      {/* Main grid */}
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">Market &amp; analytics</span>
        <div className="flex gap-3">
          <Link to="/analytics" className="text-primary hover:underline">
            Open full analytics →
          </Link>
          <Link to="/market" className="text-primary hover:underline">
            Open market overview →
          </Link>
        </div>
      </div>
      <div id="section-market" className="grid gap-4 scroll-mt-20 lg:grid-cols-12">
        {/* Filters */}
        <Card className="lg:col-span-3">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Filter className="h-4 w-4 text-primary" /> Filters
            </CardTitle>
            <CardDescription>Refine the market view</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[560px] pr-3">
              <div className="space-y-4">
                <Field label="Make">
                  <Select
                    value={make}
                    onValueChange={(v) => {
                      setMake(v);
                      setModel(ALL);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL}>All makes</SelectItem>
                      {MAKES.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Model">
                  <Select value={model} onValueChange={setModel}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL}>All models</SelectItem>
                      {modelsForMake.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Country">
                  <Select value={country} onValueChange={setCountry}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL}>All countries</SelectItem>
                      {COUNTRIES_LIST.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Euro Standard">
                  <Select value={euro} onValueChange={setEuro}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL}>All standards</SelectItem>
                      {EURO_LIST.map((e) => (
                        <SelectItem key={e} value={e}>
                          {e}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Axle Configuration">
                  <Select value={axle} onValueChange={setAxle}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL}>All axles</SelectItem>
                      {AXLE_LIST.map((a) => (
                        <SelectItem key={a} value={a}>
                          {a}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Separator />
                <RangeField
                  label="Year"
                  value={yearRange}
                  min={2015}
                  max={2024}
                  step={1}
                  format={(v) => v.toString()}
                  onChange={(v) => setYearRange(v as [number, number])}
                />
                <RangeField
                  label="Mileage (km)"
                  value={mileageRange}
                  min={0}
                  max={1_500_000}
                  step={10_000}
                  format={(v) => (v / 1000).toFixed(0) + "k"}
                  onChange={(v) => setMileageRange(v as [number, number])}
                />
                <RangeField
                  label="Price (€)"
                  value={priceRange}
                  min={0}
                  max={200_000}
                  step={1000}
                  format={(v) => "€" + (v / 1000).toFixed(0) + "k"}
                  onChange={(v) => setPriceRange(v as [number, number])}
                />
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Charts */}
        <div id="section-analytics" className="scroll-mt-20 lg:col-span-9">
          {filtered.length === 0 ? (
            <Card className="flex h-full min-h-64 items-center justify-center">
              <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                <Filter className="h-6 w-6 text-muted-foreground" />
                <p className="text-sm font-medium">No listings match your filters</p>
                <p className="text-xs text-muted-foreground">
                  Try widening the year, mileage, or price range.
                </p>
                <Button variant="outline" size="sm" className="mt-2" onClick={resetFilters}>
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset filters
                </Button>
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
            </div>
          )}
        </div>
      </div>

      {/* Listings + Valuation */}
      <div id="section-listings" className="grid gap-4 scroll-mt-20 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm">Active Listings</CardTitle>
                <CardDescription className="text-xs">
                  {filtered.length.toLocaleString()} records · sortable
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Link to="/listings" className="text-xs text-primary hover:underline">
                  Open full listings →
                </Link>
                <Badge variant="secondary" className="font-mono text-[10px]">
                  LIVE
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ListingsTable data={filtered} selected={selected} onToggleSelect={toggleSelect} />
          </CardContent>
        </Card>
        <div id="section-valuation" className="scroll-mt-20 lg:col-span-4">
          <div className="mb-2 flex justify-end">
            <Link to="/valuation" className="text-xs text-primary hover:underline">
              Open full valuation tool →
            </Link>
          </div>
          <ValuationPanel />
        </div>
      </div>

      {selected.size > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border bg-card px-4 py-2 shadow-lg">
            <Columns3 className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium">
              {selected.size} of {MAX_COMPARE} selected for comparison
            </span>
            <Button
              size="sm"
              className="h-7 rounded-full px-3 text-xs"
              disabled={selected.size < 2}
              onClick={() =>
                navigate({ to: "/compare", search: { vins: Array.from(selected).join(",") } })
              }
            >
              Compare
            </Button>
            <button
              type="button"
              aria-label="Clear selection"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => setSelected(new Set())}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const tooltipStyle = {
  background: "var(--color-popover)",
  border: "1px solid var(--color-border)",
  borderRadius: 8,
  fontSize: 12,
  color: "var(--color-popover-foreground)",
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function RangeField({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: [number, number];
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number[]) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
          {label}
        </Label>
        <span className="font-mono text-[11px] text-foreground/80">
          {format(value[0])} – {format(value[1])}
        </span>
      </div>
      <Slider value={value} min={min} max={max} step={step} onValueChange={onChange} />
    </div>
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
  // when deltaInvert is true, a negative delta is "good" (e.g. cheaper than market)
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
