import { create } from "zustand";
import type { OrderItem, Service } from "@/lib/data/types";

interface CartState {
  items: OrderItem[];
  customerName: string;
  customerPhone: string;
  notes: string;
  addService: (service: Service) => void;
  incrementQty: (serviceId: string, delta: number) => void;
  removeItem: (serviceId: string) => void;
  setCustomerName: (v: string) => void;
  setCustomerPhone: (v: string) => void;
  setNotes: (v: string) => void;
  total: () => number;
  reset: () => void;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  customerName: "",
  customerPhone: "",
  notes: "",

  addService: (service) =>
    set((state) => {
      const existing = state.items.find((i) => i.serviceId === service.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.serviceId === service.id ? { ...i, qty: i.qty + 1 } : i
          ),
        };
      }
      return {
        items: [
          ...state.items,
          {
            serviceId: service.id,
            name: service.name,
            unit: service.unit,
            price: service.price,
            qty: 1,
          },
        ],
      };
    }),

  incrementQty: (serviceId, delta) =>
    set((state) => ({
      items: state.items
        .map((i) =>
          i.serviceId === serviceId ? { ...i, qty: Math.max(0, i.qty + delta) } : i
        )
        .filter((i) => i.qty > 0),
    })),

  removeItem: (serviceId) =>
    set((state) => ({
      items: state.items.filter((i) => i.serviceId !== serviceId),
    })),

  setCustomerName: (v) => set({ customerName: v }),
  setCustomerPhone: (v) => set({ customerPhone: v }),
  setNotes: (v) => set({ notes: v }),

  total: () => get().items.reduce((sum, i) => sum + i.price * i.qty, 0),

  reset: () => set({ items: [], customerName: "", customerPhone: "", notes: "" }),
}));
