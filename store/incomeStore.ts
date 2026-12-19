import { create } from "zustand";
import { INCOME_SUMMARY } from "../constants/income";
import { ORDER_HISTORY, type OrderHistoryItem } from "../constants/orderHistory";

// Tambahan pendapatan hari ini dari pesanan yang diselesaikan di aplikasi.
// Angka dasarnya (INCOME_SUMMARY) dan riwayat dasar (ORDER_HISTORY) masih data contoh.
// SEMENTARA hanya di memori (hilang saat aplikasi ditutup). Nanti dari backend.
type IncomeState = {
  addedShipping: number;
  addedIncentive: number;
  addedDeliveries: number;
  completedOrders: OrderHistoryItem[]; // pesanan yang selesai hari ini, yang terbaru di depan
  recordDelivery: (input: {
    shipping: number;
    incentive: number;
    orderCode: string; // "#BP-1"
    customerName: string;
  }) => void;
  reset: () => void;
};

// Jam sekarang dalam WIB, mis. "08:30 WIB"
function nowWib(): string {
  const d = new Date(Date.now() + 7 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} WIB`;
}

export const useIncomeStore = create<IncomeState>((set) => ({
  addedShipping: 0,
  addedIncentive: 0,
  addedDeliveries: 0,
  completedOrders: [],
  recordDelivery: ({ shipping, incentive, orderCode, customerName }) =>
    set((state) => ({
      addedShipping: state.addedShipping + shipping,
      addedIncentive: state.addedIncentive + incentive,
      addedDeliveries: state.addedDeliveries + 1,
      completedOrders: [
        {
          id: `${orderCode}-${Date.now()}`, // kode pesanan mock tidak unik antar sesi
          orderCode,
          customerName,
          shipping,
          incentive,
          total: shipping + incentive,
          completedAt: nowWib(),
        },
        ...state.completedOrders,
      ],
    })),
  reset: () => set({ addedShipping: 0, addedIncentive: 0, addedDeliveries: 0, completedOrders: [] }),
}));

// Riwayat pesanan hari ini = pesanan yang baru selesai (terbaru di atas) + data contoh
export function useTodayOrderHistory(): OrderHistoryItem[] {
  const completedOrders = useIncomeStore((state) => state.completedOrders);
  return [...completedOrders, ...ORDER_HISTORY];
}

// Pendapatan hari ini = data dasar + pesanan yang baru selesai
export function useTodayIncome() {
  const addedShipping = useIncomeStore((state) => state.addedShipping);
  const addedIncentive = useIncomeStore((state) => state.addedIncentive);
  const addedDeliveries = useIncomeStore((state) => state.addedDeliveries);

  const shipping = INCOME_SUMMARY.shipping + addedShipping;
  const incentive = INCOME_SUMMARY.incentive + addedIncentive;
  return {
    shipping,
    incentive,
    total: shipping + incentive,
    deliveries: INCOME_SUMMARY.deliveries + addedDeliveries,
  };
}
