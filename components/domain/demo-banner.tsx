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
      className="bg-[#064E3B] text-white text-xs sm:text-sm px-4 py-2 border-b border-[#087F5B]"
    >
      <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FlaskConical className="w-4 h-4 text-[#F5C451] shrink-0" aria-hidden="true" />
          <span>
            <strong>DEMO MODE:</strong> data is sample data and stored only in this browser.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="demo-persona" className="sr-only">
            Switch demo persona
          </label>
          <select
            id="demo-persona"
            value={user?.role ?? "customer"}
            onChange={(e) => handleSwitch(e.target.value as UserRole)}
            className="bg-[#087F5B] text-white text-xs font-semibold rounded-md px-2 py-1 border border-white/20 cursor-pointer"
          >
            <option value="customer">Persona: Customer</option>
            <option value="supplier">Persona: Supplier</option>
            <option value="admin">Persona: Admin</option>
          </select>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss demo banner"
            className="p-1 rounded hover:bg-white/10 min-w-[32px] min-h-[32px] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
