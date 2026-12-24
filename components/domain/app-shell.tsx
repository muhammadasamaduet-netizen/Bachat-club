"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Home,
  Compass,
  ShoppingBag,
  PiggyBank,
  User,
  Bell,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { DemoBanner } from "./demo-banner";
import { cn } from "@/components/ui/button";
import { getDataProvider } from "@/lib/provider";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/orders", label: "Orders", icon: ShoppingBag },
  { href: "/savings", label: "Savings", icon: PiggyBank },
  { href: "/settings", label: "Profile", icon: User },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const provider = getDataProvider();

  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => provider.getNotifications(),
  });
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7] text-[#17211D]">
      <DemoBanner />
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E4E9E6]">
        <div className="max-w-[1200px] mx-auto px-3 sm:px-4 h-14 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-base sm:text-lg tracking-tight text-[#064E3B] shrink-0"
          >
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-[9px] bg-[#087F5B] text-white flex items-center justify-center font-extrabold text-sm">
              B
            </span>
            <span>BACHAT CLUB</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-3 py-1.5 rounded-[10px] text-sm font-semibold transition-colors",
                    active
                      ? "bg-[#E8F5EF] text-[#064E3B]"
                      : "text-[#5B6660] hover:text-[#17211D] hover:bg-[#FAFAF7]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/communities"
              className={cn(
                "px-3 py-1.5 rounded-[10px] text-sm font-semibold transition-colors flex items-center gap-1.5",
                pathname?.startsWith("/communities")
                  ? "bg-[#E8F5EF] text-[#064E3B]"
                  : "text-[#5B6660] hover:text-[#17211D] hover:bg-[#FAFAF7]"
              )}
            >
              <Users className="w-4 h-4" />
              Communities
            </Link>
          </nav>

          <div className="flex items-center gap-1.5">
            <Link
              href="/notifications"
              aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
              className="relative p-2 rounded-[10px] text-[#5B6660] hover:bg-[#E8F5EF] hover:text-[#064E3B] min-w-[40px] min-h-[40px] flex items-center justify-center transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#DC5454] ring-2 ring-white" />
              )}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-3 sm:px-4 py-4 sm:py-6 pb-24 md:pb-10">
        {children}
      </main>

      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E4E9E6] flex items-center justify-around px-1 pt-1 pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.03)]"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center min-w-[56px] min-h-[48px] rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors",
                active ? "text-[#087F5B]" : "text-[#5B6660]"
              )}
            >
              <Icon className={cn("w-5 h-5 mb-0.5", active && "stroke-[2.4]")} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
