import { IncomingOrder } from "../types/order";

// Data contoh untuk simulasi pesanan masuk — nanti diganti data dari
// realtime/socket/backend. Dipakai lewat tombol sementara di menu Pesanan.
export const MOCK_INCOMING_ORDER: IncomingOrder = {
  id: "BP-1",
  sequence: 1,
  fare: 10_000,
  pickup: {
    name: "Toko BelanjaanPasar",
    address: "Blok D12 Pasar Alfa Indah",
  },
  dropoff: {
    name: "Komplek Grand Surya Blok C No. 12",
    address: "Joglo, Kembangan",
  },
  responseWindowSeconds: 10,
  detail: {
    code: "#SM-98450",
    buyerName: "Ibu Hj. Siti",
    buyerNote: "Cantolkan di pagar putih",
    pickupName: "Toko Mas Rizal - Blok D12 Pasar Alfa Indah",
    pickupAddress: "Jl. Alfa Indah Raya No. 4, Kembangan",
    dropoffAddress: "Komplek Grand Surya Blok C No. 12, Kel. Sukamaju",
  },
};

// Contoh double order: dua order masuk sekaligus dalam satu batch —
// ditampilkan sebagai dua "card" yang bisa discroll di dalam popup yang sama.
export const MOCK_DOUBLE_ORDER: IncomingOrder[] = [
  MOCK_INCOMING_ORDER,
  {
    id: "BP-2",
    sequence: 2,
    fare: 13_000,
    pickup: {
      name: "Toko BelanjaanPasar",
      address: "Blok D12 Pasar Alfa Indah",
    },
    dropoff: {
      name: "Perumahan Mega Asri Blok F No. 5",
      address: "Kembangan Selatan",
    },
    responseWindowSeconds: 10,
    detail: {
      code: "#SM-98451",
      buyerName: "Bapak Andi",
      pickupName: "Toko Mas Rizal - Blok D12 Pasar Alfa Indah",
      pickupAddress: "Jl. Alfa Indah Raya No. 4, Kembangan",
      dropoffAddress: "Perumahan Mega Asri Blok F No. 5, Kembangan Selatan",
    },
  },
];
