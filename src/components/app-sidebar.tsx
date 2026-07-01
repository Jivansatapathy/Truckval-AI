import { useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Truck,
  BarChart3,
  Sparkles,
  Globe2,
  Columns3,
  BookOpenText,
  Star,
  Rocket,
  Settings,
  LifeBuoy,
} from "lucide-react";
import { toast } from "sonner";
import { useWatchlist } from "@/hooks/use-watchlist";

type NavItem = {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  section?: string;
  to?:
    | "/listings"
    | "/analytics"
    | "/valuation"
    | "/market"
    | "/compare"
    | "/about"
    | "/watchlist"
    | "/welcome";
  toast?: string;
};

const nav: NavItem[] = [
  { title: "Dashboard", icon: LayoutDashboard, section: "section-dashboard" },
  { title: "Listings", icon: Truck, to: "/listings" },
  { title: "Analytics", icon: BarChart3, to: "/analytics" },
  { title: "AI Valuation", icon: Sparkles, to: "/valuation" },
  { title: "Market", icon: Globe2, to: "/market" },
  { title: "Compare", icon: Columns3, to: "/compare" },
  { title: "Watchlist", icon: Star, to: "/watchlist" },
  { title: "Methodology", icon: BookOpenText, to: "/about" },
];

const secondary: NavItem[] = [
  { title: "Product Tour", icon: Rocket, to: "/welcome" },
  { title: "Settings", icon: Settings, toast: "Settings panel is coming soon." },
  { title: "Support", icon: LifeBuoy, toast: "Reach us at support@truckval.ai" },
];

export function AppSidebar() {
  const { state, setOpenMobile, isMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<string>("section-dashboard");
  const watchlist = useWatchlist();

  useEffect(() => {
    const ids = nav.filter((n) => n.section).map((n) => n.section!);
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    if (els.length === 0) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [pathname]);

  function handleNav(item: NavItem) {
    if (isMobile) setOpenMobile(false);
    if (item.toast) {
      toast(item.toast);
      return;
    }
    if (item.to) {
      navigate({ to: item.to });
      return;
    }
    if (item.section) {
      if (pathname !== "/") {
        navigate({ to: "/" });
        setTimeout(() => {
          document
            .getElementById(item.section!)
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      } else {
        document
          .getElementById(item.section)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  return (
    <Sidebar collapsible="icon" className="border-r">
      <SidebarHeader className="border-b px-3 py-3">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Truck className="h-4 w-4" />
          </div>
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-tight">TruckVal AI</span>
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                Market Terminal
              </span>
            </div>
          )}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {nav.map((item) => {
                const isActive = item.to
                  ? pathname === item.to
                  : pathname === "/" && !!item.section && item.section === activeSection;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.title}
                      onClick={() => handleNav(item)}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                      {item.to === "/watchlist" && watchlist.vins.length > 0 && (
                        <span className="ml-auto rounded-full bg-primary/15 px-1.5 py-0.5 font-mono text-[10px] text-primary">
                          {watchlist.vins.length}
                        </span>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {secondary.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton tooltip={item.title} onClick={() => handleNav(item)}>
                    <item.icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
