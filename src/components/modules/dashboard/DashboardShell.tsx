"use client";

import { Button } from "@/components/ui/button";
import { NavSection } from "@/lib/navItems.config";
import { logoutUser } from "@/services/auth/logoutUser";
import { UserInfo } from "@/types";
import {
  CreditCard,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  ShoppingBag,
  Store,
  Tags,
  Truck,
  User,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const ICON_MAP: Record<string, typeof LayoutDashboard> = {
  LayoutDashboard,
  ImageIcon,
  Users,
  Tags,
  Package,
  ShoppingBag,
  CreditCard,
  Truck,
  MapPin,
  User,
  Store,
  Home,
};

interface DashboardShellProps {
  sections: NavSection[];
  user: UserInfo;
  children: React.ReactNode;
}

export default function DashboardShell({
  sections,
  user,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderNavContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <span className="font-editorial text-base font-bold">E</span>
          </div>
          <div>
            <span className="font-editorial block text-lg font-bold tracking-tight text-foreground leading-none">
              EASYNESS
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-accent">
              Studio Portal
            </span>
          </div>
        </Link>

        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-sidebar-hover lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Sections */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {sections.map((section, sIdx) => (
          <div key={sIdx}>
            {section.title && (
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                {section.title}
              </p>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = ICON_MAP[item.icon] || LayoutDashboard;
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href ||
                      (item.href !== "/dashboard" &&
                        item.href !== "/seller/dashboard" &&
                        item.href !== "/admin/dashboard" &&
                        pathname.startsWith(item.href));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                      isActive
                        ? "bg-sidebar-active text-sidebar-active-foreground shadow-sm"
                        : "text-ink-secondary hover:bg-sidebar-hover hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer User Card */}
      <div className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3 rounded-xl bg-secondary/70 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            {user.name?.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-foreground">
              {user.name}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>
        <form action={logoutUser} className="mt-2.5">
          <Button
            type="submit"
            variant="outline"
            size="sm"
            className="w-full justify-center text-destructive hover:bg-destructive-soft"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </Button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-68 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
        {renderNavContent()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-foreground/40 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-10 w-[82vw] max-w-72 border-r border-sidebar-border bg-sidebar shadow-xl">
            {renderNavContent(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-15 items-center justify-between gap-3 border-b border-border bg-card/85 px-3.5 backdrop-blur-md sm:h-16 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="min-w-0">
              <p className="truncate text-xs text-muted-foreground">
                Signed in as{" "}
                <span className="font-semibold text-foreground">
                  {user.shopName || user.name}
                </span>
              </p>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
