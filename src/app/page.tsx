"use client";
import Link from "next/link";
import { WashingMachine, History } from "lucide-react";
import { ServiceCatalog } from "@/components/service-catalog";
import { CartPanel } from "@/components/cart-panel";
import { SyncStatus } from "@/components/sync-status";
import { Button } from "@/components/ui/button";
import { useOrderQueue } from "@/hooks/use-order-queue";

export default function KasirPage() {
  const { isOnline, pendingCount, enqueue, retryNow } = useOrderQueue();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="bg-primary/10 text-primary flex size-9 items-center justify-center rounded-lg">
            <WashingMachine className="size-5" />
          </div>
          <div>
            <h1 className="font-display text-lg leading-tight font-bold">Kasir Laundry</h1>
            <p className="text-muted-foreground text-xs">Pilih layanan, catat pesanan</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <SyncStatus isOnline={isOnline} pendingCount={pendingCount} onRetry={retryNow} />
          <Button asChild variant="outline" size="icon">
            <Link href="/riwayat">
              <History className="size-4" />
            </Link>
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px]">
        <ServiceCatalog />
        <CartPanel onConfirm={enqueue} />
      </div>
    </div>
  );
}
