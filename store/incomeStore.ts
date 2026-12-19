import { create } from "zustand";
import { INCOME_SUMMARY } from "../constants/income";

// Tambahan pendapatan hari ini dari pesanan yang diselesaikan di aplikasi.
// Angka dasarnya (INCOME_SUMMARY) masih data contoh.
// SEMENTARA hanya di memori (hilang saat aplikasi ditutup). Nanti dari backend.
type IncomeState = {
  addedShipping: number;
  addedIncentive: number;
  addedDeliveries: number;
  recordDelivery: (input: { shipping: number; incentive: number }) => void;
};

export const useIncomeStore = create<IncomeState>((set) => ({
  addedShipping: 0,
  addedIncentive: 0,
  addedDeliveries: 0,
  recordDelivery: ({ shipping, incentive }) =>
    set((state) => ({
      addedShipping: state.addedShipping + shipping,
      addedIncentive: state.addedIncentive + incentive,
      addedDeliveries: state.addedDeliveries + 1,
    })),
}));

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
