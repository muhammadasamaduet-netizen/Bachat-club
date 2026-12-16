"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Clock, Package, CreditCard } from "lucide-react";
import { AppShell } from "@/components/domain/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDataProvider } from "@/lib/provider";
import { formatKarachiDate, formatPKR } from "@/lib/formatting";

const TIMELINE_STEPS = [
  "GROUP_FORMING",
  "TARGET_REACHED",
  "PAYMENT_PENDING",
  "PAYMENT_CONFIRMED",
  "PREPARING",
  "COMPLETED",
];

export default function OrdersPage() {
  const provider = getDataProvider();
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: () => provider.getOrders(),
  });

  const filtered = orders.filter((o) => {
    if (filter === "completed") return o.status === "COMPLETED";
    if (filter === "active") return o.status !== "COMPLETED" && o.status !== "CANCELLED";
    return true;
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">My Orders</h1>
            <p className="text-sm text-[#5B6660] mt-1">
              Track your group-buy commitments, final prices, and fulfilment status.
            </p>
          </div>
          <div className="flex gap-2">
            {(["all", "active", "completed"] as const).map((f) => (
              <Button
                key={f}
                size="sm"
                variant={filter === f ? "primary" : "outline"}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-40 bg-white rounded-[18px] animate-pulse border border-[#E4E9E6]" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-8 text-center space-y-3">
            <Package className="w-8 h-8 text-[#5B6660] mx-auto" aria-hidden="true" />
            <p className="text-sm text-[#5B6660]">No orders in this view yet.</p>
            <Link href="/explore">
              <Button>Explore Live Deals</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((order) => {
              const currentIdx = TIMELINE_STEPS.indexOf(order.status);
              return (
                <article
                  key={order.id}
                  className="bg-white border border-[#E4E9E6] rounded-[18px] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        {order.isDemo && <Badge variant="accent">DEMO</Badge>}
                        <Badge variant={order.status === "COMPLETED" ? "mint" : "neutral"}>
                          {order.status.replace(/_/g, " ")}
                        </Badge>
                      </div>
                      <h2 className="font-bold text-lg mt-2">{order.dealTitle}</h2>
                      <p className="text-xs text-[#5B6660]">
                        Qty: {order.quantity} • {order.fulfilmentType.toUpperCase()} •{" "}
                        {formatKarachiDate(order.createdAtIso)}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-[#5B6660]">
                        {order.finalUnitPrice ? "Final Price" : "Provisional Price"}
                      </div>
                      <div className="text-xl font-extrabold text-[#064E3B]">
                        {formatPKR((order.finalUnitPrice ?? order.unitPriceAtJoin) * order.quantity)}
                      </div>
                      {order.isDemoPayment && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B6660]">
                          <CreditCard className="w-3 h-3" aria-hidden="true" />
                          DEMO PAYMENT
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Visual Timeline */}
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2 border-t border-[#E4E9E6]">
                    {TIMELINE_STEPS.map((step, idx) => {
                      const done = currentIdx >= idx;
                      return (
                        <div key={step} className="flex items-center gap-1.5 text-[11px]">
                          {done ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#087F5B] shrink-0" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-[#77817B] shrink-0" />
                          )}
                          <span className={done ? "font-semibold text-[#17211D]" : "text-[#5B6660]"}>
                            {step.replace(/_/g, " ")}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
