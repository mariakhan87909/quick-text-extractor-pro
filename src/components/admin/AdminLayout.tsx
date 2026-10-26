import React, { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import {
  ScanText,
  Newspaper,
  FileText,
  Search,
  Tag,
  ArrowRightLeft,
  Code2,
  Megaphone,
  Crown,
  Settings,
  KeyRound,
  PlusCircle,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  match: (pathname: string) => boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    to: "/admin",
    label: "Posts",
    icon: Newspaper,
    match: (p) => p === "/admin" || p.startsWith("/admin/new") || p.startsWith("/admin/edit"),
  },
  { to: "/admin/pages", label: "Pages SEO", icon: FileText, match: (p) => p === "/admin/pages" },
  { to: "/admin/seo-audit", label: "SEO Audit", icon: Search, match: (p) => p === "/admin/seo-audit" },
  { to: "/admin/categories", label: "Categories", icon: Tag, match: (p) => p === "/admin/categories" },
  { to: "/admin/redirects", label: "Redirects", icon: ArrowRightLeft, match: (p) => p === "/admin/redirects" },
  { to: "/admin/code-injection", label: "Code Injection", icon: Code2, match: (p) => p === "/admin/code-injection" },
  { to: "/admin/ads", label: "Ads", icon: Megaphone, match: (p) => p === "/admin/ads" },
  { to: "/admin/pricing", label: "Pricing", icon: Crown, match: (p) => p === "/admin/pricing" },
  { to: "/admin/settings", label: "Settings", icon: Settings, match: (p) => p === "/admin/settings" },
  { to: "/admin/apis", label: "APIs", icon: KeyRound, match: (p) => p === "/admin/apis" },
];

function Brand({ onNavigate, interceptNavigation }: { onNavigate?: () => void; interceptNavigation?: (to: string, proceed: () => void) => void }) {
  const nav = useNavigate();
  return (
    <Link
      to="/admin"
      onClick={(e) => {
        onNavigate?.();
        if (interceptNavigation) {
          e.preventDefault();
          interceptNavigation("/admin", () => nav("/admin"));
        }
      }}
      className="flex items-center gap-2.5 px-2"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <ScanText className="h-5 w-5" />
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-bold text-foreground">Advance ImageToText</span>
        <span className="block text-xs text-muted-foreground">Admin Panel</span>
      </span>
    </Link>
  );
}

function SidebarContent({ onNavigate, interceptNavigation }: { onNavigate?: () => void; interceptNavigation?: (to: string, proceed: () => void) => void }) {
  const { pathname } = useLocation();
  const nav = useNavigate();

  const signOut = async () => {
    await supabase.auth.signOut();
    nav("/admin/login");
  };

  // Wraps a sidebar click: with a guard, stop React Router's own
  // navigation (it respects defaultPrevented) and let the guard decide
  // whether to proceed; without one, behave exactly as before.
  const guardedClick = (to: string) => (e: React.MouseEvent) => {
    onNavigate?.();
    if (interceptNavigation) {
      e.preventDefault();
      interceptNavigation(to, () => nav(to));
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b px-3 py-4">
        <Brand onNavigate={onNavigate} interceptNavigation={interceptNavigation} />
      </div>

      <div className="px-3 pt-4">
        <Link to="/admin/new" onClick={guardedClick("/admin/new")}>
          <Button className="w-full justify-start gap-2">
            <PlusCircle className="h-4 w-4" />
            New Post
          </Button>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Manage
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={guardedClick(item.to)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="space-y-1 border-t p-3">
        <Link
          to="/"
          onClick={guardedClick("/")}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          View Site
        </Link>
        <button
          type="button"
          onClick={() => {
            if (interceptNavigation) interceptNavigation("/admin/login", signOut);
            else signOut();
          }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Sign Out
        </button>
      </div>
    </div>
  );
}

interface AdminLayoutProps {
  title?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  // Optional navigation guard, used by the post editor: when provided,
  // sidebar/footer clicks call this instead of navigating directly, so
  // the page can ask about unsaved changes first. Pages that do not pass
  // it keep the existing immediate-navigation behavior.
  interceptNavigation?: (to: string, proceed: () => void) => void;
}

/**
 * Shared professional layout for all admin pages: fixed icon sidebar on
 * desktop, hamburger slide-over on mobile, page title + actions top bar.
 * Styling/layout only — it never changes page behavior.
 */
export function AdminLayout({ title, actions, children, interceptNavigation }: AdminLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r bg-background lg:block">
        <SidebarContent interceptNavigation={interceptNavigation} />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 border-r bg-background shadow-xl">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} interceptNavigation={interceptNavigation} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        {(title || actions) && (
          <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex min-w-0 items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0 lg:hidden"
                  aria-label="Open menu"
                  onClick={() => setMobileOpen(true)}
                >
                  <Menu className="h-5 w-5" />
                </Button>
                {title && <h1 className="truncate text-lg font-bold">{title}</h1>}
              </div>
              {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
            </div>
          </header>
        )}
        {children}
      </div>
    </div>
  );
}
