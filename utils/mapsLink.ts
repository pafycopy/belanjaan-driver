import type { Coordinate } from "../types/order";

// Link navigasi Google Maps (membuka aplikasi Maps di Android).
// Utamakan koordinat: lebih akurat daripada teks alamat, yang sering tidak ditemukan Google
// (nama toko, "Blok D12", "Kel. Sukamaju", dsb. bukan alamat yang dikenali).
export function buildDirectionsUrl(destination: Coordinate | string): string {
  const value =
    typeof destination === "string"
      ? destination
      : `${destination.latitude},${destination.longitude}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(value)}&travelmode=driving`;
}
