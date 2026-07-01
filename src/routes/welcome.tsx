import { createFileRoute, Link } from "@tanstack/react-router";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LISTINGS, MAKES, COUNTRIES_LIST } from "@/lib/truck-data";
import { Truck, Sparkles, BarChart3, Columns3, FileText, ArrowRight, Star } from "lucide-react";

export const Route = createFileRoute("/welcome")({
  head: () => ({
    meta: [
      { title: "TruckVal AI · European Used Truck Market Terminal" },
      {
        name: "description",
        content: "AI-powered valuation and market intelligence for European used heavy trucks.",
      },
    ],
  }),
  component: WelcomePage,
});

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI Valuation",
    description:
      "Estimate market value from spec, backed by comparable listings and a transparent confidence score.",
  },
  {
    icon: BarChart3,
    title: "Market Analytics",
    description: "Price trends by make, model, year, and country across the entire inventory.",
  },
  {
    icon: Columns3,
    title: "Side-by-Side Compare",
    description: "Select up to three trucks and compare specs, pricing, and valuation at a glance.",
  },
  {
    icon: FileText,
    title: "Printable Reports",
    description: "Generate a shareable valuation report, including a 24-month price forecast.",
  },
  {
    icon: Star,
    title: "Watchlist & Saved Searches",
    description: "Save trucks and filter presets for later, right in your browser.",
  },
  {
    icon: Truck,
    title: "Full Listings Inventory",
    description: "Filter, sort, and export the complete European heavy truck market feed.",
  },
];

function WelcomePage() {
  const stats = [
    { label: "Listings tracked", value: LISTINGS.length.toLocaleString() },
    { label: "Makes covered", value: MAKES.length.toString() },
    { label: "Countries", value: COUNTRIES_LIST.length.toString() },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-background/80 px-4 backdrop-blur sm:px-8">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Truck className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight">TruckVal AI</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild size="sm">
            <Link to="/">
              Enter Portal <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden px-4 py-20 text-center sm:px-8">
          <div className="grid-bg absolute inset-0 opacity-40" aria-hidden />
          <div
            className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/20 blur-3xl"
            aria-hidden
          />
          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs uppercase tracking-widest text-muted-foreground">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
              European HD Market Terminal
            </div>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              AI-Powered Valuation for the Used Truck Market
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              Filter listings, track market trends, and get an instant, data-backed valuation for
              any European heavy truck — with reports you can hand straight to a client.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg">
                <Link to="/">
                  Enter Portal <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/about">See the methodology</Link>
              </Button>
            </div>
          </div>

          <div className="relative mx-auto mt-14 grid max-w-lg grid-cols-3 gap-4">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="font-mono text-2xl font-semibold text-primary tabular">
                  {s.value}
                </div>
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <Card key={f.title}>
                <CardContent className="space-y-2 p-5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/15 text-primary">
                    <f.icon className="h-4.5 w-4.5" />
                  </div>
                  <h3 className="text-sm font-semibold">{f.title}</h3>
                  <p className="text-xs text-muted-foreground">{f.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA footer */}
        <section className="border-t px-4 py-14 text-center sm:px-8">
          <h2 className="text-xl font-semibold tracking-tight">Ready to explore the market?</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            No sign-up required — this is a live demo running on a seeded sample dataset.
          </p>
          <div className="mt-6">
            <Button asChild size="lg">
              <Link to="/">
                Enter Portal <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}
