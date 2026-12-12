// SEMENTARA: status peninjauan pendaftaran. Nanti dari backend.
export type ReviewStatus = "done" | "queue" | "waiting";

export type ReviewItem = {
  id: string;
  title: string;
  description: string;
  status: ReviewStatus;
};

export const MOCK_REVIEW_ITEMS: ReviewItem[] = [
  { id: "personal", title: "Data Pribadi", description: "Terisi lengkap & tervalidasi sistem", status: "done" },
  { id: "identity", title: "Dokumen Identitas", description: "Sedang diperiksa", status: "queue" },
  { id: "license", title: "Dokumen SIM", description: "Pengecekan masa aktif & legalitas", status: "waiting" },
  { id: "vehicle", title: "Kendaraan & STNK Motor", description: "Verifikasi fisik plat motor & Masa berlaku pajak", status: "waiting" },
];

export const MOCK_ESTIMATE = "Hari ini sebelum pukul 13:00 WIB";

// Catatan dari admin; kosong kalau belum ada
export const MOCK_ADMIN_NOTE = "";
