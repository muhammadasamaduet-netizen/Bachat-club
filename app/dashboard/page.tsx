"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { MapPin, PiggyBank, ShoppingBag, Sparkles, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/domain/app-shell";
import { DealCard } from "@/components/domain/deal-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDataProvider } from "@/lib/provider";
import { formatPKR, getTimeAwareGreeting } from "@/lib/formatting";
import { calculateVerifiedSavings } from "@/lib/pricing";

const CATEGORIES = [
  { slug: "grocery", label: "Grocery" },
  { slug: "household-essentials", label: "Household Essentials" },
  { slug: "personal-care", label: "Personal Care" },
  { slug: "electronics", label: "Electronics" },
  { slug: "clothing", label: "Clothing" },
  { slug: "stationery", label: "Stationery" },
  { slug: "kitchen-essentials", label: "Kitchen Essentials" },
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

  const { data: deals = [], isLoading: dealsLoading } = useQuery({
    queryKey: ["deals", { neighbourhood: selectedNeighbourhood }],
    queryFn: () => provider.getDeals({ neighbourhood: selectedNeighbourhood }),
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

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Greeting & Neighbourhood */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17211D]">
              {getTimeAwareGreeting(user?.firstName ?? "Neighbour")}
            </h1>
            <p className="text-sm text-[#5B6660] mt-1">
              Your community group-buying hub in Peshawar.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#087F5B]" aria-hidden="true" />
            <label htmlFor="hood-select" className="sr-only">
              Select neighbourhood
            </label>
            <select
              id="hood-select"
              value={selectedNeighbourhood}
              onChange={(e) => setSelectedNeighbourhood(e.target.value)}
              className="bg-white border border-[#E4E9E6] rounded-[10px] px-3 py-2 text-sm font-semibold min-h-[44px]"
            >
              {neighbourhoods.map((n) => (
                <option key={n.slug} value={n.slug}>
                  {n.name}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Your Savings & Community */}
        <section className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-5 space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-[#5B6660]">
              <span>VERIFIED SAVINGS</span>
              <PiggyBank className="w-4 h-4 text-[#087F5B]" aria-hidden="true" />
            </div>
            <div className="text-2xl font-extrabold text-[#064E3B]">
              {formatPKR(verifiedSavings)}
            </div>
            <p className="text-xs text-[#5B6660]">
              From {completedCount} completed {completedCount === 1 ? "order" : "orders"}
            </p>
          </div>

          <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-5 space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-[#5B6660]">
              <span>ACTIVE COMMITMENTS</span>
              <ShoppingBag className="w-4 h-4 text-[#087F5B]" aria-hidden="true" />
            </div>
            <div className="text-2xl font-extrabold text-[#17211D]">{activeCount}</div>
            <p className="text-xs text-[#5B6660]">
              <Link href="/orders" className="text-[#087F5B] font-semibold hover:underline">
                View My Orders →
              </Link>
            </p>
          </div>

          <div className="bg-[#E8F5EF] border border-[#cde6da] rounded-[18px] p-5 space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-[#064E3B]">
              <span>YOUR COMMUNITY</span>
              <Sparkles className="w-4 h-4 text-[#087F5B]" aria-hidden="true" />
            </div>
            <div className="text-2xl font-extrabold text-[#064E3B]">
              {activeHood?.name ?? "Hayatabad"}
            </div>
            <p className="text-xs text-[#064E3B]">
              {deals.filter((d) => d.status === "OPEN").length} open deals near you
            </p>
          </div>
        </section>

        {/* Categories */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Categories</h2>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <Link key={cat.slug} href={`/explore?category=${cat.slug}`}>
                <Badge
                  variant="neutral"
                  className="px-3 py-1.5 text-xs hover:bg-[#E8F5EF] hover:text-[#064E3B] cursor-pointer"
                >
                  {cat.label}
                </Badge>
              </Link>
            ))}
          </div>
        </section>

        {/* Live Group Deals */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Live Group Deals</h2>
            <Link href="/explore">
              <Button variant="ghost" size="sm">
                See all <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>

          {dealsLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-80 bg-white border border-[#E4E9E6] rounded-[18px] animate-pulse"
                />
              ))}
            </div>
          ) : deals.length === 0 ? (
            <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-8 text-center space-y-3">
              <p className="text-sm text-[#5B6660]">
                No deals found in {activeHood?.name ?? "this neighbourhood"} right now.
              </p>
              <Link href="/explore">
                <Button variant="outline">Browse All Peshawar Deals</Button>
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {deals.map((deal) => (
                <DealCard key={deal.id} deal={deal} />
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
