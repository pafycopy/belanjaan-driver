// Link navigasi Google Maps ke alamat tujuan (membuka aplikasi Maps di Android).
export function buildDirectionsUrl(destination: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}&travelmode=driving`;
}
