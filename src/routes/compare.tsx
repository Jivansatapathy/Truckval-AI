import { createFileRoute, Link } from "@tanstack/react-router";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LISTINGS, estimateValue, type Listing } from "@/lib/truck-data";
import { Columns3, Sparkles, ArrowLeft } from "lucide-react";

type CompareSearch = { vins?: string };

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Compare Trucks · TruckVal AI" },
      { name: "description", content: "Side-by-side comparison of used truck listings." },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): CompareSearch => ({
    vins: typeof search.vins === "string" ? search.vins : undefined,
  }),
  component: ComparePage,
});

const fmtEur = (n: number) =>
  new Intl.NumberFormat("en-EU", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
const fmtKm = (n: number) => new Intl.NumberFormat("en-EU").format(n) + " km";

function ComparePage() {
  const { vins } = Route.useSearch();
  const vinList = vins ? vins.split(",").filter(Boolean) : [];
  const listings = vinList
    .map((vin) => LISTINGS.find((l) => l.vin === vin))
    .filter((l): l is Listing => !!l);

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background text-foreground">
        <AppSidebar />
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-12 items-center justify-between gap-3 border-b bg-background/80 px-4 backdrop-blur">
            <div className="flex items-center gap-3">
              <SidebarTrigger />
              <Badge variant="outline" className="font-mono text-[10px]">
                TRUCKVAL · COMPARE
              </Badge>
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
            </div>

            <div className="mb-6 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
              <Columns3 className="h-3 w-3 text-primary" />
              <span>Side-by-side comparison</span>
            </div>

            {listings.length < 2 ? (
              <Card className="flex min-h-64 items-center justify-center">
                <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                  <Columns3 className="h-6 w-6 text-muted-foreground" />
                  <p className="text-sm font-medium">Nothing to compare yet</p>
                  <p className="max-w-sm text-xs text-muted-foreground">
                    Select 2–3 trucks from the listings table on the dashboard, then click "Compare"
                    to see them side by side here.
                  </p>
                  <Button asChild variant="outline" size="sm" className="mt-2">
                    <Link to="/">Go to listings</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div
                className="grid gap-4"
                style={{ gridTemplateColumns: `repeat(${listings.length}, minmax(0, 1fr))` }}
              >
                {listings.map((listing) => {
                  const val = estimateValue({
                    make: listing.make,
                    model: listing.model,
                    year: listing.year,
                    mileage: listing.mileage,
                    horsepower: listing.horsepower,
                    euroStandard: listing.euroStandard,
                  });
                  const diff = listing.price - val.estimated;
                  const isDeal = diff < 0;
                  return (
                    <Card key={listing.vin} className="overflow-hidden">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">
                          {listing.make} {listing.model}
                        </CardTitle>
                        <CardDescription className="font-mono text-[11px]">
                          {listing.vin}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <CompareRow label="Year" value={String(listing.year)} />
                        <CompareRow label="Mileage" value={fmtKm(listing.mileage)} />
                        <CompareRow label="Horsepower" value={`${listing.horsepower} HP`} />
                        <CompareRow label="Euro Standard" value={listing.euroStandard} />
                        <CompareRow label="Axle Config" value={listing.axleConfig} />
                        <CompareRow label="Country" value={listing.country} />
                        <CompareRow label="Dealer" value={listing.dealer} />
                        <div className="border-t pt-3">
                          <CompareRow
                            label="Asking Price"
                            value={fmtEur(listing.price)}
                            emphasize
                          />
                          <div className="mt-2 flex items-center gap-1.5 text-xs">
                            <Sparkles className="h-3 w-3 text-primary" />
                            <span className="text-muted-foreground">AI estimate</span>
                            <span className="ml-auto font-mono">{fmtEur(val.estimated)}</span>
                          </div>
                          <div
                            className={
                              "mt-2 rounded-md p-2 text-center text-[11px] " +
                              (isDeal
                                ? "bg-primary/10 text-primary"
                                : "bg-destructive/10 text-destructive")
                            }
                          >
                            {isDeal
                              ? `${fmtEur(Math.abs(diff))} below estimate`
                              : `${fmtEur(diff)} above estimate`}
                          </div>
                        </div>
                        <Button asChild variant="outline" size="sm" className="w-full">
                          <Link to="/truck/$vin" params={{ vin: listing.vin }}>
                            View full listing
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function CompareRow({
  label,
  value,
  emphasize,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span
        className={"font-mono tabular " + (emphasize ? "text-base font-semibold text-primary" : "")}
      >
        {value}
      </span>
    </div>
  );
}
