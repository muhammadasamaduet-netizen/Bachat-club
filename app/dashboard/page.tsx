"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  MapPin,
  PiggyBank,
  ShoppingBag,
  Sparkles,
  ArrowRight,
  Flame,
  Clock,
} from "lucide-react";
import { AppShell } from "@/components/domain/app-shell";
import { DealCard } from "@/components/domain/deal-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDataProvider } from "@/lib/provider";
import { formatPKR, getTimeAwareGreeting } from "@/lib/formatting";
import { calculateVerifiedSavings } from "@/lib/pricing";

const CATEGORIES = [
  { slug: "grocery", label: "Grocery" },
  { slug: "household-essentials", label: "Household" },
  { slug: "kitchen-essentials", label: "Kitchen" },
  { slug: "stationery", label: "Stationery" },
  { slug: "personal-care", label: "Personal Care" },
  { slug: "electronics", label: "Electronics" },
  { slug: "clothing", label: "Clothing" },
  { slug: "other", label: "Other" },
];

export default function DashboardPage() {
  const provider = getDataProvider();
  const [selectedNeighbourhood, setSelectedNeighbourhood] = useState("hayatabad");

  const { data: user } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => provider.getCurrentUser(),
  });

  const { data: neighbourhoods = [] } = useQuery({
    queryKey: ["neighbourhoods"],
    queryFn: () => provider.getNeighbourhoods(),
  });

  const { data: localDeals = [], isLoading: dealsLoading } = useQuery({
    queryKey: ["deals", { neighbourhood: selectedNeighbourhood }],
    queryFn: () => provider.getDeals({ neighbourhood: selectedNeighbourhood }),
  });

  const { data: allDeals = [] } = useQuery({
    queryKey: ["deals", { sort: "most_participants" }],
    queryFn: () => provider.getDeals({ sort: "most_participants" }),
  });

  const { data: orders = [] } = useQuery({
    queryKey: ["orders"],
    queryFn: () => provider.getOrders(),
  });

  const verifiedSavings = orders.reduce(
    (sum, o) =>
      sum +
      calculateVerifiedSavings(
        o.retailPriceAtCreation,
        o.finalUnitPrice ?? o.unitPriceAtJoin,
        o.quantity,
        o.status,
        o.paymentConfirmed
      ),
    0
  );

  const completedCount = orders.filter((o) => o.status === "COMPLETED").length;
  const activeCount = orders.filter(
    (o) => o.status !== "COMPLETED" && o.status !== "CANCELLED"
  ).length;

  const activeHood = neighbourhoods.find((n) => n.slug === selectedNeighbourhood);
  const trendingDeals = allDeals.filter((d) => d.status === "OPEN").slice(0, 3);
  const recentlyAdded = [...allDeals].reverse().slice(0, 3);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Greeting & Compact Neighbourhood Selector */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#17211D] tracking-tight">
              {getTimeAwareGreeting(user?.firstName ?? "Neighbour")}
            </h1>
            <p className="text-xs sm:text-sm text-[#5B6660] mt-0.5">
              Join neighbours in Peshawar to unlock wholesale prices.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="relative flex items-center bg-white border border-[#E4E9E6] rounded-[11px] px-3 min-h-[40px] shadow-xs">
              <MapPin className="w-4 h-4 text-[#087F5B] mr-1.5 shrink-0" aria-hidden="true" />
              <label htmlFor="hood-select" className="sr-only">
                Select neighbourhood
              </label>
              <select
                id="hood-select"
                value={selectedNeighbourhood}
                onChange={(e) => setSelectedNeighbourhood(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-semibold text-[#17211D] focus:outline-none cursor-pointer pr-2"
              >
                {neighbourhoods.map((n) => (
                  <option key={n.slug} value={n.slug}>
                    {n.name}
                  </option>
                ))}
              </select>
            </div>
            <Link href="/explore">
              <Button size="sm" className="min-h-[40px]">
                Explore Deals
              </Button>
            </Link>
          </div>
        </section>

        {/* Two-column stats on mobile/tablet, 3-column on desktop */}
        <section className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-white border border-[#E4E9E6] rounded-[16px] p-4 space-y-1 shadow-xs">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#5B6660] tracking-wide">
              <span>VERIFIED SAVINGS</span>
              <PiggyBank className="w-4 h-4 text-[#087F5B]" aria-hidden="true" />
            </div>
            <div className="text-lg sm:text-2xl font-extrabold text-[#064E3B]">
              {formatPKR(verifiedSavings)}
            </div>
            <p className="text-[11px] text-[#5B6660]">
              {completedCount} completed {completedCount === 1 ? "order" : "orders"}
            </p>
          </div>

          <div className="bg-white border border-[#E4E9E6] rounded-[16px] p-4 space-y-1 shadow-xs">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#5B6660] tracking-wide">
              <span>ACTIVE DEALS</span>
              <ShoppingBag className="w-4 h-4 text-[#087F5B]" aria-hidden="true" />
            </div>
            <div className="text-lg sm:text-2xl font-extrabold text-[#17211D]">
              {activeCount}
            </div>
            <p className="text-[11px] text-[#5B6660]">
              <Link href="/orders" className="text-[#087F5B] font-semibold hover:underline">
                Track orders →
              </Link>
            </p>
          </div>

          <div className="col-span-2 lg:col-span-1 bg-[#E8F5EF] border border-[#cde6da] rounded-[16px] p-4 space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#064E3B] tracking-wide">
              <span>YOUR COMMUNITY</span>
              <Sparkles className="w-4 h-4 text-[#087F5B]" aria-hidden="true" />
            </div>
            <div className="text-lg sm:text-2xl font-extrabold text-[#064E3B]">
              {activeHood?.name ?? "Hayatabad"}
            </div>
            <p className="text-[11px] text-[#064E3B]">
              {localDeals.filter((d) => d.status === "OPEN").length} open deals near you
            </p>
          </div>
        </section>

        {/* Horizontal Category Chips */}
        <section className="space-y-2.5">
          <h2 className="text-sm font-bold text-[#5B6660] uppercase tracking-wider">
            Categories
          </h2>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {CATEGORIES.map((cat) => (
              <Link key={cat.slug} href={`/explore?category=${cat.slug}`} className="shrink-0">
                <Badge
                  variant="neutral"
                  className="px-3.5 py-2 text-xs font-semibold bg-white hover:bg-[#E8F5EF] hover:text-[#064E3B] hover:border-[#cde6da] transition-colors cursor-pointer"
                >
                  {cat.label}
                </Badge>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured Local Deals */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-bold">
              Featured in {activeHood?.name ?? "Your Area"}
            </h2>
            <Link href={`/explore?neighbourhood=${selectedNeighbourhood}`}>
              <Button variant="ghost" size="sm">
                See all <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>

          {dealsLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-80 bg-white border border-[#E4E9E6] rounded-[18px] animate-pulse"
                />
              ))}
            </div>
          ) : localDeals.length === 0 ? (
            <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-6 text-center space-y-3">
              <p className="text-sm text-[#5B6660]">
                No deals in {activeHood?.name ?? "this neighbourhood"} right now.
              </p>
              <Link href="/explore">
                <Button variant="outline" size="sm">Browse All Peshawar Deals</Button>
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {localDeals.map((deal) => (
                <DealCard key={deal.id} deal={deal} />
              ))}
            </div>
          )}
        </section>

        {/* Trending Deals */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-bold flex items-center gap-2">
              <Flame className="w-5 h-5 text-[#087F5B]" aria-hidden="true" />
              Trending Across Peshawar
            </h2>
            <Link href="/explore">
              <Button variant="ghost" size="sm">
                Explore <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {trendingDeals.map((deal) => (
              <DealCard key={deal.id} deal={deal} />
            ))}
          </div>
        </section>

        {/* Recently Added */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-bold flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#087F5B]" aria-hidden="true" />
              Recently Added
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentlyAdded.map((deal) => (
              <DealCard key={deal.id} deal={deal} />
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
