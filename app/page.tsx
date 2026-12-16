"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Users, TrendingDown, MapPin, CheckCircle2 } from "lucide-react";
import { DemoBanner } from "@/components/domain/demo-banner";
import { DealCard } from "@/components/domain/deal-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DEMO_DEALS, DEMO_NEIGHBOURHOODS } from "@/lib/demo-seed";
import { formatPKR } from "@/lib/formatting";
import { resolveTierPrice } from "@/lib/pricing";

export default function LandingPage() {
  const sampleDeal = DEMO_DEALS[0];
  const [groupSize, setGroupSize] = useState(20);
  const calcPricing = resolveTierPrice(
    sampleDeal.tiers,
    groupSize,
    sampleDeal.retailPrice,
    "OPEN"
  );
  const perUnitSaving = sampleDeal.retailPrice - calcPricing.currentUnitPrice;
  const totalGroupSaving = perUnitSaving * groupSize;

  return (
    <div className="min-h-screen bg-[#FAFAF7] text-[#17211D]">
      <DemoBanner />

      <header className="bg-white/95 backdrop-blur border-b border-[#E4E9E6] sticky top-0 z-30">
        <div className="max-w-[1200px] mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-[#064E3B]">
            <span className="w-8 h-8 rounded-[10px] bg-[#087F5B] text-white flex items-center justify-center font-extrabold">
              B
            </span>
            <span>BACHAT CLUB</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">Dashboard</Button>
            </Link>
            <Link href="/explore">
              <Button size="sm">Explore Deals</Button>
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="max-w-[1200px] mx-auto px-4 py-12 md:py-20 grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <Badge variant="mint">Launching in Peshawar, Pakistan</Badge>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#17211D] leading-tight">
              Your Neighbourhood Has Buying Power.
            </h1>
            <p className="text-base sm:text-lg text-[#5B6660] max-w-xl">
              Join your community, buy everyday essentials together and unlock better prices.
              Every participant pays the final tier price reached when the deal closes.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/explore">
                <Button size="lg">
                  Explore Live Deals
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button variant="outline" size="lg">
                  How It Works
                </Button>
              </a>
            </div>
          </div>

          <div className="bg-white border border-[#E4E9E6] rounded-[20px] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <Badge variant="accent">Sample deal (DEMO)</Badge>
              <span className="text-xs font-semibold text-[#5B6660]">Hayatabad, Peshawar</span>
            </div>
            <DealCard deal={sampleDeal} />
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="bg-white border-y border-[#E4E9E6] py-14">
          <div className="max-w-[1200px] mx-auto px-4 space-y-8">
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-bold">How It Works</h2>
              <p className="text-[#5B6660] mt-2">
                Three simple steps to turn everyday household shopping into wholesale savings.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  step: "1",
                  title: "Commit Together",
                  desc: "Pick an open neighbourhood deal and commit your quantity. Joining creates a commitment, not an immediate charge.",
                },
                {
                  step: "2",
                  title: "Unlock Lower Tiers",
                  desc: "As neighbours join, total units cross wholesale thresholds and the unit price drops for everyone.",
                },
                {
                  step: "3",
                  title: "Pay Final Price & Collect",
                  desc: "When the deal closes above minimum quantity, everyone pays the final unlocked tier price.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="bg-[#FAFAF7] border border-[#E4E9E6] rounded-[18px] p-6 space-y-2"
                >
                  <span className="inline-flex w-8 h-8 rounded-lg bg-[#087F5B] text-white font-bold items-center justify-center text-sm">
                    {item.step}
                  </span>
                  <h3 className="font-bold text-lg">{item.title}</h3>
                  <p className="text-sm text-[#5B6660]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Savings Calculator */}
        <section className="max-w-[1200px] mx-auto px-4 py-14">
          <div className="bg-white border border-[#E4E9E6] rounded-[20px] p-6 sm:p-8 grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <Badge variant="neutral">Illustrative Calculator (DEMO)</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold">How Much Can You Save?</h2>
              <p className="text-sm text-[#5B6660]">
                Based on our sample Cooking Oil 5L tier table (Retail {formatPKR(sampleDeal.retailPrice)}).
                Slide to see how group size unlocks deeper wholesale discounts.
              </p>
              <div className="space-y-2 pt-2">
                <div className="flex justify-between text-sm font-semibold">
                  <label htmlFor="group-size-slider">Neighbourhood Group Size</label>
                  <span className="text-[#087F5B]">{groupSize} units</span>
                </div>
                <input
                  id="group-size-slider"
                  type="range"
                  min={1}
                  max={40}
                  value={groupSize}
                  onChange={(e) => setGroupSize(Number(e.target.value))}
                  className="w-full accent-[#087F5B] cursor-pointer"
                />
              </div>
            </div>

            <div className="bg-[#E8F5EF] rounded-[16px] p-6 space-y-4 border border-[#cde6da]">
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-semibold text-[#064E3B]">Unlocked Unit Price</span>
                <span className="text-2xl font-extrabold text-[#064E3B]">
                  {formatPKR(calcPricing.currentUnitPrice)}
                </span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-semibold text-[#064E3B]">Saving Per Unit</span>
                <span className="text-lg font-bold text-[#087F5B]">
                  {formatPKR(perUnitSaving)}
                </span>
              </div>
              <div className="border-t border-[#cde6da] pt-3 flex justify-between items-baseline">
                <span className="text-sm font-semibold text-[#064E3B]">Total Community Saving</span>
                <span className="text-xl font-extrabold text-[#064E3B]">
                  {formatPKR(totalGroupSaving)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Popular Neighbourhoods */}
        <section className="max-w-[1200px] mx-auto px-4 pb-14 space-y-6">
          <h2 className="text-2xl font-bold">Popular Neighbourhoods in Peshawar</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {DEMO_NEIGHBOURHOODS.map((n) => (
              <Link
                key={n.slug}
                href={`/explore?neighbourhood=${n.slug}`}
                className="bg-white border border-[#E4E9E6] rounded-[16px] p-4 hover:border-[#087F5B] transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-sm flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#087F5B]" aria-hidden="true" />
                    {n.name}
                  </div>
                  <div className="text-xs text-[#5B6660] mt-1">
                    {n.activeDealsCount} sample deals
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#5B6660]" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        {/* Trust & Transparency */}
        <section className="bg-white border-t border-[#E4E9E6] py-14">
          <div className="max-w-[1200px] mx-auto px-4 grid sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <ShieldCheck className="w-6 h-6 text-[#087F5B]" aria-hidden="true" />
              <h3 className="font-bold">Never-Worse Guarantee</h3>
              <p className="text-sm text-[#5B6660]">
                Once you join an open deal, the price can only stay the same or drop. It can never rise.
              </p>
            </div>
            <div className="space-y-2">
              <TrendingDown className="w-6 h-6 text-[#087F5B]" aria-hidden="true" />
              <h3 className="font-bold">Clear Price-State Labels</h3>
              <p className="text-sm text-[#5B6660]">
                Every price is clearly marked PROVISIONAL, LOCKED, or FINAL before you confirm.
              </p>
            </div>
            <div className="space-y-2">
              <CheckCircle2 className="w-6 h-6 text-[#087F5B]" aria-hidden="true" />
              <h3 className="font-bold">Verified Savings Only</h3>
              <p className="text-sm text-[#5B6660]">
                Savings counters only include completed, payment-confirmed orders—never estimates.
              </p>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-[#064E3B] text-white py-14 text-center px-4">
          <div className="max-w-xl mx-auto space-y-4">
            <Users className="w-8 h-8 text-[#F5C451] mx-auto" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-extrabold">Start Saving Together.</h2>
            <p className="text-sm text-white/85">
              Browse live neighbourhood group deals in Peshawar and see how much your household can save.
            </p>
            <Link href="/explore" className="inline-block pt-2">
              <Button size="lg" className="bg-[#F5C451] text-[#17211D] hover:bg-[#eab538]">
                Explore Live Deals
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
