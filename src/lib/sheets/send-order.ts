import type { Order } from "@/lib/data/types";

/**
 * Sends one order to the Google Apps Script Web App endpoint.
 *
 * IMPORTANT: the request body uses Content-Type: text/plain on purpose.
 * If we used application/json, the browser would send a CORS preflight
 * (OPTIONS) request first — and Apps Script Web Apps do not respond to
 * OPTIONS the way a normal API would, which reliably breaks this call.
 * text/plain counts as a "simple request" so no preflight happens, and
 * we still JSON.stringify the body; the Apps Script side does the parsing.
 *
 * This still needs to be tested against your actual deployment — Apps
 * Script's CORS behavior has changed across Google updates before.
 */
export async function sendOrderToSheet(order: Order): Promise<void> {
  const url = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;
  if (!url) {
    throw new Error(
      "NEXT_PUBLIC_APPS_SCRIPT_URL belum diset. Lihat README untuk cara deploy Apps Script."
    );
  }

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      id: order.id,
      customerName: order.customerName,
      customerPhone: order.customerPhone ?? "",
      notes: order.notes ?? "",
      items: order.items
        .map((i) => `${i.name} x${i.qty} ${i.unit}`)
        .join(", "),
      total: order.total,
      createdAt: order.createdAt,
    }),
  });

  if (!res.ok) {
    throw new Error(`Apps Script merespons dengan status ${res.status}`);
  }

  const json = await res.json().catch(() => null);
  if (json && json.ok === false) {
    throw new Error(json.error ?? "Apps Script menolak data ini");
  }
}
