import Image from "next/image";
import Link from "next/link";
import { Clock, Users, Store, ArrowRight, Sparkles } from "lucide-react";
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
  const discountAmount = Math.max(0, deal.retailPrice - pricing.currentUnitPrice);

  const stateBadgeVariant =
    pricing.priceState === "FINAL"
      ? "mint"
      : pricing.priceState === "LOCKED"
      ? "accent"
      : "neutral";

  return (
    <article className="group bg-white border border-[#E4E9E6] rounded-[18px] overflow-hidden flex flex-col justify-between transition-all duration-200 hover:shadow-md hover:border-[#cde6da]">
      <div>
        <div className="relative h-44 sm:h-48 w-full bg-[#FAFAF7] overflow-hidden">
          <Image
            src={deal.imageUrl}
            alt={deal.title}
            fill
            sizes="(max-width: 768px) 100vw, 380px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
            {deal.isDemo && <Badge variant="accent">DEMO</Badge>}
            <Badge variant={stateBadgeVariant}>{pricing.priceState}</Badge>
          </div>
          <div className="absolute bottom-2.5 right-2.5 bg-white/95 backdrop-blur-sm text-[#064E3B] text-[11px] font-bold px-2 py-1 rounded-md border border-[#E4E9E6] flex items-center gap-1 shadow-xs">
            <Clock className="w-3 h-3 text-[#087F5B]" aria-hidden="true" />
            {formatTimeRemaining(deal.deadlineIso)}
          </div>
        </div>

        <div className="p-4 space-y-3">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#5B6660] mb-1">
              <Store className="w-3.5 h-3.5 text-[#087F5B] shrink-0" aria-hidden="true" />
              <span className="truncate">{deal.supplier.businessName}</span>
            </div>
            <h3 className="font-bold text-[15px] text-[#17211D] leading-snug line-clamp-2">
              {deal.title}
            </h3>
          </div>

          <div className="flex items-baseline justify-between gap-2 pt-0.5">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold tracking-tight text-[#064E3B]">
                {formatPKR(pricing.currentUnitPrice)}
              </span>
              <span className="text-xs text-[#77817B] line-through">
                {formatPKR(deal.retailPrice)}
              </span>
            </div>
            {discountAmount > 0 && (
              <span className="text-[11px] font-bold text-[#087F5B] bg-[#E8F5EF] px-2 py-0.5 rounded-md">
                Save {formatPKR(discountAmount)}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#5B6660]">
              <span className="flex items-center gap-1 font-medium">
                <Users className="w-3.5 h-3.5 text-[#087F5B]" aria-hidden="true" />
                {deal.participantCount} joined • {deal.totalCommittedUnits}/{deal.maxQty} units
              </span>
              <span className="font-semibold text-[#064E3B]">{progressPct}%</span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={deal.totalCommittedUnits}
              aria-valuemin={0}
              aria-valuemax={deal.maxQty}
              aria-label={`Group progress for ${deal.title}`}
              className="h-2 w-full bg-[#E8F5EF] rounded-full overflow-hidden"
            >
              <div
                className="h-full bg-[#087F5B] rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {pricing.nextTier ? (
              <div className="bg-[#E8F5EF]/75 border border-[#cde6da] rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#064E3B]">
                <Sparkles className="w-3.5 h-3.5 text-[#087F5B] shrink-0" aria-hidden="true" />
                <span>
                  {pricing.unitsToNextTier} more{" "}
                  {pricing.unitsToNextTier === 1 ? "unit" : "units"} to unlock{" "}
                  <strong>{formatPKR(pricing.nextTier.unitPrice)}</strong>
                </span>
              </div>
            ) : (
              <div className="bg-[#E8F5EF] border border-[#cde6da] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#064E3B]">
                Lowest wholesale tier unlocked!
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 pb-4">
        <Link href={`/deals/${deal.slug}`} className="block">
          <Button
            className="w-full"
            variant={deal.status === "OPEN" ? "primary" : "outline"}
          >
            {deal.status === "OPEN" ? "Join Deal" : `View (${deal.status})`}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>
    </article>
  );
}
