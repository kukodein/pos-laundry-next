"use client";
import { WifiOff, Check, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface SyncStatusProps {
  isOnline: boolean;
  pendingCount: number;
  onRetry: () => void;
}

export function SyncStatus({ isOnline, pendingCount, onRetry }: SyncStatusProps) {
  const allSynced = pendingCount === 0;

  return (
    <button
      onClick={onRetry}
      className={cn(
        "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
        !isOnline
          ? "border-destructive/25 bg-destructive/10 text-destructive"
          : allSynced
          ? "border-success/25 bg-success/10 text-success"
          : "border-accent/30 bg-accent/15 text-accent-foreground"
      )}
      title={isOnline ? "Klik untuk sinkron sekarang" : "Tidak ada koneksi"}
    >
      <span className="relative flex size-4 items-center justify-center">
        {!isOnline ? (
          <WifiOff className="size-3.5" />
        ) : allSynced ? (
          <Check className="size-3.5" />
        ) : (
          <RotateCw className="size-3.5 animate-spin-cycle" />
        )}
      </span>
      {!isOnline
        ? "Offline"
        : allSynced
        ? "Semua tersinkron"
        : `${pendingCount} menunggu sinkron`}
    </button>
  );
}
