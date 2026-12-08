import { create } from "zustand";
import type { IncomingOrder } from "../types/order";

// Pesanan yang sudah diterima driver dan sedang dikerjakan.
// SEMENTARA hanya di memori. Nanti diganti data dari backend.
type ActiveOrderState = {
  orders: IncomingOrder[]; // 1 order, atau lebih kalau double order
  setOrders: (orders: IncomingOrder[]) => void;
  clear: () => void;
};

export const useActiveOrderStore = create<ActiveOrderState>((set) => ({
  orders: [],
  setOrders: (orders) => set({ orders }),
  clear: () => set({ orders: [] }),
}));
