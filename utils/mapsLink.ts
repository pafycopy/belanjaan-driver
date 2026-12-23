import type { Coordinate } from "../types/order";

// Link navigasi Google Maps (membuka aplikasi Maps di Android).
// Utamakan koordinat: lebih akurat daripada teks alamat, yang sering tidak ditemukan Google
// (nama toko, "Blok D12", "Kel. Sukamaju", dsb. bukan alamat yang dikenali).
// `dir_action=navigate` membuat Google Maps langsung masuk mode navigasi turn-by-turn,
// bukan cuma menampilkan pratinjau rute — driver tidak perlu menekan "Mulai" lagi.
//
// Mode perjalanan "two-wheeler" = rute khusus sepeda motor (jalan yang cocok untuk motor).
// Kalau di suatu wilayah belum didukung Google Maps, ganti ke "driving".
const TRAVEL_MODE = "two-wheeler";

export function buildDirectionsUrl(destination: Coordinate | string): string {
  const value =
    typeof destination === "string"
      ? destination
      : `${destination.latitude},${destination.longitude}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(value)}&travelmode=${TRAVEL_MODE}&dir_action=navigate`;
}
