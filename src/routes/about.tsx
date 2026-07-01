import { createFileRoute } from "@tanstack/react-router";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Sparkles, Database, Calculator, Gauge, ShieldCheck, TriangleAlert } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Methodology · TruckVal AI" },
      { name: "description", content: "How TruckVal AI estimates used truck market values." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background text-foreground">
        <AppSidebar />
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-12 items-center justify-between gap-3 border-b bg-background/80 px-4 backdrop-blur">
            <div className="flex items-center gap-3">
              <SidebarTrigger />
              <Badge variant="outline" className="font-mono text-[10px]">
                TRUCKVAL · METHODOLOGY
              </Badge>
            </div>
            <ThemeToggle />
          </header>

          <main className="mx-auto w-full max-w-3xl flex-1 p-4 lg:p-6">
            <div className="mb-6">
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
                <Sparkles className="h-3 w-3 text-primary" />
                <span>How it works</span>
              </div>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight">Valuation Methodology</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                A transparent look at how TruckVal AI arrives at an estimated market value, a price
                range, and a confidence score for any truck.
              </p>
            </div>

            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Database className="h-4 w-4 text-primary" /> Data source
                  </CardTitle>
                  <CardDescription>What the model is comparing against</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <p>
                    Every estimate is grounded in the current pool of active listings across make,
                    model, country, dealer, and registration data. For this demo environment that
                    pool is a seeded sample dataset; in production it would be a live feed of
                    European heavy truck marketplace listings, refreshed continuously.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Calculator className="h-4 w-4 text-primary" /> Price estimate
                  </CardTitle>
                  <CardDescription>How the headline number is calculated</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>The estimate starts from a base fleet price and applies four adjustments:</p>
                  <ul className="ml-4 list-disc space-y-1.5">
                    <li>
                      <span className="font-medium text-foreground">Age depreciation</span> — value
                      declines with each year since registration.
                    </li>
                    <li>
                      <span className="font-medium text-foreground">Mileage</span> — higher
                      accumulated kilometers reduce value proportionally.
                    </li>
                    <li>
                      <span className="font-medium text-foreground">Horsepower</span> — engines
                      above the 420 HP baseline add a premium.
                    </li>
                    <li>
                      <span className="font-medium text-foreground">Emissions class</span> — Euro
                      6c/6d trucks carry a compliance premium over Euro 5/6.
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Gauge className="h-4 w-4 text-primary" /> Market range &amp; confidence
                  </CardTitle>
                  <CardDescription>
                    How the low/high band and confidence score are derived
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <p>
                    The market range is built from the 15th–85th percentile of prices among
                    comparable listings (same make/model, or same make if too few direct comparables
                    exist). The confidence score blends two signals: how many comparable listings
                    back the estimate (sample size), and how recent the vehicle is (fresher
                    registrations have more reliable comparables).
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <ShieldCheck className="h-4 w-4 text-primary" /> Intended use
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <p>
                    TruckVal AI estimates are designed as a starting reference point for
                    negotiations, fleet planning, and market awareness — not as a substitute for a
                    physical inspection, mechanical history check, or a formal appraisal.
                  </p>
                </CardContent>
              </Card>

              <Separator />

              <div className="flex items-start gap-2 rounded-md border border-warning/30 bg-warning/10 p-3 text-xs text-muted-foreground">
                <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                <p>
                  This environment runs on a seeded demo dataset for evaluation purposes. Figures
                  shown throughout the portal are illustrative and do not reflect real market
                  transactions.
                </p>
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
