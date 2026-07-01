import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { LISTINGS, estimateValue, type Listing } from "@/lib/truck-data";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useWatchlist } from "@/hooks/use-watchlist";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  Truck,
  Gauge,
  Euro,
  CalendarClock,
  MapPin,
  Building2,
  Cog,
  Fuel,
  Hash,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Printer,
  Star,
} from "lucide-react";

export const Route = createFileRoute("/truck/$vin")({
  head: ({ params }) => ({
    meta: [
      { title: `Truck ${params.vin.slice(0, 8)} · TruckVal AI` },
      { name: "description", content: "Detailed listing view with AI market valuation." },
    ],
  }),
  loader: ({ params }) => {
    const listing = LISTINGS.find((l) => l.vin === params.vin);
    if (!listing) throw notFound();
    return { listing };
  },
  notFoundComponent: () => (
    <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
      <div className="text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">404</p>
        <h1 className="mt-2 text-2xl font-semibold">Truck not found</h1>
        <Link to="/" className="mt-4 inline-block text-sm text-primary underline">
          Back to dashboard
        </Link>
      </div>
    </div>
  ),
  errorComponent: ({ error, reset }) => (
    <div className="p-6 text-sm text-destructive">
      {error.message}
      <Button onClick={reset} className="ml-3" size="sm">
        Retry
      </Button>
    </div>
  ),
  component: TruckPage,
});

