// SEMENTARA: hasil penolakan admin. Nanti dari backend.
export type RevisionDocId = "license" | "vehicle";

export type RevisionDoc = {
  id: RevisionDocId;
  auditTitle: string; // judul di daftar audit
  formTitle: string; // judul di formulir perbaikan
  confirmTitle: string; // judul di halaman konfirmasi
  confirmDesc: string;
  note: string; // catatan admin
  rejectReason: string; // alasan singkat dokumen lama ditolak
  previousFile: string; // nama file lama (contoh)
};

export const MOCK_REVISION_DOCS: RevisionDoc[] = [
  {
    id: "license",
    auditTitle: "Dokumen SIM C",
    formTitle: "SIM C (Pengemudi)",
    confirmTitle: "SIM C (Pengemudi)",
    confirmDesc: "Foto silau pantulan flash & nomor masa berlaku di sudut kanan terpotong.",
    note: "Foto fisik SIM C terpotong bagian masa berlaku dan sinar terkena pantulan cahaya flash. Mohon foto ulang dengan pencahayaan jelas.",
    rejectReason: "Silau & Terpotong",
    previousFile: "sim_c_lama_unggah.jpg",
  },
  {
    id: "vehicle",
    auditTitle: "Data Kendaraan",
    formTitle: "STNK Motor",
    confirmTitle: "STNK Motor Operasional",
    confirmDesc: "Lampirkan lembar SKPD (Surat Ketetapan Pajak Daerah) tahunan yang masih aktif.",
    note: "Masa berlaku pajak STNK pada foto tertera habis per Agustus 2024. Harap unggah lembar SKPD / bukti pembayaran pajak terbaru yang masih aktif.",
    rejectReason: "Pajak Habis (Agustus 2024)",
    previousFile: "stnk_motor_lama.jpg",
  },
];

export const APPROVED_AUDIT = {
  title: "Data Pribadi & Dokumen Identitas",
  description: "NIK, nama lengkap & identitas keabsahan valid",
};
