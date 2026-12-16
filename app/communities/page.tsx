"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Share2, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/domain/app-shell";
import { Button } from "@/components/ui/button";
import { getDataProvider } from "@/lib/provider";
import { formatPKR } from "@/lib/formatting";

export default function CommunitiesPage() {
  const provider = getDataProvider();
  const { data: neighbourhoods = [] } = useQuery({
    queryKey: ["neighbourhoods"],
    queryFn: () => provider.getNeighbourhoods(),
  });

  const handleShare = (name: string) => {
    const text = encodeURIComponent(
      `Join our ${name} group-buying community on BACHAT CLUB and save together!`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Peshawar Neighbourhood Communities
          </h1>
          <p className="text-sm text-[#5B6660] mt-1">
            Browse local deals and invite neighbours to unlock lower wholesale tiers faster.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {neighbourhoods.map((n) => (
            <div
              key={n.slug}
              className="bg-white border border-[#E4E9E6] rounded-[18px] p-5 space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-bold text-lg flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#087F5B]" aria-hidden="true" />
                    {n.name}
                  </h2>
                  <p className="text-xs text-[#5B6660]">{n.city}</p>
                </div>
                <span className="text-xs font-semibold bg-[#E8F5EF] text-[#064E3B] px-2.5 py-1 rounded-md">
                  {n.activeDealsCount} deals
                </span>
              </div>

              <div className="text-sm">
                <span className="text-[#5B6660]">Community savings (DEMO): </span>
                <strong className="text-[#064E3B]">
                  {formatPKR(n.verifiedSavingsTotal)}
                </strong>
              </div>

              <div className="flex gap-2">
                <Link href={`/explore?neighbourhood=${n.slug}`} className="flex-1">
                  <Button variant="primary" size="sm" className="w-full">
                    View Deals <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleShare(n.name)}
                  aria-label={`Share ${n.name} on WhatsApp`}
                >
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
