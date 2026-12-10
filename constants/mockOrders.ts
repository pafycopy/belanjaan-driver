import { Coordinate, IncomingOrder } from "../types/order";

// Koordinat contoh. Nanti diganti koordinat dari backend.
// Pasar Alfa Indah (diambil dari link Google Maps). Titik antar di bawah masih perkiraan.
const PICKUP_COORD: Coordinate = { latitude: -6.226327, longitude: 106.754831 };
const DROPOFF_COORD_1: Coordinate = { latitude: -6.2015, longitude: 106.7335 };
const DROPOFF_COORD_2: Coordinate = { latitude: -6.2195, longitude: 106.7275 };

// Data contoh untuk simulasi pesanan masuk — nanti diganti data dari
// realtime/socket/backend. Dipakai lewat tombol sementara di menu Pesanan.
export const MOCK_INCOMING_ORDER: IncomingOrder = {
  id: "BP-1",
  sequence: 1,
  fare: 10_000,
  distanceKm: 1.8,
  bonus: 2_000,
  pickup: {
    name: "Toko BelanjaanPasar",
    address: "Blok D12 Pasar Alfa Indah",
    coordinate: PICKUP_COORD,
  },
  dropoff: {
    name: "Komplek Grand Surya Blok C No. 12",
    address: "Joglo, Kembangan",
    coordinate: DROPOFF_COORD_1,
  },
  responseWindowSeconds: 10,
  detail: {
    code: "#SM-98450",
    buyerName: "Ibu Hj. Siti",
    buyerNote: "Cantolkan di pagar putih",
    pickupName: "Toko Mas Rizal - Blok D12 Pasar Alfa Indah",
    pickupAddress: "Jl. Alfa Indah Raya No. 4, Kembangan",
    dropoffAddress: "Komplek Grand Surya Blok C No. 12, Kel. Sukamaju",
    items: [
      { name: "2 Ekor Ayam Pejantan", price: 30_000 },
      { name: "1 kg Fillet Dada Segar", price: 25_000 },
    ],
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
    distanceKm: 2.4,
    bonus: 3_000,
    pickup: {
      name: "Toko BelanjaanPasar",
      address: "Blok D12 Pasar Alfa Indah",
      coordinate: PICKUP_COORD,
    },
    dropoff: {
      name: "Perumahan Mega Asri Blok F No. 5",
      address: "Kembangan Selatan",
      coordinate: DROPOFF_COORD_2,
    },
    responseWindowSeconds: 10,
    detail: {
      code: "#SM-98451",
      buyerName: "Bapak Andi",
      pickupName: "Toko Mas Rizal - Blok D12 Pasar Alfa Indah",
      pickupAddress: "Jl. Alfa Indah Raya No. 4, Kembangan",
      dropoffAddress: "Perumahan Mega Asri Blok F No. 5, Kembangan Selatan",
      items: [
        { name: "1 kg Cabai Rawit Merah", price: 45_000 },
        { name: "2 kg Bawang Merah", price: 60_000 },
        { name: "1 Ikat Kangkung", price: 5_000 },
      ],
    },
  },
];
