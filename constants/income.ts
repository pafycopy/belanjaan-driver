import { ORDER_HISTORY, buildHistoryOrders, sumOrders, type OrderHistoryItem } from "./orderHistory";

export type IncomePeriod = "daily" | "weekly";

export type IncomeHistoryItem = {
  id: string;
  dateLabel: string;
  orderCount: number;
  amount: number;
  // Rincian sumber pendapatan, harus berjumlah sama dengan `amount`.
  shipping: number;
  incentive: number;
};

const TODAY = sumOrders(ORDER_HISTORY);

// Ringkasan hari ini = penjumlahan riwayat pesanan hari ini (ORDER_HISTORY), jadi selalu sama.
export const INCOME_SUMMARY = {
  dateLabel: "Hari Ini, Rabu 02 Nov",
  total: TODAY.total,
  shipping: TODAY.shipping,
  incentive: TODAY.incentive,
  deliveries: ORDER_HISTORY.length, // jumlah pengantaran sukses hari ini (data contoh)
};

// Daftar pesanan di balik tiap kartu riwayat (id kartu -> pesanan). Angka kartu dihitung dari
// daftar ini, jadi saat "Lihat Rincian" dibuka jumlah pesanannya pasti sama dengan angka pendapatan.
export const INCOME_ORDERS: Record<string, OrderHistoryItem[]> = {
  "daily-1": buildHistoryOrders(1, 8),
  "daily-2": buildHistoryOrders(2, 7),
  "daily-3": buildHistoryOrders(3, 6),
  "weekly-1": buildHistoryOrders(4, 28, 4),
  "weekly-2": buildHistoryOrders(5, 21, 3),
  "weekly-3": buildHistoryOrders(6, 28, 4),
};

function makeIncomeItem(id: string, dateLabel: string): IncomeHistoryItem {
  const orders = INCOME_ORDERS[id];
  const sum = sumOrders(orders);
  return { id, dateLabel, orderCount: orders.length, amount: sum.total, shipping: sum.shipping, incentive: sum.incentive };
}

// Tanggal tiap hari dan tiap minggu berbeda (urut dari yang terbaru)
export const INCOME_HISTORY: Record<IncomePeriod, IncomeHistoryItem[]> = {
  daily: [
    makeIncomeItem("daily-1", "Selasa, 01 Nov"),
    makeIncomeItem("daily-2", "Senin, 31 Okt"),
    makeIncomeItem("daily-3", "Minggu, 30 Okt"),
  ],
  weekly: [
    makeIncomeItem("weekly-1", "Senin, 24–30 Okt"),
    makeIncomeItem("weekly-2", "Senin, 17–23 Okt"),
    makeIncomeItem("weekly-3", "Senin, 10–16 Okt"),
  ],
};

export function formatRupiah(value: number): string {
  return `Rp${value.toLocaleString("id-ID")}`;
}
