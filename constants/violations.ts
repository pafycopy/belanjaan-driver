// DRAFT: aturan poin pelanggaran ini contoh. Ganti dengan ketentuan resmi BelanjaanDriver.

export type ViolationRule = {
  id: string;
  title: string;
  points: number;
};

// Jenis pelanggaran dan poinnya
export const VIOLATION_RULES: ViolationRule[] = [
  { id: "rule-fake", title: "Memalsukan data atau bukti pengantaran", points: 50 },
  { id: "rule-damage", title: "Barang rusak atau hilang karena kelalaian", points: 25 },
  { id: "rule-rude", title: "Bersikap tidak sopan kepada pelanggan atau pedagang", points: 20 },
  { id: "rule-cancel", title: "Membatalkan pesanan sepihak setelah barang diambil", points: 15 },
  { id: "rule-late", title: "Terlambat mengantar lebih dari 30 menit", points: 10 },
  { id: "rule-hygiene", title: "Tidak mengikuti SOP kebersihan & higienis", points: 10 },
  { id: "rule-proof", title: "Foto bukti tidak ada atau tidak sesuai", points: 5 },
];

export type ViolationLevelId = "safe" | "warning" | "limited" | "suspended";

export type ViolationLevel = {
  id: ViolationLevelId;
  label: string;
  description: string;
  min: number; // poin minimal untuk masuk tingkat ini
};

// Batas poin sebelum akun ditangguhkan
export const VIOLATION_LIMIT = 100;

// Urut dari yang paling ringan
export const VIOLATION_LEVELS: ViolationLevel[] = [
  { id: "safe", label: "Aman", description: "Akunmu dalam kondisi baik. Pertahankan kinerjamu!", min: 0 },
  { id: "warning", label: "Peringatan", description: "Hati-hati, poinmu mulai bertambah. Ikuti SOP dengan teliti.", min: 20 },
  { id: "limited", label: "Dibatasi", description: "Penerimaan pesanan bisa dibatasi oleh admin.", min: 50 },
  { id: "suspended", label: "Ditangguhkan", description: "Akun ditangguhkan sementara. Hubungi admin.", min: VIOLATION_LIMIT },
];

export function levelFor(points: number): ViolationLevel {
  return [...VIOLATION_LEVELS].reverse().find((level) => points >= level.min) ?? VIOLATION_LEVELS[0];
}

export type ViolationRecord = {
  id: string;
  title: string;
  note: string; // keterangan singkat dari admin
  points: number;
  date: string; // ISO
  orderCode?: string; // "#BP-3"
};

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

// SEMENTARA: contoh riwayat untuk akun lama. Akun baru selalu kosong. Nanti dari backend.
export const MOCK_VIOLATIONS: ViolationRecord[] = [
  {
    id: "v2",
    title: "Terlambat mengantar lebih dari 30 menit",
    note: "Pesanan sampai 42 menit setelah diambil dari toko.",
    points: 10,
    date: daysAgo(6),
    orderCode: "#BP-3",
  },
  {
    id: "v1",
    title: "Foto bukti tidak ada atau tidak sesuai",
    note: "Foto serah terima tidak menampilkan barang pesanan.",
    points: 5,
    date: daysAgo(19),
    orderCode: "#BP-7",
  },
];
