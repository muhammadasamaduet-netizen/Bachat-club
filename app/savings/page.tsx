"use client";

import { useQuery } from "@tanstack/react-query";
import { PiggyBank, CheckCircle2 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { AppShell } from "@/components/domain/app-shell";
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
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">My Savings</h1>
          <p className="text-sm text-[#5B6660] mt-1">
            Verified savings from completed, payment-confirmed orders only.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-5">
            <div className="text-xs font-semibold text-[#5B6660]">TOTAL VERIFIED SAVINGS</div>
            <div className="text-2xl font-extrabold text-[#064E3B] mt-1">
              {formatPKR(totalSavings)}
            </div>
          </div>
          <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-5">
            <div className="text-xs font-semibold text-[#5B6660]">COMPLETED PURCHASES</div>
            <div className="text-2xl font-extrabold mt-1">{completedOrders.length}</div>
          </div>
          <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-5">
            <div className="text-xs font-semibold text-[#5B6660]">AVERAGE PER ORDER</div>
            <div className="text-2xl font-extrabold mt-1">{formatPKR(avgSaving)}</div>
          </div>
        </div>

        {completedOrders.length === 0 ? (
          <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-8 text-center space-y-2">
            <PiggyBank className="w-8 h-8 text-[#5B6660] mx-auto" aria-hidden="true" />
            <p className="text-sm text-[#5B6660]">
              No completed orders yet. Savings appear here once a deal closes and payment is confirmed.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-6 space-y-4">
            <h2 className="font-bold text-lg">Savings Breakdown</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="saving" fill="#087F5B" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 pt-2 border-t border-[#E4E9E6]">
              {completedOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#087F5B]" aria-hidden="true" />
                    {o.dealTitle} (x{o.quantity})
                  </span>
                  <strong className="text-[#064E3B]">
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
