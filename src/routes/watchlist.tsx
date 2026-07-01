import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { ListingsTable } from "@/components/listings-table";
import { useWatchlist } from "@/hooks/use-watchlist";
import { LISTINGS } from "@/lib/truck-data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";

export const Route = createFileRoute("/watchlist")({
  head: () => ({
    meta: [
      { title: "Watchlist · TruckVal AI" },
      { name: "description", content: "Trucks you've saved for later review." },
    ],
  }),
  component: WatchlistPage,
});

function WatchlistPage() {
  const watchlist = useWatchlist();
  const saved = LISTINGS.filter((l) => watchlist.vins.includes(l.vin));

  return (
    <PageShell badgeLabel="TRUCKVAL · WATCHLIST" subtitle="Saved trucks">
      <div className="mb-4">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          <Star className="h-3 w-3 text-primary" />
          <span>Watchlist</span>
        </div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Watchlist</h1>
        <p className="text-sm text-muted-foreground">
          {saved.length.toLocaleString()} truck{saved.length === 1 ? "" : "s"} saved for later
        </p>
      </div>

      {saved.length === 0 ? (
        <Card className="flex min-h-64 items-center justify-center">
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
            <Star className="h-6 w-6 text-muted-foreground" />
            <p className="text-sm font-medium">Nothing saved yet</p>
            <p className="max-w-sm text-xs text-muted-foreground">
              Tap the star icon on any listing in the table or on a truck's detail page to save it
              here for quick comparison later.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-2">
              <Link to="/listings">Browse listings</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <ListingsTable data={saved} />
          </CardContent>
        </Card>
      )}
    </PageShell>
  );
}
