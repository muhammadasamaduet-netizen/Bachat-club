"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { X, FlaskConical } from "lucide-react";
import { getDataProvider } from "@/lib/provider";
import type { UserRole } from "@/lib/types";

export function DemoBanner() {
  const [dismissed, setDismissed] = useState(false);
  const provider = getDataProvider();
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => provider.getCurrentUser(),
  });

  if (provider.mode !== "demo" || dismissed) return null;

  const handleSwitch = async (role: UserRole) => {
    if (!provider.switchDemoPersona) return;
    await provider.switchDemoPersona(role);
    queryClient.invalidateQueries();
  };

  return (
    <div
      role="region"
      aria-label="Demo mode notice"
      className="bg-[#064E3B] text-white text-xs px-3 sm:px-4 py-1.5 border-b border-[#087F5B]"
    >
      <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <FlaskConical className="w-3.5 h-3.5 text-[#F5C451] shrink-0" aria-hidden="true" />
          <span className="truncate">
            <strong>DEMO MODE:</strong> Sample data stored in this browser.
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <label htmlFor="demo-persona" className="sr-only">
            Switch demo persona
          </label>
          <select
            id="demo-persona"
            value={user?.role ?? "customer"}
            onChange={(e) => handleSwitch(e.target.value as UserRole)}
            className="bg-[#087F5B] text-white text-[11px] font-semibold rounded-md px-2 py-1 border border-white/20 cursor-pointer min-h-[28px]"
          >
            <option value="customer">Customer</option>
            <option value="supplier">Supplier</option>
            <option value="admin">Admin</option>
          </select>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss demo banner"
            className="p-1 rounded hover:bg-white/10 min-w-[28px] min-h-[28px] flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
