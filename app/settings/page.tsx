"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Bell, MapPin, ShieldCheck, HelpCircle, Users } from "lucide-react";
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

  const isSupplier = user?.role === "supplier";
  const isAdmin = user?.role === "admin";

  return (
    <AppShell>
      <div className="max-w-2xl space-y-5">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
          Profile & Settings
        </h1>

        <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-lg">{user?.displayName ?? "Guest"}</h2>
              <p className="text-xs text-[#5B6660] flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#087F5B]" aria-hidden="true" />
                Neighbourhood: <strong className="capitalize">{user?.neighbourhoodSlug ?? "hayatabad"}</strong>
              </p>
            </div>
            <Badge variant="mint">{user?.role.toUpperCase() ?? "CUSTOMER"}</Badge>
          </div>
        </div>

        <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-5 space-y-3 shadow-xs">
          <h2 className="font-bold text-base">Quick Links</h2>
          <div className="grid grid-cols-2 gap-2.5">
            <Link href="/notifications">
              <Button variant="outline" className="w-full justify-start">
                <Bell className="w-4 h-4 text-[#087F5B]" aria-hidden="true" />
                Notifications
              </Button>
            </Link>
            <Link href="/communities">
              <Button variant="outline" className="w-full justify-start">
                <Users className="w-4 h-4 text-[#087F5B]" aria-hidden="true" />
                Communities
              </Button>
            </Link>
          </div>
        </div>

        {(isSupplier || isAdmin) && (
          <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-5 space-y-3 shadow-xs">
            <h2 className="font-bold text-base flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#087F5B]" aria-hidden="true" />
              Authorized Portals
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {isSupplier && (
                <Link href="/supplier">
                  <Button variant="secondary">Supplier Portal</Button>
                </Link>
              )}
              {isAdmin && (
                <Link href="/admin">
                  <Button variant="secondary">Admin Dashboard</Button>
                </Link>
              )}
            </div>
          </div>
        )}

        <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-5 space-y-2 shadow-xs">
          <h2 className="font-bold text-base flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#087F5B]" aria-hidden="true" />
            Privacy & Support (Draft Templates)
          </h2>
          <p className="text-xs text-[#5B6660] leading-relaxed">
            Data export and account deletion are available in production Supabase mode.
            Terms of Service and Privacy Policy are draft templates pending legal review.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
