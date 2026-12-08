import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Order } from "@/lib/data/types";

interface QueueDB extends DBSchema {
  orders: {
    key: string;
    value: Order;
    indexes: { "by-status": string };
  };
}

const DB_NAME = "laundry-pos";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<QueueDB>> | null = null;

function getDb() {
  if (typeof indexedDB === "undefined") {
    throw new Error("IndexedDB tidak tersedia di lingkungan ini");
  }
  if (!dbPromise) {
    dbPromise = openDB<QueueDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore("orders", { keyPath: "id" });
        store.createIndex("by-status", "status");
      },
    });
  }
  return dbPromise;
}

export const orderQueue = {
  async add(order: Order) {
    const db = await getDb();
    await db.put("orders", order);
  },

  async update(order: Order) {
    const db = await getDb();
    await db.put("orders", order);
  },

  async all(): Promise<Order[]> {
    const db = await getDb();
    const orders = await db.getAll("orders");
    return orders.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async pending(): Promise<Order[]> {
    const all = await this.all();
    return all.filter((o) => o.status === "queued" || o.status === "failed");
  },

  async remove(id: string) {
    const db = await getDb();
    await db.delete("orders", id);
  },
};
