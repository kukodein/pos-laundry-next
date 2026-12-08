/**
 * Domain types. Both the JSON data source (now) and the future REST API
 * source must return data shaped exactly like this, so the UI layer never
 * needs to change when the data source changes.
 */

export type ServiceUnit = "kg" | "pcs" | "set";

export interface ServiceCategory {
  id: string;
  name: string;
  icon: string; // lucide-react icon name, see icon-map.tsx
}

export interface Service {
  id: string;
  categoryId: string;
  name: string;
  unit: ServiceUnit;
  price: number; // in IDR
  etaHours: number; // estimated turnaround, for display only
  description?: string;
}

export interface OrderItem {
  serviceId: string;
  name: string;
  unit: ServiceUnit;
  price: number;
  qty: number;
}

export type OrderStatus = "queued" | "syncing" | "synced" | "failed";

export interface Order {
  id: string; // local id, e.g. ORD-20260814-0001
  customerName: string;
  customerPhone?: string;
  notes?: string;
  items: OrderItem[];
  total: number;
  createdAt: string; // ISO timestamp
  status: OrderStatus;
  syncAttempts: number;
  lastError?: string;
}
