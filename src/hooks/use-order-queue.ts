"use client";
import { useEffect, useState, useCallback } from "react";
import { orderQueue } from "@/lib/queue/order-queue";
import { flushQueue, startSyncLoop } from "@/lib/queue/sync-engine";
import type { Order } from "@/lib/data/types";

export function useOrderQueue() {
  const [orders, setOrders] = useState<Order[]>([]);
  // Must start with the SAME value on server-render and client-first-render
  // (navigator doesn't exist during static prerender), otherwise React
  // flags a hydration mismatch. The real value is read in useEffect below,
  // which only ever runs in the browser after mount.
  const [isOnline, setIsOnline] = useState(true);

  const refresh = useCallback(async () => {
    setOrders(await orderQueue.all());
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();

    // Correct the SSR-safe `true` default to the real status now that we're
    // in the browser. Needed because the 'offline' event only fires on a
    // *change* — if the app is opened while already offline, no event fires
    // and isOnline would otherwise stay stuck at the true default.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsOnline(navigator.onLine);

    const stop = startSyncLoop((updated) => setOrders(updated));
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);

    return () => {
      stop();
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, [refresh]);

  const enqueue = useCallback(
    async (order: Order) => {
      await orderQueue.add(order);
      await refresh();
      void flushQueue((updated) => setOrders(updated));
    },
    [refresh]
  );

  const retryNow = useCallback(() => {
    void flushQueue((updated) => setOrders(updated));
  }, []);

  const pendingCount = orders.filter(
    (o) => o.status === "queued" || o.status === "syncing" || o.status === "failed"
  ).length;

  return { orders, isOnline, pendingCount, enqueue, retryNow };
}
