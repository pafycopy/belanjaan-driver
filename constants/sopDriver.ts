// DRAFT: isi SOP ini contoh. Ganti dengan SOP resmi BelanjaanDriver.
export type SopItem = {
  id: string; // "01"
  title: string;
  points: [string, string];
  tone: "orange" | "green" | "blue";
};

export const SOP_ITEMS: SopItem[] = [
  {
    id: "01",
    title: "Kebersihan & Higienis",
    points: [
      "Gunakan tas atau box pengantar yang bersih dan kering.",
      "Pisahkan bahan mentah (daging, ikan) dari sayur dan bahan lain.",
    ],
    tone: "orange",
  },
  {
    id: "02",
    title: "Pengambilan Pesanan di Toko",
    points: [
      "Cocokkan barang dengan daftar pesanan dan kode pesanan di toko.",
      "Pastikan kemasan rapat, tidak bocor, dan barang masih segar.",
    ],
    tone: "green",
  },
  {
    id: "03",
    title: "Perjalanan & Kesegaran Barang",
    points: [
      "Antar langsung ke tujuan tanpa singgah atau menunda pengantaran.",
      "Lindungi barang dari panas, hujan, dan benturan selama perjalanan.",
    ],
    tone: "blue",
  },
  {
    id: "04",
    title: "Serah Terima ke Pelanggan",
    points: [
      "Serahkan pesanan dengan ramah dan konfirmasi kode pesanan ke pembeli.",
      "Ambil foto bukti serah terima sebelum menyelesaikan pesanan.",
    ],
    tone: "green",
  },
];
