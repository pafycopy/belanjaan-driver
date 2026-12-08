import { create } from "zustand";
import type { IncomingOrder } from "../types/order";

// Pesanan yang sudah diterima driver dan sedang dikerjakan.
// SEMENTARA hanya di memori. Nanti diganti data dari backend.
type ActiveOrderState = {
  orders: IncomingOrder[]; // 1 order, atau lebih kalau double order
  proofs: Record<string, string>; // id pesanan -> uri foto bukti
  setOrders: (orders: IncomingOrder[]) => void;
  setProof: (orderId: string, uri: string) => void;
  clear: () => void;
};

export const useActiveOrderStore = create<ActiveOrderState>((set) => ({
  orders: [],
  proofs: {},
  setOrders: (orders) => set({ orders, proofs: {} }),
  setProof: (orderId, uri) => set((state) => ({ proofs: { ...state.proofs, [orderId]: uri } })),
  clear: () => set({ orders: [], proofs: {} }),
}));
