import Image from "next/image";
import Link from "next/link";
import { Clock, Users, Store, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPKR, formatTimeRemaining } from "@/lib/formatting";
import { resolveTierPrice } from "@/lib/pricing";
import type { Deal } from "@/lib/types";

export function DealCard({ deal }: { deal: Deal }) {
  const pricing = resolveTierPrice(
    deal.tiers,
    deal.totalCommittedUnits,
    deal.retailPrice,
    deal.status
  );

  const progressPct = Math.min(
    100,
    Math.round((deal.totalCommittedUnits / deal.maxQty) * 100)
  );

  const stateBadgeVariant =
    pricing.priceState === "FINAL"
      ? "mint"
      : pricing.priceState === "LOCKED"
      ? "accent"
      : "neutral";

  return (
    <article className="bg-white border border-[#E4E9E6] rounded-[18px] overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-sm">
      <div>
        <div className="relative h-44 w-full bg-[#E8F5EF]">
          <Image
            src={deal.imageUrl}
            alt={deal.title}
            fill
            sizes="(max-width: 768px) 100vw, 380px"
            className="object-cover"
          />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {deal.isDemo && <Badge variant="accent">DEMO</Badge>}
            <Badge variant={stateBadgeVariant}>{pricing.priceState}</Badge>
          </div>
        </div>

        <div className="p-4 space-y-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-[#5B6660] mb-1">
              <Store className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="truncate">{deal.supplier.businessName}</span>
            </div>
            <h3 className="font-bold text-base text-[#17211D] leading-snug line-clamp-2">
              {deal.title}
            </h3>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <div>
              <span className="text-xl font-extrabold text-[#064E3B]">
                {formatPKR(pricing.currentUnitPrice)}
              </span>
              <span className="ml-2 text-xs text-[#5B6660] line-through">
                {formatPKR(deal.retailPrice)}
              </span>
            </div>
            <span className="text-xs font-semibold text-[#087F5B] bg-[#E8F5EF] px-2 py-0.5 rounded-md">
              Save {formatPKR(deal.retailPrice - pricing.currentUnitPrice)}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#5B6660]">
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                {deal.totalCommittedUnits} / {deal.maxQty} units
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                {formatTimeRemaining(deal.deadlineIso)}
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={deal.totalCommittedUnits}
              aria-valuemin={0}
              aria-valuemax={deal.maxQty}
              aria-label={`Group progress for ${deal.title}`}
              className="h-2.5 w-full bg-[#E8F5EF] rounded-full overflow-hidden"
            >
              <div
                className="h-full bg-[#087F5B] rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {pricing.nextTier ? (
              <p className="text-xs font-medium text-[#064E3B]">
                {pricing.unitsToNextTier} more{" "}
                {pricing.unitsToNextTier === 1 ? "unit" : "units"} to unlock{" "}
                <strong>{formatPKR(pricing.nextTier.unitPrice)}</strong>
              </p>
            ) : (
              <p className="text-xs font-medium text-[#064E3B]">
                Lowest tier unlocked!
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 pb-4">
        <Link href={`/deals/${deal.slug}`} className="block">
          <Button className="w-full" variant={deal.status === "OPEN" ? "primary" : "outline"}>
            {deal.status === "OPEN" ? "Join Deal" : `View (${deal.status})`}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>
    </article>
  );
}
