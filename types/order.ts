export type OrderItem = {
  name: string; // "2 Ekor Ayam Pejantan"
  price: number; // total harga item itu, mis. 30_000
};

// Detail yang baru tampil setelah pesanan diterima (layar order aktif).
export type OrderDetail = {
  code: string; // "#SM-98450"
  buyerName: string; // "Ibu Hj. Siti"
  buyerPhone?: string; // dipakai tombol Telepon
  buyerNote?: string; // catatan pembeli
  pickupName: string; // "Toko Mas Rizal - Blok D12 Pasar Alfa Indah"
  pickupAddress: string; // "Jl. Alfa Indah Raya No. 4, Kembangan"
  dropoffAddress: string; // "Komplek Grand Surya Blok C No. 12, Kel. Sukamaju"
  items?: OrderItem[]; // rincian produk, dicek driver saat upload bukti
};

export type Coordinate = { latitude: number; longitude: number };

export type IncomingOrder = {
  id: string; // "BP-1"
  sequence: number; // "Pesanan 1"
  fare: number; // biaya pengantaran, mis. 10_000
  distanceKm?: number; // jarak antar, tampil di rincian komisi
  bonus?: number; // bonus insentif, ikut masuk komisi
  pickup: {
    name: string; // "Toko BelanjaanPasar"
    address: string; // "Blok D12 Pasar Alfa Indah"
    coordinate?: Coordinate; // dipakai peta
  };
  dropoff: {
    name: string; // "Komplek Grand Surya Blok C No. 12"
    address: string; // "Joglo, Kembangan"
    coordinate?: Coordinate; // dipakai peta
  };
  /** Berapa detik driver punya waktu untuk menerima sebelum otomatis dilewati */
  responseWindowSeconds: number;
  detail?: OrderDetail;
};
