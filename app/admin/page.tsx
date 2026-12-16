"use client";

import { useQuery } from "@tanstack/react-query";
import { Shield } from "lucide-react";
import { AppShell } from "@/components/domain/app-shell";
import { Badge } from "@/components/ui/badge";
import { getDataProvider } from "@/lib/provider";

export default function AdminDashboardPage() {
  const provider = getDataProvider();
  const { data: deals = [] } = useQuery({
    queryKey: ["deals"],
    queryFn: () => provider.getDeals(),
  });

  const openDeals = deals.filter((d) => d.status === "OPEN").length;
  const completedDeals = deals.filter((d) => d.status === "COMPLETED").length;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
              <Shield className="w-6 h-6 text-[#087F5B]" aria-hidden="true" />
              Admin Dashboard
            </h1>
            <p className="text-sm text-[#5B6660] mt-1">
              Supplier approvals, proposal moderation, and audit logs.
            </p>
          </div>
          <Badge variant="accent">DEMO ADMIN</Badge>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-5">
            <div className="text-xs font-semibold text-[#5B6660]">OPEN DEALS</div>
            <div className="text-2xl font-extrabold mt-1">{openDeals}</div>
          </div>
          <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-5">
            <div className="text-xs font-semibold text-[#5B6660]">COMPLETED DEALS</div>
            <div className="text-2xl font-extrabold mt-1">{completedDeals}</div>
          </div>
          <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-5">
            <div className="text-xs font-semibold text-[#5B6660]">AUDIT LOGGING</div>
            <div className="text-sm font-bold text-[#064E3B] mt-2">
              All admin actions write to admin_logs
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
