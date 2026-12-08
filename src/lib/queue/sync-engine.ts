import { orderQueue } from "@/lib/queue/order-queue";
import { sendOrderToSheet } from "@/lib/sheets/send-order";
import type { Order } from "@/lib/data/types";

let flushing = false;

/**
 * Attempts to send every queued/failed order. Safe to call repeatedly —
 * re-entrancy is guarded by `flushing` so overlapping triggers (online
 * event + interval tick + manual button) don't double-send.
 */
export async function flushQueue(onChange?: (orders: Order[]) => void) {
  if (flushing) return;
  if (typeof navigator !== "undefined" && !navigator.onLine) return;

  flushing = true;
  try {
    const pending = await orderQueue.pending();
    for (const order of pending) {
      const syncing: Order = { ...order, status: "syncing" };
      await orderQueue.update(syncing);
      onChange?.(await orderQueue.all());

      try {
        await sendOrderToSheet(order);
        await orderQueue.update({ ...order, status: "synced" });
      } catch (err) {
        await orderQueue.update({
          ...order,
          status: "failed",
          syncAttempts: order.syncAttempts + 1,
          lastError: err instanceof Error ? err.message : "Gagal sinkron",
        });
      }
      onChange?.(await orderQueue.all());
    }
  } finally {
    flushing = false;
  }
}

/**
 * Registers the standard offline-first triggers:
 * - immediately on call (e.g. app load)
 * - on `online` event
 * - a fallback interval, since some Cordova WebViews fire `online`/`offline`
 *   unreliably depending on platform
 * Returns a cleanup function.
 */
export function startSyncLoop(onChange?: (orders: Order[]) => void) {
  const run = () => void flushQueue(onChange);

  run();
  window.addEventListener("online", run);
  const interval = setInterval(run, 30_000);

  return () => {
    window.removeEventListener("online", run);
    clearInterval(interval);
  };
}
