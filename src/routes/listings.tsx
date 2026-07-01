import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { FilterPanel } from "@/components/filter-panel";
import { ListingsTable, MAX_COMPARE } from "@/components/listings-table";
import { useListingFilters } from "@/hooks/use-listing-filters";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, Columns3, X, Truck } from "lucide-react";

export const Route = createFileRoute("/listings")({
  head: () => ({
    meta: [
      { title: "Listings · TruckVal AI" },
      {
        name: "description",
        content: "Browse and filter the full European used truck listings inventory.",
      },
    ],
  }),
  component: ListingsPage,
});

const fmtEur = (n: number) =>
  new Intl.NumberFormat("en-EU", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);

function exportCsv(listings: ReturnType<typeof useListingFilters>["filtered"]) {
  const headers = [
    "vin",
    "make",
    "model",
    "year",
    "mileage",
    "euroStandard",
    "horsepower",
    "axleConfig",
    "price",
    "country",
    "dealer",
    "registrationDate",
  ] as const;
  const rows = listings.map((l) => headers.map((h) => String(l[h])).join(","));
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `truckval-listings-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function ListingsPage() {
  const filters = useListingFilters();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const navigate = useNavigate();

  const visible = filters.filtered;

  function toggleSelect(vin: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(vin)) next.delete(vin);
      else if (next.size < MAX_COMPARE) next.add(vin);
      return next;
    });
  }

  const avgPrice = visible.length ? visible.reduce((s, l) => s + l.price, 0) / visible.length : 0;

  return (
    <PageShell badgeLabel="TRUCKVAL · LISTINGS" subtitle="Full inventory">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
            <Truck className="h-3 w-3 text-primary" />
            <span>Inventory</span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Listings</h1>
          <p className="text-sm text-muted-foreground">
            {visible.length.toLocaleString()} listings · avg {fmtEur(avgPrice)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Search VIN, dealer, model…"
            value={filters.search}
            onChange={(e) => filters.setSearch(e.target.value)}
            className="w-64 font-mono text-xs"
          />
          <Button variant="outline" size="sm" onClick={() => exportCsv(visible)}>
            <Download className="mr-1.5 h-3.5 w-3.5" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <FilterPanel filters={filters} className="lg:col-span-3" />

        <Card className="lg:col-span-9">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm">Active Listings</CardTitle>
                <CardDescription className="text-xs">
                  {visible.length.toLocaleString()} records · sortable · select up to {MAX_COMPARE}{" "}
                  to compare
                </CardDescription>
              </div>
              <Badge variant="secondary" className="font-mono text-[10px]">
                LIVE
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ListingsTable data={visible} selected={selected} onToggleSelect={toggleSelect} />
          </CardContent>
        </Card>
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
    </PageShell>
  );
}
