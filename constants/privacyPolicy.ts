import type { LegalSection } from "./termsAndConditions";

// DRAFT: teks contoh. Sesuaikan dengan praktik sebenarnya dan minta ditinjau pihak hukum.
export const PRIVACY_UPDATED_AT = "24 Desember 2026";

export const PRIVACY_INTRO =
  "Kebijakan ini menjelaskan data yang dikumpulkan aplikasi BelanjaanDriver, kegunaannya, dan hakmu sebagai mitra driver.";

export const PRIVACY_SECTIONS: LegalSection[] = [
  { title: "Data yang Dikumpulkan", bullets: ["Data diri dan nomor telepon", "KTP, SIM, serta data dan dokumen kendaraan", "Lokasi perangkat", "Foto bukti pengambilan dan serah terima", "Data rekening, saldo, dan riwayat transaksi"] },
  { title: "Penggunaan Data", bullets: ["Memverifikasi pendaftaran akun", "Menyalurkan dan memantau pesanan", "Memproses pendapatan dan penarikan", "Menjaga keamanan dan menangani keluhan"] },
  { title: "Pembagian Data", paragraphs: ["Data yang diperlukan untuk pengantaran, seperti nama dan kendaraan, dapat terlihat oleh pelanggan dan pedagang. Data juga dapat diberikan kepada pihak berwenang jika diwajibkan hukum."] },
  { title: "Penyimpanan dan Keamanan", paragraphs: ["Data disimpan selama akunmu aktif atau selama diwajibkan hukum, dengan pembatasan akses untuk mencegah penyalahgunaan."] },
  { title: "Hak Kamu", paragraphs: ["Kamu dapat meminta akses, perbaikan, atau penghapusan data dengan menghubungi kami lewat menu Lapor Bug & Kirim Masukan."] },
];
