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

export const INCOME_SUMMARY = {
  dateLabel: "Hari Ini, Rabu 02 Nov",
  total: 110_000,
  shipping: 100_000,
  incentive: 10_000,
  deliveries: 10, // jumlah pengantaran sukses hari ini (data contoh)
} as const;

export const INCOME_HISTORY: Record<IncomePeriod, IncomeHistoryItem[]> = {
  daily: [
    { id: "daily-1", dateLabel: "Sabtu, 27 Okt", orderCount: 8, amount: 15_000, shipping: 15_000, incentive: 0 },
    { id: "daily-2", dateLabel: "Sabtu, 27 Okt", orderCount: 8, amount: 15_000, shipping: 15_000, incentive: 0 },
    { id: "daily-3", dateLabel: "Sabtu, 27 Okt", orderCount: 8, amount: 15_000, shipping: 15_000, incentive: 0 },
  ],
  weekly: [
    { id: "weekly-1", dateLabel: "Sabtu, 27 Okt–3 Nov", orderCount: 8, amount: 115_000, shipping: 105_000, incentive: 10_000 },
    { id: "weekly-2", dateLabel: "Sabtu, 27 Okt–3 Nov", orderCount: 8, amount: 115_000, shipping: 105_000, incentive: 10_000 },
    { id: "weekly-3", dateLabel: "Sabtu, 27 Okt–3 Nov", orderCount: 8, amount: 115_000, shipping: 105_000, incentive: 10_000 },
  ],
};

export function formatRupiah(value: number): string {
  return `Rp${value.toLocaleString("id-ID")}`;
}
