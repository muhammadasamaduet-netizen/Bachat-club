"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/domain/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDataProvider } from "@/lib/provider";

export default function SettingsPage() {
  const provider = getDataProvider();
  const { data: user } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => provider.getCurrentUser(),
  });

  return (
    <AppShell>
      <div className="max-w-2xl space-y-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold">Profile & Settings</h1>

        <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">{user?.displayName ?? "Guest"}</h2>
            <Badge variant="mint">{user?.role.toUpperCase() ?? "CUSTOMER"}</Badge>
          </div>
          <p className="text-sm text-[#5B6660]">
            Neighbourhood: <strong>{user?.neighbourhoodSlug ?? "hayatabad"}</strong>
          </p>
        </div>

        <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-6 space-y-3">
          <h2 className="font-bold text-lg">Portals</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/supplier">
              <Button variant="outline">Supplier Portal</Button>
            </Link>
            <Link href="/admin">
              <Button variant="outline">Admin Dashboard</Button>
            </Link>
          </div>
        </div>

        <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-6 space-y-3">
          <h2 className="font-bold text-lg">Privacy & Legal (Draft Templates)</h2>
          <p className="text-xs text-[#5B6660]">
            Data export and account deletion are available in production Supabase mode.
            Terms of Service and Privacy Policy are draft templates pending legal review.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
