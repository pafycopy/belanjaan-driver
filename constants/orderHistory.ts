export type OrderHistoryItem = {
  id: string;
  orderCode: string;
  customerName: string;
  total: number;
  completedAt: string;
};

// Data contoh untuk tampilan riwayat pesanan sementara.
export const ORDER_HISTORY: OrderHistoryItem[] = [
  { id: "1", orderCode: "#BP-1", customerName: "Ibu Hj. Siti Rahmawati", total: 14_500, completedAt: "05:49 WIB" },
  { id: "2", orderCode: "#BP-2", customerName: "Bpk. Hendra Gunawan", total: 16_000, completedAt: "05:32 WIB" },
  { id: "3", orderCode: "#BP-3", customerName: "Ibu Ratna Dewi", total: 13_500, completedAt: "05:15 WIB" },
  { id: "4", orderCode: "#BP-4", customerName: "Warung Makan Bu Sum", total: 19_500, completedAt: "04:55 WIB" },
];

export function formatOrderTotal(value: number): string {
  return `Rp ${value.toLocaleString("id-ID")}`;
}
