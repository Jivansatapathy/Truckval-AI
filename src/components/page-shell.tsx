import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";

export function PageShell({
  badgeLabel,
  subtitle,
  headerExtra,
  children,
  mainClassName = "flex-1 p-4 lg:p-6",
}: {
  badgeLabel: string;
  subtitle?: string;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
  mainClassName?: string;
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background text-foreground">
        <AppSidebar />
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-12 items-center justify-between gap-3 border-b bg-background/80 px-4 backdrop-blur">
            <div className="flex items-center gap-3">
              <SidebarTrigger />
              <Badge variant="outline" className="font-mono text-[10px]">
                {badgeLabel}
              </Badge>
              {subtitle && (
                <span className="hidden text-xs text-muted-foreground sm:inline">{subtitle}</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {headerExtra}
              <ThemeToggle />
            </div>
          </header>
          <main className={mainClassName}>{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
