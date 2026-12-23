import { create } from "zustand";
import { INCOME_HISTORY, INCOME_SUMMARY, type IncomeHistoryItem, type IncomePeriod } from "../constants/income";
import { useIsNewAccount } from "../hooks/useIsNewAccount";
import { todayLabelId } from "../utils/dateId";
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

// Riwayat pesanan hari ini = pesanan yang baru selesai (terbaru di atas).
// Akun lama ditambah data contoh; akun baru mulai dari kosong.
export function useTodayOrderHistory(): OrderHistoryItem[] {
  const isNew = useIsNewAccount();
  const completedOrders = useIncomeStore((state) => state.completedOrders);
  return isNew ? completedOrders : [...completedOrders, ...ORDER_HISTORY];
}

// Riwayat pendapatan hari/minggu sebelumnya. Akun baru belum punya.
export function useIncomeHistory(period: IncomePeriod): IncomeHistoryItem[] {
  const isNew = useIsNewAccount();
  return isNew ? [] : INCOME_HISTORY[period];
}

// "Hari Ini, Minggu 20 Des". Akun lama masih memakai tanggal data contoh.
export function useTodayLabel(): string {
  const isNew = useIsNewAccount();
  return isNew ? todayLabelId() : INCOME_SUMMARY.dateLabel;
}

// Pendapatan hari ini = data dasar + pesanan yang baru selesai. Akun baru: dasarnya nol.
export function useTodayIncome() {
  const isNew = useIsNewAccount();
  const addedShipping = useIncomeStore((state) => state.addedShipping);
  const addedIncentive = useIncomeStore((state) => state.addedIncentive);
  const addedDeliveries = useIncomeStore((state) => state.addedDeliveries);

  const base = isNew ? { shipping: 0, incentive: 0, deliveries: 0 } : INCOME_SUMMARY;
  const shipping = base.shipping + addedShipping;
  const incentive = base.incentive + addedIncentive;
  return {
    shipping,
    incentive,
    total: shipping + incentive,
    deliveries: base.deliveries + addedDeliveries,
  };
}
