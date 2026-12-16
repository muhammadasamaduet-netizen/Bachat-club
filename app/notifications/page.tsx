"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck } from "lucide-react";
import { AppShell } from "@/components/domain/app-shell";
import { Button } from "@/components/ui/button";
import { getDataProvider } from "@/lib/provider";
import { formatKarachiDate } from "@/lib/formatting";

export default function NotificationsPage() {
  const provider = getDataProvider();
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => provider.getNotifications(),
  });

  const handleMarkAllRead = async () => {
    await provider.markAllNotificationsRead();
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold">Notifications</h1>
          <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
            <CheckCheck className="w-4 h-4" aria-hidden="true" />
            Mark all as read
          </Button>
        </div>

        {isLoading ? (
          <div className="h-40 bg-white rounded-[18px] animate-pulse border border-[#E4E9E6]" />
        ) : notifications.length === 0 ? (
          <div className="bg-white border border-[#E4E9E6] rounded-[18px] p-8 text-center">
            <Bell className="w-8 h-8 text-[#5B6660] mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm text-[#5B6660]">You&apos;re all caught up.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`border rounded-[16px] p-4 ${
                  n.read
                    ? "bg-white border-[#E4E9E6]"
                    : "bg-[#E8F5EF]/60 border-[#087F5B]/30"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-bold text-sm">{n.title}</h2>
                  <span className="text-xs text-[#5B6660]">
                    {formatKarachiDate(n.createdAtIso)}
                  </span>
                </div>
                <p className="text-sm text-[#5B6660] mt-1">{n.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
