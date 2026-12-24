"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { AppShell } from "@/components/domain/app-shell";
import { DealCard } from "@/components/domain/deal-card";
import { Button, cn } from "@/components/ui/button";
import { getDataProvider } from "@/lib/provider";
import { resolveTierPrice } from "@/lib/pricing";
import type { DealFilters } from "@/lib/data-provider";

const CATEGORIES = [
  { slug: "all", label: "All" },
  { slug: "grocery", label: "Grocery" },
  { slug: "household-essentials", label: "Household" },
  { slug: "kitchen-essentials", label: "Kitchen" },
  { slug: "stationery", label: "Stationery" },
  { slug: "personal-care", label: "Personal Care" },
  { slug: "electronics", label: "Electronics" },
  { slug: "clothing", label: "Clothing" },
];

function ExploreContent() {
  const searchParams = useSearchParams();
  const provider = getDataProvider();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "all");
  const [neighbourhood, setNeighbourhood] = useState(
    searchParams.get("neighbourhood") ?? "all"
  );
  const [sort, setSort] = useState<DealFilters["sort"]>("almost_unlocked");
  const [maxPrice, setMaxPrice] = useState<number>(3000);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const { data: neighbourhoods = [] } = useQuery({
    queryKey: ["neighbourhoods"],
    queryFn: () => provider.getNeighbourhoods(),
  });

  const { data: rawDeals = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["deals", { query, category, neighbourhood, sort }],
    queryFn: () => provider.getDeals({ query, category, neighbourhood, sort }),
  });

  const deals = rawDeals.filter((d) => {
    const p = resolveTierPrice(d.tiers, d.totalCommittedUnits, d.retailPrice, d.status);
    return p.currentUnitPrice <= maxPrice;
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
          Explore Group Deals
        </h1>
        <p className="text-xs sm:text-sm text-[#5B6660] mt-0.5">
          Search in English or Roman Urdu (e.g. <em>tel</em>, <em>chawal</em>, <em>cheeni</em>, <em>aata</em>).
        </p>
      </div>

      {/* Compact Search Bar + Filter Toggle */}
      <div className="flex gap-2">
        <div className="relative flex-1">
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
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E4E9E6] rounded-[11px] min-h-[44px]"
          />
        </div>
        <Button
          type="button"
          variant={filtersOpen ? "secondary" : "outline"}
          onClick={() => setFiltersOpen((v) => !v)}
          aria-expanded={filtersOpen}
          className="shrink-0"
        >
          {filtersOpen ? <X className="w-4 h-4" /> : <SlidersHorizontal className="w-4 h-4" />}
          <span className="hidden sm:inline">Filters</span>
        </Button>
      </div>

      {/* Horizontal Category Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((cat) => {
          const active = category === cat.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setCategory(cat.slug)}
              className={cn(
                "shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer min-h-[34px]",
                active
                  ? "bg-[#087F5B] text-white border-[#087F5B]"
                  : "bg-white text-[#5B6660] border-[#E4E9E6] hover:border-[#087F5B]"
              )}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Collapsible Filters */}
      {filtersOpen && (
        <div className="bg-white border border-[#E4E9E6] rounded-[16px] p-4 grid sm:grid-cols-3 gap-3 shadow-xs">
          <div>
            <label htmlFor="explore-hood" className="block text-xs font-semibold text-[#5B6660] mb-1">
              Neighbourhood
            </label>
            <select
              id="explore-hood"
              value={neighbourhood}
              onChange={(e) => setNeighbourhood(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E4E9E6] rounded-[10px] bg-white min-h-[40px]"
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
            <label htmlFor="explore-sort" className="block text-xs font-semibold text-[#5B6660] mb-1">
              Sort By
            </label>
            <select
              id="explore-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as DealFilters["sort"])}
              className="w-full px-3 py-2 text-sm border border-[#E4E9E6] rounded-[10px] bg-white min-h-[40px]"
            >
              <option value="almost_unlocked">Almost Unlocked</option>
              <option value="ending_soon">Ending Soon</option>
              <option value="most_participants">Most Participants</option>
              <option value="best_savings">Best Savings</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-[#5B6660] mb-1">
              <label htmlFor="explore-price">Max Price</label>
              <span className="text-[#064E3B]">PKR {maxPrice.toLocaleString()}</span>
            </div>
            <input
              id="explore-price"
              type="range"
              min={500}
              max={3000}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#087F5B] mt-2 cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Results */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
              setMaxPrice(3000);
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
