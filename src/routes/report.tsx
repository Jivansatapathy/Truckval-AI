import { createFileRoute, Link } from "@tanstack/react-router";
import {
  LISTINGS,
  MAKES,
  estimateValue,
  forecastValue,
  type EuroStandard,
  type Listing,
} from "@/lib/truck-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Printer,
  Truck,
  Sparkles,
  CalendarClock,
  Gauge,
  Hash,
  TrendingDown,
} from "lucide-react";

type ReportSearch = {
  vin?: string;
  make?: string;
  model?: string;
  year?: number;
  mileage?: number;
  horsepower?: number;
  euro?: EuroStandard;
};

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.length > 0 ? v : undefined;
}
function num(v: unknown): number | undefined {
  const n = Number(v);
  return typeof v !== "undefined" && !Number.isNaN(n) ? n : undefined;
}

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: "Valuation Report · TruckVal AI" },
      { name: "description", content: "Printable AI valuation report for a used heavy truck." },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): ReportSearch => ({
    vin: str(search.vin),
    make: str(search.make),
    model: str(search.model),
    year: num(search.year),
    mileage: num(search.mileage),
    horsepower: num(search.horsepower),
    euro: str(search.euro) as EuroStandard | undefined,
  }),
  component: ReportPage,
});

const fmtEur = (n: number) =>
  new Intl.NumberFormat("en-EU", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
const fmtKm = (n: number) => new Intl.NumberFormat("en-EU").format(n) + " km";

function ReportPage() {
  const search = Route.useSearch();
  const listing: Listing | undefined = search.vin
    ? LISTINGS.find((l) => l.vin === search.vin)
    : undefined;

  const spec = listing
    ? {
        make: listing.make,
        model: listing.model,
        year: listing.year,
        mileage: listing.mileage,
        horsepower: listing.horsepower,
        euroStandard: listing.euroStandard,
      }
    : {
        make: search.make ?? MAKES[0],
        model: search.model ?? "",
        year: search.year ?? 2020,
        mileage: search.mileage ?? 450_000,
        horsepower: search.horsepower ?? 460,
        euroStandard: (search.euro ?? "Euro 6d") as EuroStandard,
      };

  const val = estimateValue(spec);
  const age = 2025 - spec.year;
  const diff = listing ? listing.price - val.estimated : null;
  const diffPct = diff !== null ? (diff / val.estimated) * 100 : null;
  const generatedAt = new Date().toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" });
  const forecast12 = forecastValue(spec, 12);
  const forecast24 = forecastValue(spec, 24);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-6 py-8 print:px-0 print:py-0">
        {/* Toolbar - hidden when printing */}
        <div className="mb-6 flex items-center justify-between print:hidden">
          <Button asChild variant="ghost" size="sm">
            <Link to="/">
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" /> Back to portal
            </Link>
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <Printer className="mr-1.5 h-3.5 w-3.5" /> Print / Save as PDF
          </Button>
        </div>

        {/* Report header */}
        <div className="flex items-center justify-between border-b pb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight">TruckVal AI</div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                Market Terminal
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              {listing ? "Listing Valuation Report" : "Custom Valuation Quote"}
            </p>
            <p className="font-mono text-[11px] text-muted-foreground">Generated {generatedAt}</p>
          </div>
        </div>

        {/* Vehicle summary */}
        <div className="mt-6">
          <h1 className="text-2xl font-semibold tracking-tight">
            {spec.make} {spec.model || ""}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="font-mono text-[10px]">
              {spec.euroStandard}
            </Badge>
            <Badge variant="outline" className="font-mono text-[10px]">
              {spec.horsepower} HP
            </Badge>
            <Badge variant="outline" className="font-mono text-[10px]">
              {spec.year}
            </Badge>
            {listing && (
              <Badge variant="outline" className="font-mono text-[10px]">
                {listing.country}
              </Badge>
            )}
          </div>
          {listing && (
            <div className="mt-2 flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
              <Hash className="h-3 w-3" /> {listing.vin} · {listing.dealer}
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-md border p-4">
            <p className="mb-3 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
              <Gauge className="h-3 w-3" /> Specification
            </p>
            <dl className="space-y-2 text-sm">
              <Row label="Mileage" value={fmtKm(spec.mileage)} />
              <Row label="Age" value={`${age} yrs`} />
              <Row label="Horsepower" value={`${spec.horsepower} HP`} />
              <Row label="Euro Standard" value={spec.euroStandard} />
              {listing && <Row label="Axle Config" value={listing.axleConfig} />}
              {listing && <Row label="Registered" value={listing.registrationDate} />}
            </dl>
          </div>

          <div className="rounded-md border border-primary/30 p-4">
            <p className="mb-3 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
              <Sparkles className="h-3 w-3 text-primary" /> AI Valuation
            </p>
            <p className="font-mono text-3xl font-semibold tabular text-primary">
              {fmtEur(val.estimated)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Market range {fmtEur(val.low)} – {fmtEur(val.high)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Confidence {val.confidence}% · based on {val.sampleSize} comparable listings
            </p>
            {listing && diff !== null && diffPct !== null && (
              <div
                className={
                  "mt-3 rounded-md p-2 text-xs " +
                  (diff < 0 ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive")
                }
              >
                Asking price {fmtEur(listing.price)} is {Math.abs(diffPct).toFixed(1)}%
                {diff < 0 ? " below" : " above"} the AI estimate.
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 rounded-md border p-4">
          <p className="mb-3 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
            <TrendingDown className="h-3 w-3" /> Projected Value
          </p>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Today</p>
              <p className="font-mono text-lg font-semibold tabular">{fmtEur(val.estimated)}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                In 12 months
              </p>
              <p className="font-mono text-lg font-semibold tabular">
                {fmtEur(forecast12.estimated)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                In 24 months
              </p>
              <p className="font-mono text-lg font-semibold tabular">
                {fmtEur(forecast24.estimated)}
              </p>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Projections assume ~90,000 km/year additional mileage accrual and no change in
            emissions-class premium.
          </p>
        </div>

        <Separator className="my-6" />

        <div className="space-y-2 text-xs leading-relaxed text-muted-foreground">
          <p className="flex items-center gap-1.5 font-medium text-foreground">
            <CalendarClock className="h-3 w-3" /> Methodology
          </p>
          <p>
            This estimate is generated from a comparable-sales model weighted by age, mileage,
            engine output, and emissions class against the current TruckVal AI listings pool. See
            the full{" "}
            <Link to="/about" className="text-primary underline print:no-underline">
              methodology page
            </Link>{" "}
            for details on how the estimate and confidence score are calculated.
          </p>
          <p>
            This report is generated from a demonstration dataset and is provided for illustrative
            purposes only. It does not constitute financial or investment advice.
          </p>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-mono tabular">{value}</dd>
    </div>
  );
}
