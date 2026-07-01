import { useMemo, useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Sparkles, FileText, History, TrendingDown } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  EURO_LIST,
  MAKES,
  LISTINGS,
  estimateValue,
  forecastValue,
  getComparablePool,
  type EuroStandard,
} from "@/lib/truck-data";

const tooltipStyle = {
  background: "var(--color-popover)",
  border: "1px solid var(--color-border)",
  borderRadius: 8,
  fontSize: 12,
  color: "var(--color-popover-foreground)",
};

export const Route = createFileRoute("/valuation")({
  head: () => ({
    meta: [
      { title: "AI Valuation · TruckVal AI" },
      {
        name: "description",
        content: "Estimate market value for a used heavy truck from its specification.",
      },
    ],
  }),
  component: ValuationPage,
});

const fmtEur = (n: number) =>
  new Intl.NumberFormat("en-EU", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
const fmtKm = (n: number) => new Intl.NumberFormat("en-EU").format(n) + " km";

type Quote = {
  id: number;
  make: string;
  model: string;
  year: number;
  mileage: number;
  horsepower: number;
  euro: EuroStandard;
  estimated: number;
};

function ValuationPage() {
  const navigate = useNavigate();
  const [make, setMake] = useState("Volvo");
  const modelsForMake = useMemo(
    () => Array.from(new Set(LISTINGS.filter((l) => l.make === make).map((l) => l.model))).sort(),
    [make],
  );
  const [model, setModel] = useState(modelsForMake[0] ?? "FH");
  const [year, setYear] = useState(2020);
  const [mileage, setMileage] = useState(450_000);
  const [horsepower, setHorsepower] = useState(460);
  const [euro, setEuro] = useState<EuroStandard>("Euro 6d");
  const [history, setHistory] = useState<Quote[]>([]);

  const result = useMemo(
    () => estimateValue({ make, model, year, mileage, horsepower, euroStandard: euro }),
    [make, model, year, mileage, horsepower, euro],
  );

  const comps = useMemo(
    () =>
      getComparablePool(make, model)
        .slice()
        .sort((a, b) => a.price - b.price)
        .slice(0, 8),
    [make, model],
  );

  const pct =
    result.high === result.low
      ? 50
      : Math.max(
          4,
          Math.min(96, ((result.estimated - result.low) / (result.high - result.low)) * 100),
        );

  const forecast = useMemo(() => {
    const input = { make, model, year, mileage, horsepower, euroStandard: euro };
    return [0, 6, 12, 24].map((months) => ({
      label: months === 0 ? "Today" : `+${months}mo`,
      value: months === 0 ? result.estimated : forecastValue(input, months).estimated,
    }));
  }, [make, model, year, mileage, horsepower, euro, result.estimated]);
  const forecastDropPct =
    forecast.length > 1
      ? ((forecast[0].value - forecast[forecast.length - 1].value) / forecast[0].value) * 100
      : 0;

  function generateReport() {
    setHistory((prev) =>
      [
        {
          id: Date.now(),
          make,
          model,
          year,
          mileage,
          horsepower,
          euro,
          estimated: result.estimated,
        },
        ...prev,
      ].slice(0, 5),
    );
    navigate({ to: "/report", search: { make, model, year, mileage, horsepower, euro } });
  }

  function loadQuote(q: Quote) {
    setMake(q.make);
    setModel(q.model);
    setYear(q.year);
    setMileage(q.mileage);
    setHorsepower(q.horsepower);
    setEuro(q.euro);
  }

  return (
    <PageShell badgeLabel="TRUCKVAL · VALUATION" subtitle="AI-assisted pricing">
      <div className="mb-4">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          <Sparkles className="h-3 w-3 text-primary" />
          <span>AI valuation tool</span>
        </div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Valuation</h1>
        <p className="text-sm text-muted-foreground">
          Estimate market value from a truck's specification, backed by comparable listings.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Specification</CardTitle>
            <CardDescription>Enter the truck's details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Make">
                <Select
                  value={make}
                  onValueChange={(v) => {
                    setMake(v);
                    const newModels = Array.from(
                      new Set(LISTINGS.filter((l) => l.make === v).map((l) => l.model)),
                    );
                    if (!newModels.includes(model)) setModel(newModels[0] ?? "");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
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
                    {modelsForMake.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Year">
                <Input
                  type="number"
                  min={2015}
                  max={2025}
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="font-mono"
                />
              </Field>
              <Field label="Mileage (km)">
                <Input
                  type="number"
                  min={0}
                  step={5000}
                  value={mileage}
                  onChange={(e) => setMileage(Number(e.target.value))}
                  className="font-mono"
                />
              </Field>
              <Field label="Horsepower">
                <Input
                  type="number"
                  min={300}
                  max={700}
                  step={10}
                  value={horsepower}
                  onChange={(e) => setHorsepower(Number(e.target.value))}
                  className="font-mono"
                />
              </Field>
              <Field label="Euro Standard">
                <Select value={euro} onValueChange={(v) => setEuro(v as EuroStandard)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EURO_LIST.map((e) => (
                      <SelectItem key={e} value={e}>
                        {e}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <Button className="w-full gap-2" onClick={generateReport}>
              <FileText className="h-4 w-4" /> Generate valuation report
            </Button>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden lg:col-span-4">
          <div className="grid-bg absolute inset-0 opacity-40" aria-hidden />
          <div
            className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-primary/20 blur-3xl"
            aria-hidden
          />
          <CardHeader className="relative pb-3">
            <CardTitle className="text-sm">Estimate</CardTitle>
            <CardDescription>
              Based on {result.sampleSize} comparable listings ·{" "}
              <Link to="/about" className="text-primary underline">
                methodology
              </Link>
            </CardDescription>
          </CardHeader>
          <CardContent className="relative space-y-4">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Estimated Value
              </div>
              <div className="font-mono text-3xl font-semibold tracking-tight text-primary tabular">
                {fmtEur(result.estimated)}
              </div>
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="uppercase tracking-wider text-muted-foreground">Market Range</span>
                <span className="font-mono text-foreground/80">
                  {fmtEur(result.low)} – {fmtEur(result.high)}
                </span>
              </div>
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
                <div className="absolute inset-y-0 left-0 right-0 bg-gradient-to-r from-chart-3/40 via-primary/40 to-chart-2/40" />
                <div
                  className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-primary shadow-md"
                  style={{ left: `${pct}%` }}
                />
              </div>
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="uppercase tracking-wider text-muted-foreground">
                  Confidence Score
                </span>
                <span className="font-mono text-foreground/80">{result.confidence}%</span>
              </div>
              <Progress value={result.confidence} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <History className="h-4 w-4 text-primary" /> Recent quotes
            </CardTitle>
            <CardDescription>This session only</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {history.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Generated valuations will appear here so you can revisit or re-export them.
              </p>
            ) : (
              history.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => loadQuote(q)}
                  className="flex w-full items-center justify-between rounded-md border px-2.5 py-1.5 text-left text-xs hover:border-primary hover:bg-accent"
                >
                  <span>
                    <span className="font-medium">
                      {q.make} {q.model}
                    </span>
                    <span className="text-muted-foreground"> · {q.year}</span>
                  </span>
                  <span className="font-mono text-primary">{fmtEur(q.estimated)}</span>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-12">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm">Value forecast</CardTitle>
                <CardDescription className="text-xs">
                  Projected value assuming ~90,000 km/year additional mileage accrual
                </CardDescription>
              </div>
              {forecastDropPct > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md bg-destructive/10 px-2 py-1 font-mono text-xs text-destructive">
                  <TrendingDown className="h-3 w-3" />-{forecastDropPct.toFixed(1)}% over 24mo
                </span>
              )}
            </div>
          </CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecast} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                <CartesianGrid strokeOpacity={0.15} />
                <XAxis
                  dataKey="label"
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
                  dataKey="value"
                  stroke="var(--color-chart-1)"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "var(--color-chart-1)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-12">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Comparable listings used</CardTitle>
            <CardDescription className="text-xs">
              {comps.length > 0
                ? `Lowest-priced comparables for ${make} ${model || "(any model)"}`
                : "No comparables found for this make/model."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {comps.length === 0 ? (
              <p className="text-sm text-muted-foreground">Try a different make or model.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-[10px] uppercase tracking-wider text-muted-foreground">
                      <th className="pb-2">Model</th>
                      <th className="pb-2">Year</th>
                      <th className="pb-2">Mileage</th>
                      <th className="pb-2">HP</th>
                      <th className="pb-2">Euro</th>
                      <th className="pb-2 text-right">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comps.map((c) => (
                      <tr key={c.vin} className="border-b last:border-0">
                        <td className="py-2">
                          {c.make} {c.model}
                        </td>
                        <td className="py-2 font-mono tabular">{c.year}</td>
                        <td className="py-2 font-mono tabular">{fmtKm(c.mileage)}</td>
                        <td className="py-2 font-mono tabular">{c.horsepower}</td>
                        <td className="py-2">
                          <Badge variant="outline" className="font-mono text-[10px]">
                            {c.euroStandard}
                          </Badge>
                        </td>
                        <td className="py-2 text-right font-mono font-semibold tabular text-primary">
                          {fmtEur(c.price)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
