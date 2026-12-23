// DRAFT: isi syarat & ketentuan ini contoh. Ganti dengan teks resmi BelanjaanDriver
// (sebaiknya ditinjau pihak hukum sebelum dipublikasikan).

export type LegalSection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

export const TERMS_UPDATED_AT = "20 Desember 2026";

export const TERMS_INTRO =
  "Harap baca syarat dan ketentuan ini dengan saksama. Dengan mendaftar dan menggunakan aplikasi BelanjaanDriver, kamu dianggap telah membaca, memahami, dan menyetujui seluruh isinya.";

export const TERMS_SECTIONS: LegalSection[] = [
  {
    title: "Ketentuan Umum",
    paragraphs: [
      "BelanjaanDriver adalah aplikasi untuk mitra pengantar (driver) layanan Belanjaan Pasar, yang mengambil pesanan di toko pasar dan mengantarkannya kepada pelanggan.",
      "Syarat dan ketentuan ini berlaku untuk setiap driver yang mendaftar dan menggunakan aplikasi.",
    ],
  },
  {
    title: "Syarat Menjadi Driver",
    paragraphs: ["Untuk menjadi driver, kamu harus memenuhi persyaratan berikut:"],
    bullets: [
      "Berusia minimal 17 tahun dan memiliki e-KTP yang masih berlaku.",
      "Memiliki SIM C yang masih aktif.",
      "Memiliki sepeda motor dengan STNK aktif dan tahun pembuatan minimal 2014.",
      "Memberikan data pribadi, dokumen, dan foto yang benar dan dapat dipertanggungjawabkan.",
    ],
  },
  {
    title: "Hubungan Kemitraan",
    paragraphs: [
      "Driver adalah mitra independen, bukan karyawan Belanjaan Pasar. Driver bebas menentukan waktu bekerja selama mengikuti ketentuan yang berlaku.",
      "Driver bertanggung jawab atas kendaraan, perlengkapan, dan biaya operasional pribadinya, termasuk bahan bakar dan perawatan.",
    ],
  },
  {
    title: "Kewajiban Driver",
    bullets: [
      "Mengambil pesanan di toko sesuai daftar dan kode pesanan, lalu memeriksa kondisi barang.",
      "Mengambil foto bukti pengambilan dan foto bukti serah terima pada setiap pesanan.",
      "Mengantar pesanan langsung ke tujuan tanpa menunda, dengan menjaga kebersihan dan kesegaran barang sesuai SOP.",
      "Bersikap sopan kepada pelanggan, pedagang, dan sesama driver.",
      "Menjaga kerahasiaan data pelanggan dan tidak menggunakannya di luar kepentingan pengantaran.",
      "Tidak menerima atau meminta pembayaran di luar sistem aplikasi.",
    ],
  },
  {
    title: "Komisi & Dompet",
    paragraphs: [
      "Komisi pengantaran (ongkos kirim dan bonus insentif, bila ada) masuk ke saldo dompet setelah pesanan dinyatakan selesai.",
      "Saldo dompet dapat dipakai untuk transfer ke rekening pribadi sesuai ketentuan minimal dan batas yang berlaku di aplikasi.",
    ],
  },
  {
    title: "Poin Pelanggaran & Sanksi",
    paragraphs: [
      "Pelanggaran terhadap ketentuan atau SOP dikenai poin pelanggaran. Jenis pelanggaran dan jumlah poin dapat dilihat di menu Poin Pelanggaran.",
      "Poin yang terkumpul dapat berakibat pembatasan penerimaan pesanan hingga penangguhan akun.",
    ],
  },
  {
    title: "Penangguhan & Penghentian Akun",
    paragraphs: [
      "Belanjaan Pasar berhak menangguhkan atau menghentikan akun driver yang terbukti memalsukan data atau bukti, melakukan penipuan, merugikan pelanggan atau pedagang, atau melanggar ketentuan secara berulang.",
      "Driver dapat mengajukan keberatan kepada admin atas keputusan tersebut.",
    ],
  },
  {
    title: "Data Pribadi",
    paragraphs: [
      "Data pribadi, dokumen, dan lokasi driver dikumpulkan untuk keperluan verifikasi, operasional pengantaran, dan keamanan. Pengelolaan data mengikuti Kebijakan Privasi yang berlaku.",
    ],
  },
  {
    title: "Perubahan Ketentuan",
    paragraphs: [
      "Syarat dan ketentuan dapat diperbarui sewaktu-waktu. Perubahan yang berlaku akan diinformasikan melalui aplikasi. Dengan tetap menggunakan aplikasi setelah perubahan, driver dianggap menyetujui ketentuan terbaru.",
    ],
  },
  {
    title: "Kontak",
    paragraphs: [
      "Untuk pertanyaan seputar syarat dan ketentuan, hubungi admin atau CS Belanjaan Pasar melalui aplikasi.",
    ],
  },
];
