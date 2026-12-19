export type OrderHistoryItem = {
  id: string;
  orderCode: string;
  customerName: string;
  shipping: number; // biaya ongkir pesanan ini
  incentive: number; // bonus insentif pesanan ini
  total: number; // shipping + incentive: yang masuk ke pendapatan
  completedAt: string;
};

export function makeHistoryItem(
  base: Pick<OrderHistoryItem, "id" | "orderCode" | "customerName" | "completedAt"> & { shipping: number; incentive?: number },
): OrderHistoryItem {
  const incentive = base.incentive ?? 0;
  return { ...base, incentive, total: base.shipping + incentive };
}

// Jumlah pendapatan dari sekumpulan pesanan. Dipakai supaya angka di kartu ringkasan
// selalu sama dengan penjumlahan daftar pesanan di bawahnya.
export function sumOrders(orders: OrderHistoryItem[]) {
  return orders.reduce(
    (acc, order) => ({
      total: acc.total + order.total,
      shipping: acc.shipping + order.shipping,
      incentive: acc.incentive + order.incentive,
    }),
    { total: 0, shipping: 0, incentive: 0 },
  );
}

// Data contoh riwayat pesanan HARI INI (terbaru di atas). Jumlahnya = Rp110.000
// (ongkir Rp100.000 + bonus Rp10.000) dari 10 pengantaran.
export const ORDER_HISTORY: OrderHistoryItem[] = [
  makeHistoryItem({ id: "1", orderCode: "#BP-1", customerName: "Ibu Hj. Siti Rahmawati", shipping: 12_500, incentive: 2_000, completedAt: "05:49 WIB" }),
  makeHistoryItem({ id: "2", orderCode: "#BP-2", customerName: "Bpk. Hendra Gunawan", shipping: 16_000, completedAt: "05:32 WIB" }),
  makeHistoryItem({ id: "3", orderCode: "#BP-3", customerName: "Ibu Ratna Dewi", shipping: 13_500, completedAt: "05:15 WIB" }),
  makeHistoryItem({ id: "4", orderCode: "#BP-4", customerName: "Warung Makan Bu Sum", shipping: 15_500, incentive: 4_000, completedAt: "04:55 WIB" }),
  makeHistoryItem({ id: "5", orderCode: "#BP-5", customerName: "Bpk. Agus Salim", shipping: 7_000, incentive: 2_000, completedAt: "04:38 WIB" }),
  makeHistoryItem({ id: "6", orderCode: "#BP-6", customerName: "Ibu Dewi Lestari", shipping: 8_000, completedAt: "04:20 WIB" }),
  makeHistoryItem({ id: "7", orderCode: "#BP-7", customerName: "Toko Kue Mawar", shipping: 6_500, completedAt: "04:02 WIB" }),
  makeHistoryItem({ id: "8", orderCode: "#BP-8", customerName: "Bpk. Rudi Hartono", shipping: 7_500, incentive: 2_000, completedAt: "03:45 WIB" }),
  makeHistoryItem({ id: "9", orderCode: "#BP-9", customerName: "Ibu Sari Wulandari", shipping: 6_500, completedAt: "03:27 WIB" }),
  makeHistoryItem({ id: "10", orderCode: "#BP-10", customerName: "Warung Bu Tini", shipping: 7_000, completedAt: "03:10 WIB" }),
];

// --- Data contoh riwayat hari/minggu sebelumnya ---

const NAME_POOL = [
  "Ibu Hj. Siti Rahmawati", "Bpk. Hendra Gunawan", "Ibu Ratna Dewi", "Warung Makan Bu Sum",
  "Bpk. Agus Salim", "Ibu Dewi Lestari", "Toko Kue Mawar", "Bpk. Rudi Hartono",
  "Ibu Sari Wulandari", "Warung Bu Tini", "Bpk. Dedi Kurniawan", "Ibu Fitri Handayani",
];
const SHIPPING_POOL = [7_000, 8_500, 9_000, 10_000, 12_000, 13_500, 15_000, 16_000];
const WEEKDAYS_NEWEST_FIRST = ["Min", "Sab", "Jum", "Kam", "Rab", "Sel", "Sen"];

function clock(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// Membuat daftar pesanan contoh (terbaru di atas) yang selalu sama untuk `seed` yang sama.
// `perDay` diisi untuk riwayat mingguan: jam selesai diberi awalan hari ("Min • 20:00 WIB").
export function buildHistoryOrders(seed: number, count: number, perDay?: number): OrderHistoryItem[] {
  return Array.from({ length: count }, (_, i) => {
    const dayIndex = perDay ? Math.floor(i / perDay) : 0;
    const slot = perDay ? i % perDay : i;
    const time = `${clock(20 * 60 - slot * 40)} WIB`;
    return makeHistoryItem({
      id: `${seed}-${i + 1}`,
      orderCode: `#BP-${i + 1}`,
      customerName: NAME_POOL[(seed + i * 7) % NAME_POOL.length],
      shipping: SHIPPING_POOL[(seed * 3 + i * 5) % SHIPPING_POOL.length],
      incentive: (seed + i) % 5 === 0 ? 2_000 : 0,
      completedAt: perDay ? `${WEEKDAYS_NEWEST_FIRST[dayIndex]} • ${time}` : time,
    });
  });
}

export function formatOrderTotal(value: number): string {
  return `Rp ${value.toLocaleString("id-ID")}`;
}
