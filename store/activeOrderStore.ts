import { create } from "zustand";
import type { IncomingOrder } from "../types/order";

// Pesanan yang sudah diterima driver dan sedang dikerjakan.
// SEMENTARA hanya di memori. Nanti diganti data dari backend.
type ActiveOrderState = {
  orders: IncomingOrder[]; // 1 order, atau lebih kalau double order
  proofs: Record<string, string>; // id pesanan -> uri foto bukti pengambilan di toko
  handoverProofs: Record<string, string>; // id pesanan -> uri foto bukti serah terima ke customer
  completedIds: Record<string, boolean>; // id pesanan yang pengantarannya sudah selesai
  setOrders: (orders: IncomingOrder[]) => void;
  setProof: (orderId: string, uri: string) => void;
  setHandoverProof: (orderId: string, uri: string) => void;
  completeOrder: (orderId: string) => void;
  clear: () => void;
};

const EMPTY = { orders: [], proofs: {}, handoverProofs: {}, completedIds: {} };

export const useActiveOrderStore = create<ActiveOrderState>((set) => ({
  ...EMPTY,
  setOrders: (orders) => set({ ...EMPTY, orders }),
  setProof: (orderId, uri) => set((state) => ({ proofs: { ...state.proofs, [orderId]: uri } })),
  setHandoverProof: (orderId, uri) =>
    set((state) => ({ handoverProofs: { ...state.handoverProofs, [orderId]: uri } })),
  completeOrder: (orderId) =>
    set((state) => ({ completedIds: { ...state.completedIds, [orderId]: true } })),
  clear: () => set(EMPTY),
}));
