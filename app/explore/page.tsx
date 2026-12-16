"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { AppShell } from "@/components/domain/app-shell";
import { DealCard } from "@/components/domain/deal-card";
import { Button } from "@/components/ui/button";
import { getDataProvider } from "@/lib/provider";
import type { DealFilters } from "@/lib/data-provider";

function ExploreContent() {
  const searchParams = useSearchParams();
  const provider = getDataProvider();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "all");
  const [neighbourhood, setNeighbourhood] = useState(
    searchParams.get("neighbourhood") ?? "all"
  );
  const [sort, setSort] = useState<DealFilters["sort"]>("almost_unlocked");

  const { data: neighbourhoods = [] } = useQuery({
    queryKey: ["neighbourhoods"],
    queryFn: () => provider.getNeighbourhoods(),
  });

  const { data: deals = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["deals", { query, category, neighbourhood, sort }],
    queryFn: () => provider.getDeals({ query, category, neighbourhood, sort }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold">Explore Group Deals</h1>
        <p className="text-sm text-[#5B6660] mt-1">
          Search in English or Roman Urdu (e.g. <em>tel</em>, <em>chawal</em>, <em>cheeni</em>, <em>aata</em>).
        </p>
      </div>

      {/* Search & Filters */}
      <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#5B6660] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <label htmlFor="explore-search" className="sr-only">
            Search deals
          </label>
          <input
            id="explore-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search oil, chawal, sabzi..."
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#E4E9E6] rounded-[10px] min-h-[44px]"
          />
        </div>

        <div>
          <label htmlFor="explore-category" className="sr-only">
            Category
          </label>
          <select
            id="explore-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2.5 text-sm border border-[#E4E9E6] rounded-[10px] bg-white min-h-[44px]"
          >
            <option value="all">All Categories</option>
            <option value="grocery">Grocery</option>
            <option value="household-essentials">Household Essentials</option>
            <option value="kitchen-essentials">Kitchen Essentials</option>
            <option value="stationery">Stationery</option>
            <option value="personal-care">Personal Care</option>
            <option value="electronics">Electronics</option>
            <option value="clothing">Clothing</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label htmlFor="explore-hood" className="sr-only">
            Neighbourhood
          </label>
          <select
            id="explore-hood"
            value={neighbourhood}
            onChange={(e) => setNeighbourhood(e.target.value)}
            className="w-full px-3 py-2.5 text-sm border border-[#E4E9E6] rounded-[10px] bg-white min-h-[44px]"
          >
            <option value="all">All Neighbourhoods</option>
            {neighbourhoods.map((n) => (
              <option key={n.slug} value={n.slug}>
                {n.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="explore-sort" className="sr-only">
            Sort by
          </label>
          <select
            id="explore-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as DealFilters["sort"])}
            className="w-full px-3 py-2.5 text-sm border border-[#E4E9E6] rounded-[10px] bg-white min-h-[44px]"
          >
            <option value="almost_unlocked">Almost Unlocked</option>
            <option value="ending_soon">Ending Soon</option>
            <option value="most_participants">Most Participants</option>
            <option value="best_savings">Best Savings</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-80 bg-white border border-[#E4E9E6] rounded-[18px] animate-pulse"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-8 text-center space-y-3">
          <p className="text-sm text-[#B91C1C]">Could not load deals.</p>
          <Button variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : deals.length === 0 ? (
        <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-8 text-center space-y-3">
          <p className="text-sm text-[#5B6660]">No deals match your filters.</p>
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setCategory("all");
              setNeighbourhood("all");
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {deals.map((deal) => (
            <DealCard key={deal.id} deal={deal} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="h-96 animate-pulse bg-white rounded-[18px]" />}>
        <ExploreContent />
      </Suspense>
    </AppShell>
  );
}