const fmtEur = (n: number) =>
  new Intl.NumberFormat("en-EU", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
const fmtKm = (n: number) => new Intl.NumberFormat("en-EU").format(n) + " km";

function TruckPage() {
  const { listing } = Route.useLoaderData() as { listing: Listing };
  const watchlist = useWatchlist();
  const saved = watchlist.isSaved(listing.vin);
  const val = estimateValue({
    make: listing.make,
    model: listing.model,
    year: listing.year,
    mileage: listing.mileage,
    horsepower: listing.horsepower,
    euroStandard: listing.euroStandard,
  });
  const diff = listing.price - val.estimated;
  const diffPct = (diff / val.estimated) * 100;
  const isDeal = diff < 0;
  const age = 2025 - listing.year;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background text-foreground">
        <AppSidebar />
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-12 items-center justify-between gap-3 border-b bg-background/80 px-4 backdrop-blur">
            <div className="flex items-center gap-3">
              <SidebarTrigger />
              <Badge variant="outline" className="font-mono text-[10px]">
                TRUCKVAL · DETAIL
              </Badge>
              <span className="hidden text-xs text-muted-foreground sm:inline">
                Listing inspection
              </span>
            </div>
            <ThemeToggle />
          </header>

          <main className="flex-1 p-4 lg:p-6">
            <div className="mb-4 flex items-center justify-between">
              <Button asChild variant="ghost" size="sm">
                <Link to="/">
                  <ArrowLeft className="mr-1.5 h-3.5 w-3.5" /> Back to listings
                </Link>
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  variant={saved ? "default" : "outline"}
                  size="sm"
                  onClick={() => watchlist.toggle(listing.vin)}
                >
                  <Star className={cn("mr-1.5 h-3.5 w-3.5", saved && "fill-current")} />
                  {saved ? "Saved" : "Save"}
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link to="/report" search={{ vin: listing.vin }}>
                    <Printer className="mr-1.5 h-3.5 w-3.5" /> Export report
                  </Link>
                </Button>
              </div>
            </div>

            {/* Header card */}
            <Card className="mb-4 overflow-hidden">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent" />
                <CardContent className="relative flex flex-wrap items-start justify-between gap-4 p-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
                      <Truck className="h-3 w-3 text-primary" />
                      <span>{listing.country}</span>
                      <span className="opacity-50">·</span>
                      <span>{listing.dealer}</span>
                    </div>
                    <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                      {listing.make} {listing.model}
                    </h1>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {listing.euroStandard}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {listing.axleConfig}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {listing.horsepower} HP
                      </Badge>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {listing.year}
                      </Badge>
                    </div>
                    <div className="mt-3 flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                      <Hash className="h-3 w-3" />
                      {listing.vin}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      Asking price
                    </p>
                    <p className="font-mono text-4xl font-semibold text-primary tabular">
                      {fmtEur(listing.price)}
                    </p>
                    <div
                      className={
                        "mt-2 inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-xs " +
                        (isDeal
                          ? "bg-primary/15 text-primary"
                          : "bg-destructive/15 text-destructive")
                      }
                    >
                      {isDeal ? (
                        <TrendingDown className="h-3 w-3" />
                      ) : (
                        <TrendingUp className="h-3 w-3" />
                      )}
                      {diffPct.toFixed(1)}% vs AI estimate
                    </div>
                  </div>
                </CardContent>
              </div>
            </Card>

            <div className="grid gap-4 lg:grid-cols-3">
              {/* Specs */}
              <Card className="lg:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Specifications</CardTitle>
                  <CardDescription>Full technical & registration data</CardDescription>
                </CardHeader>
                <CardContent>
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
                    <Spec icon={Truck} label="Make" value={listing.make} />
                    <Spec icon={Truck} label="Model" value={listing.model} />
                    <Spec icon={CalendarClock} label="Year" value={String(listing.year)} />
                    <Spec icon={Gauge} label="Mileage" value={fmtKm(listing.mileage)} />
                    <Spec icon={Cog} label="Horsepower" value={`${listing.horsepower} HP`} />
                    <Spec icon={Cog} label="Axle Config" value={listing.axleConfig} />
                    <Spec icon={Fuel} label="Euro Standard" value={listing.euroStandard} />
                    <Spec icon={CalendarClock} label="Age" value={`${age} yrs`} />
                    <Spec
                      icon={CalendarClock}
                      label="Registered"
                      value={listing.registrationDate}
                    />
                    <Spec icon={MapPin} label="Country" value={listing.country} />
                    <Spec icon={Building2} label="Dealer" value={listing.dealer} />
                    <Spec icon={Euro} label="Price" value={fmtEur(listing.price)} />
                  </dl>
                  <Separator className="my-6" />
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Metric
                      label="€ / 1000 km"
                      value={fmtEur(listing.price / (listing.mileage / 1000))}
                    />
                    <Metric label="€ / HP" value={fmtEur(listing.price / listing.horsepower)} />
                    <Metric
                      label="€ / year of age"
                      value={age > 0 ? fmtEur(listing.price / age) : "—"}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Valuation */}
              <Card className="relative overflow-hidden">
                <div className="absolute right-0 top-0 h-32 w-32 -translate-y-8 translate-x-8 rounded-full bg-primary/10 blur-3xl" />
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Sparkles className="h-4 w-4 text-primary" /> AI Valuation
                  </CardTitle>
                  <CardDescription>Based on {val.sampleSize} comparables</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      Estimated value
                    </p>
                    <p className="font-mono text-3xl font-semibold tabular">
                      {fmtEur(val.estimated)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      Market range
                    </p>
                    <p className="font-mono text-sm tabular">
                      {fmtEur(val.low)} – {fmtEur(val.high)}
                    </p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-primary"
                        style={{
                          marginLeft: `${Math.max(0, Math.min(100, ((listing.price - val.low) / (val.high - val.low)) * 100))}%`,
                          width: "4px",
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                        Confidence
                      </p>
                      <span className="font-mono text-xs">{val.confidence}%</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full bg-primary" style={{ width: `${val.confidence}%` }} />
                    </div>
                  </div>
                  <Separator />
                  <div
                    className={
                      "rounded-md p-3 text-xs " +
                      (isDeal ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive")
                    }
                  >
                    {isDeal
                      ? `Listed ${fmtEur(Math.abs(diff))} below AI estimate — potential deal.`
                      : `Listed ${fmtEur(diff)} above AI estimate — priced over market.`}
                  </div>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Spec({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3 w-3" /> {label}
      </dt>
      <dd className="mt-1 font-mono text-sm tabular">{value}</dd>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-muted/30 p-3">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono text-sm font-semibold tabular">{value}</p>
    </div>
  );
}
