"use client";

import { useQuery } from "@tanstack/react-query";
import { Store, PackageCheck } from "lucide-react";
import { AppShell } from "@/components/domain/app-shell";
import { Badge } from "@/components/ui/badge";
import { getDataProvider } from "@/lib/provider";
import { formatPKR } from "@/lib/formatting";
import { resolveTierPrice } from "@/lib/pricing";

export default function SupplierPortalPage() {
  const provider = getDataProvider();
  const { data: deals = [] } = useQuery({
    queryKey: ["deals"],
    queryFn: () => provider.getDeals(),
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
              <Store className="w-6 h-6 text-[#087F5B]" aria-hidden="true" />
              Supplier Portal
            </h1>
            <p className="text-sm text-[#5B6660] mt-1">
              Manage wholesale deals, tier pricing, and order fulfilment.
            </p>
          </div>
          <Badge variant="accent">DEMO PORTAL</Badge>
        </div>

        <div className="bg-white border border-[#E4E9E6] rounded-[18px] overflow-hidden">
          <div className="p-4 border-b border-[#E4E9E6] font-bold text-sm flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-[#087F5B]" aria-hidden="true" />
            Active & Recent Deals ({deals.length})
          </div>
          <div className="divide-y divide-[#E4E9E6]">
            {deals.map((d) => {
              const p = resolveTierPrice(d.tiers, d.totalCommittedUnits, d.retailPrice, d.status);
              return (
                <div key={d.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <div>
                    <div className="font-bold">{d.title}</div>
                    <div className="text-xs text-[#5B6660]">
                      {d.totalCommittedUnits}/{d.maxQty} units • {d.participantCount} participants
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-[#064E3B]">{formatPKR(p.currentUnitPrice)}</span>
                    <Badge variant={d.status === "OPEN" ? "mint" : "neutral"}>{d.status}</Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
