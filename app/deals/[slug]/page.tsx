"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Clock,
  Store,
  Users,
  ShieldCheck,
  MessageSquare,
  CheckCircle2,
} from "lucide-react";
import { AppShell } from "@/components/domain/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDataProvider } from "@/lib/provider";
import { formatKarachiDate, formatPKR, formatTimeRemaining } from "@/lib/formatting";
import { calculateWorstCaseTotal, resolveTierPrice } from "@/lib/pricing";

export default function DealDetailsPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const provider = getDataProvider();
  const queryClient = useQueryClient();

  const [joinOpen, setJoinOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [fulfilmentType, setFulfilmentType] = useState<"pickup" | "delivery">("pickup");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [joinSuccess, setJoinSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [commentBody, setCommentBody] = useState("");

  const { data: deal, isLoading } = useQuery({
    queryKey: ["deal", params.slug],
    queryFn: () => provider.getDealById(params.slug),
  });

  const { data: comments = [] } = useQuery({
    queryKey: ["comments", deal?.id],
    enabled: Boolean(deal?.id),
    queryFn: () => provider.getDealComments(deal!.id),
  });

  useEffect(() => {
    const unsub = provider.subscribeToUpdates(() => {
      queryClient.invalidateQueries({ queryKey: ["deal", params.slug] });
      queryClient.invalidateQueries({ queryKey: ["comments", deal?.id] });
    });
    return unsub;
  }, [provider, queryClient, params.slug, deal?.id]);

  if (isLoading) {
    return (
      <AppShell>
        <div className="h-96 bg-white border border-[#E4E9E6] rounded-[18px] animate-pulse" />
      </AppShell>
    );
  }

  if (!deal) {
    return (
      <AppShell>
        <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-8 text-center space-y-4">
          <h1 className="text-xl font-bold">Deal not found</h1>
          <Link href="/explore">
            <Button>Back to Explore</Button>
          </Link>
        </div>
      </AppShell>
    );
  }

  const pricing = resolveTierPrice(
    deal.tiers,
    deal.totalCommittedUnits,
    deal.retailPrice,
    deal.status
  );
  const remainingCapacity = Math.max(0, deal.maxQty - deal.totalCommittedUnits);
  const maxAllowed = Math.min(deal.perUserMax, remainingCapacity);
  const worstCaseTotal = calculateWorstCaseTotal(pricing.currentUnitPrice, quantity);

  const handleConfirmJoin = async () => {
    setJoinError(null);
    setSubmitting(true);
    try {
      await provider.joinDeal({
        dealId: deal.id,
        quantity,
        fulfilmentType,
      });
      setJoinSuccess(true);
      queryClient.invalidateQueries();
      setTimeout(() => {
        setJoinOpen(false);
        setJoinSuccess(false);
        router.push("/orders");
      }, 900);
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : "Could not join deal.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim()) return;
    await provider.addDealComment(deal.id, commentBody);
    setCommentBody("");
    queryClient.invalidateQueries({ queryKey: ["comments", deal.id] });
  };

  return (
    <AppShell>
      <div className="space-y-8">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B6660] hover:text-[#17211D]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Explore
        </Link>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Left: Image & Details */}
          <div className="lg:col-span-7 space-y-6">
            <div className="relative h-72 sm:h-96 w-full bg-[#E8F5EF] rounded-[20px] overflow-hidden border border-[#E4E9E6]">
              <Image
                src={deal.imageUrl}
                alt={deal.title}
                fill
                sizes="(max-width: 1024px) 100vw, 680px"
                className="object-cover"
                priority
              />
              <div className="absolute top-4 left-4 flex gap-2">
                {deal.isDemo && <Badge variant="accent">DEMO</Badge>}
                <Badge variant="mint">{pricing.priceState}</Badge>
              </div>
            </div>

            <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#5B6660]">
                <Store className="w-4 h-4 text-[#087F5B]" aria-hidden="true" />
                <span>{deal.supplier.businessName}</span>
                <span>•</span>
                <span>{deal.neighbourhoodSlug}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold">{deal.title}</h1>
              <p className="text-sm text-[#5B6660] leading-relaxed">{deal.description}</p>
              <div className="pt-2 border-t border-[#E4E9E6] text-xs text-[#5B6660] space-y-1">
                <p>
                  <strong>Cancellation terms:</strong> {deal.cancellationTerms}
                </p>
                <p>
                  <strong>Deadline:</strong> {formatKarachiDate(deal.deadlineIso)} (
                  {formatTimeRemaining(deal.deadlineIso)})
                </p>
              </div>
            </div>

            {/* Discussion */}
            <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-6 space-y-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#087F5B]" aria-hidden="true" />
                Neighbourhood Discussion
              </h2>
              <form onSubmit={handleAddComment} className="flex gap-2">
                <label htmlFor="comment-input" className="sr-only">
                  Add a comment
                </label>
                <input
                  id="comment-input"
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder="Ask a question or coordinate pickup..."
                  className="flex-1 px-3 py-2 text-sm border border-[#E4E9E6] rounded-[10px] min-h-[44px]"
                />
                <Button type="submit" size="md">
                  Post
                </Button>
              </form>
              <div className="space-y-3">
                {comments.length === 0 ? (
                  <p className="text-xs text-[#5B6660]">No comments yet.</p>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="bg-[#FAFAF7] rounded-xl p-3 text-sm">
                      <div className="font-bold text-xs text-[#064E3B]">
                        {c.authorDisplayName}
                      </div>
                      <p className="text-[#17211D] mt-1">{c.body}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right: Tier Ladder & Join */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-[#E4E9E6] rounded-[20px] p-6 space-y-5 sticky top-24">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-xs font-semibold text-[#5B6660] block">
                    Current Unit Price ({pricing.priceState})
                  </span>
                  <span className="text-3xl font-extrabold text-[#064E3B]">
                    {formatPKR(pricing.currentUnitPrice)}
                  </span>
                  <span className="ml-2 text-sm text-[#5B6660] line-through">
                    {formatPKR(deal.retailPrice)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#5B6660]">
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" aria-hidden="true" />
                  {deal.totalCommittedUnits} / {deal.maxQty} units committed
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  {formatTimeRemaining(deal.deadlineIso)}
                </span>
              </div>

              {/* Tier Ladder */}
              <div className="space-y-2">
                <h2 className="text-sm font-bold">Wholesale Tier Ladder</h2>
                <div className="space-y-2">
                  {deal.tiers.map((tier, idx) => {
                    const isCurrent =
                      tier.minQty === pricing.currentTier.minQty &&
                      tier.unitPrice === pricing.currentTier.unitPrice;
                    const unlocked = deal.totalCommittedUnits >= tier.minQty;
                    return (
                      <div
                        key={idx}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-sm ${
                          isCurrent
                            ? "bg-[#E8F5EF] border-[#087F5B] font-bold text-[#064E3B]"
                            : unlocked
                            ? "bg-[#FAFAF7] border-[#E4E9E6] text-[#17211D]"
                            : "bg-white border-[#E4E9E6] text-[#5B6660]"
                        }`}
                      >
                        <span>
                          {tier.minQty}
                          {tier.maxQty ? `–${tier.maxQty}` : "+"} units
                        </span>
                        <span>{formatPKR(tier.unitPrice)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#FAFAF7] border border-[#E4E9E6] rounded-xl p-3 text-xs text-[#5B6660] flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#087F5B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Never-worse guarantee:</strong> Joining creates a commitment, not an
                  immediate charge. Your price can only stay the same or drop.
                </span>
              </div>

              <Button
                size="lg"
                className="w-full"
                disabled={deal.status !== "OPEN" || remainingCapacity === 0}
                onClick={() => setJoinOpen(true)}
              >
                {deal.status === "OPEN" ? "Join Deal" : `Deal ${deal.status}`}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Join Modal */}
      {joinOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="join-modal-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-[20px] max-w-md w-full p-6 space-y-4 shadow-xl">
            {joinSuccess ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-[#087F5B] mx-auto" />
                <h2 className="text-xl font-bold">Commitment Confirmed!</h2>
                <p className="text-sm text-[#5B6660]">
                  Redirecting to My Orders...
                </p>
              </div>
            ) : (
              <>
                <h2 id="join-modal-title" className="text-xl font-bold">
                  Confirm Participation
                </h2>
                <p className="text-sm text-[#5B6660]">{deal.title}</p>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label htmlFor="qty-input" className="text-sm font-semibold">
                      Quantity (max {maxAllowed})
                    </label>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setQuantity((q) => Math.max(deal.perUserMin, q - 1))}
                      >
                        -
                      </Button>
                      <span id="qty-input" className="w-8 text-center font-bold">
                        {quantity}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setQuantity((q) => Math.min(maxAllowed, q + 1))}
                      >
                        +
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <label htmlFor="fulfilment-select" className="text-sm font-semibold">
                      Fulfilment
                    </label>
                    <select
                      id="fulfilment-select"
                      value={fulfilmentType}
                      onChange={(e) =>
                        setFulfilmentType(e.target.value as "pickup" | "delivery")
                      }
                      className="border border-[#E4E9E6] rounded-lg px-3 py-1.5 text-sm"
                    >
                      {deal.deliveryOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt === "pickup" ? "Local Pickup" : "Neighbourhood Delivery"}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="bg-[#E8F5EF] rounded-xl p-3 space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Unit price ({pricing.priceState})</span>
                      <strong>{formatPKR(pricing.currentUnitPrice)}</strong>
                    </div>
                    <div className="flex justify-between text-[#064E3B]">
                      <span>Worst-case payable</span>
                      <strong>{formatPKR(worstCaseTotal)}</strong>
                    </div>
                    {pricing.nextTier && (
                      <p className="text-xs text-[#064E3B] pt-1">
                        {pricing.unitsToNextTier} more units needed to unlock{" "}
                        {formatPKR(pricing.nextTier.unitPrice)}.
                      </p>
                    )}
                  </div>

                  <p className="text-xs text-[#5B6660]">{deal.cancellationTerms}</p>

                  <label className="flex items-start gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-0.5 accent-[#087F5B]"
                    />
                    <span>
                      I understand this is a group-buy commitment and final payment happens
                      after the deal closes successfully.
                    </span>
                  </label>

                  {joinError && (
                    <p role="alert" className="text-xs font-semibold text-[#B91C1C]">
                      {joinError}
                    </p>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => setJoinOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    className="flex-1"
                    disabled={!termsAccepted || submitting}
                    onClick={handleConfirmJoin}
                  >
                    {submitting ? "Confirming..." : "Confirm Participation"}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
