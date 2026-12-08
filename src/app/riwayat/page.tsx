"use client";
import Link from "next/link";
import { ArrowLeft, Clock, RotateCw, CheckCircle2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SyncStatus } from "@/components/sync-status";
import { useOrderQueue } from "@/hooks/use-order-queue";
import { formatIDR } from "@/lib/format";
import type { OrderStatus } from "@/lib/data/types";

const statusMeta: Record<
  OrderStatus,
  { label: string; icon: React.ElementType; variant: "secondary" | "accent" | "success" | "destructive" }
> = {
  queued: { label: "Menunggu koneksi", icon: Clock, variant: "secondary" },
  syncing: { label: "Menyinkron...", icon: RotateCw, variant: "accent" },
  synced: { label: "Tersinkron", icon: CheckCircle2, variant: "success" },
  failed: { label: "Gagal, akan dicoba lagi", icon: AlertTriangle, variant: "destructive" },
};

export default function RiwayatPage() {
  const { orders, isOnline, pendingCount, retryNow } = useOrderQueue();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="icon">
            <Link href="/">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <h1 className="font-display text-lg font-bold">Riwayat Pesanan</h1>
        </div>
        <SyncStatus isOnline={isOnline} pendingCount={pendingCount} onRetry={retryNow} />
      </header>

      {orders.length === 0 ? (
        <Card className="text-muted-foreground p-8 text-center text-sm">
          Belum ada pesanan.
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map((order) => {
            const meta = statusMeta[order.status];
            const Icon = meta.icon;
            return (
              <Card key={order.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs text-muted-foreground">{order.id}</p>
                    <p className="font-display font-semibold">{order.customerName}</p>
                  </div>
                  <Badge variant={meta.variant} className="shrink-0">
                    <Icon
                      className={`size-3 ${order.status === "syncing" ? "animate-spin-cycle" : ""}`}
                    />
                    {meta.label}
                  </Badge>
                </div>
                <p className="text-muted-foreground mt-2 text-sm">
                  {order.items.map((i) => `${i.name} x${i.qty}`).join(", ")}
                </p>
                {order.lastError && (
                  <p className="text-destructive mt-1 text-xs">{order.lastError}</p>
                )}
                <p className="font-display mt-2 text-right font-bold">
                  {formatIDR(order.total)}
                </p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
