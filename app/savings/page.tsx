"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { PiggyBank, CheckCircle2, ArrowRight } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { AppShell } from "@/components/domain/app-shell";
import { Button } from "@/components/ui/button";
import { getDataProvider } from "@/lib/provider";
import { formatPKR } from "@/lib/formatting";
import { calculateVerifiedSavings } from "@/lib/pricing";

export default function SavingsPage() {
  const provider = getDataProvider();
  const { data: orders = [] } = useQuery({
    queryKey: ["orders"],
    queryFn: () => provider.getOrders(),
  });

  const completedOrders = orders.filter(
    (o) => o.status === "COMPLETED" && o.paymentConfirmed
  );

  const totalSavings = completedOrders.reduce(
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

  const avgSaving =
    completedOrders.length > 0 ? totalSavings / completedOrders.length : 0;

  const chartData = completedOrders.map((o) => ({
    name: o.dealTitle.slice(0, 14),
    saving: calculateVerifiedSavings(
      o.retailPriceAtCreation,
      o.finalUnitPrice ?? o.unitPriceAtJoin,
      o.quantity,
      o.status,
      o.paymentConfirmed
    ),
  }));

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">My Savings</h1>
          <p className="text-xs sm:text-sm text-[#5B6660] mt-0.5">
            Verified savings from completed, payment-confirmed orders only.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="col-span-2 sm:col-span-1 bg-[#E8F5EF] border border-[#cde6da] rounded-[16px] p-4">
            <div className="text-[11px] font-bold text-[#064E3B] tracking-wide">
              TOTAL VERIFIED SAVINGS
            </div>
            <div className="text-2xl font-extrabold text-[#064E3B] mt-1">
              {formatPKR(totalSavings)}
            </div>
          </div>
          <div className="bg-white border border-[#E4E9E6] rounded-[16px] p-4 shadow-xs">
            <div className="text-[11px] font-bold text-[#5B6660] tracking-wide">
              COMPLETED ORDERS
            </div>
            <div className="text-xl sm:text-2xl font-extrabold mt-1">
              {completedOrders.length}
            </div>
          </div>
          <div className="bg-white border border-[#E4E9E6] rounded-[16px] p-4 shadow-xs">
            <div className="text-[11px] font-bold text-[#5B6660] tracking-wide">
              AVG PER ORDER
            </div>
            <div className="text-xl sm:text-2xl font-extrabold mt-1">
              {formatPKR(avgSaving)}
            </div>
          </div>
        </div>

        {completedOrders.length === 0 ? (
          <div className="bg-white border border-[#E4E9E6] rounded-[20px] p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#E8F5EF] text-[#087F5B] flex items-center justify-center mx-auto">
              <PiggyBank className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="space-y-1 max-w-sm mx-auto">
              <h2 className="text-lg font-bold">No verified savings yet</h2>
              <p className="text-sm text-[#5B6660]">
                Savings appear here once a group deal closes and your payment is confirmed.
              </p>
            </div>
            <Link href="/explore" className="inline-block">
              <Button>
                Explore Live Deals <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        ) : (
          <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-5 space-y-4 shadow-xs">
            <h2 className="font-bold text-base sm:text-lg">Savings Breakdown</h2>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="saving" fill="#087F5B" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 pt-3 border-t border-[#E4E9E6]">
              {completedOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#087F5B] shrink-0" aria-hidden="true" />
                    <span className="truncate">{o.dealTitle} (x{o.quantity})</span>
                  </span>
                  <strong className="text-[#064E3B] shrink-0">
                    {formatPKR(
                      calculateVerifiedSavings(
                        o.retailPriceAtCreation,
                        o.finalUnitPrice ?? o.unitPriceAtJoin,
                        o.quantity,
                        o.status,
                        o.paymentConfirmed
                      )
                    )}
                  </strong>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
