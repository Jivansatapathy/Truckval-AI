import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Dashboard } from "@/components/dashboard";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";

function ClockBadge() {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const fmt = () =>
      setNow(new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }));
    fmt();
    const id = setInterval(fmt, 30_000);
    return () => clearInterval(id);
  }, []);
  return <span className="hidden font-mono sm:inline">{now}</span>;
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TruckVal AI · European Used Truck Market Terminal" },
      {
        name: "description",
        content:
          "Real-time analysis and AI valuation for European used heavy trucks. Filter listings, compare market prices, and estimate values instantly.",
      },
      { property: "og:title", content: "TruckVal AI" },
      { property: "og:description", content: "AI-powered valuation for European used trucks." },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background text-foreground">
        <AppSidebar />
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-12 items-center justify-between gap-3 border-b bg-background/80 px-4 backdrop-blur">
            <div className="flex items-center gap-3">
              <SidebarTrigger />
              <div className="hidden items-center gap-2 sm:flex">
                <Badge variant="outline" className="font-mono text-[10px]">
                  TRUCKVAL · v1.0
                </Badge>
                <span className="text-xs text-muted-foreground">European HD Market</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ClockBadge />
              <ThemeToggle />
            </div>
          </header>
          <main className="flex-1">
            <Dashboard />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
