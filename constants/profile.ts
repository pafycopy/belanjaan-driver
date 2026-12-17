// Data profil driver — nanti diganti dengan data dari API/authStore
export type DriverProfile = {
  name: string;
  phone: string;
  phoneActive: boolean;
  avatarUrl?: string;
  vehicle: {
    name: string;
    plate: string;
  };
  simStatus: {
    label: string; // "SIM C Driver"
    verified: boolean;
    expiryYear: string;
    pending: boolean; // true kalau ada pengajuan perubahan SIM yang masih menunggu admin
  };
  vehicleYear: string; // tahun pembuatan kendaraan, mis. "2022"
  vehicleYearPending: boolean; // true kalau ada pengajuan perubahan tahun yang masih menunggu admin
  rating: number;
  ratingCount: number;
  successDeliveries: number;
};

export const DRIVER_PROFILE: DriverProfile = {
  name: "Budi Santoso",
  phone: "0812-9843-2211",
  phoneActive: true,
  vehicle: { name: "Honda Vario 160 CBS (Hitam)", plate: "B 4821 TZF" },
  simStatus: { label: "SIM C Driver", verified: true, expiryYear: "2027", pending: false },
  vehicleYear: "2022",
  vehicleYearPending: false,
  rating: 4.98,
  ratingCount: 1420,
  successDeliveries: 3284,
};

export type ProfileMenuItem = {
  key: string;
  label: string;
  icon: string;
};

export const PROFILE_MENU_ITEMS: ProfileMenuItem[] = [
  { key: "poin-pelanggaran", label: "Poin Pelanggaran", icon: "file-document-outline" },
  { key: "syarat-ketentuan", label: "Syarat Ketentuan", icon: "file-document-outline" },
  { key: "tentang-kami", label: "Tentang Kami", icon: "storefront-outline" },
  { key: "kebijakan-privasi", label: "Kebijakan Privasi", icon: "shield-check-outline" },
  { key: "lapor-bug", label: "Lapor Bug & Kirim Masukan", icon: "message-alert-outline" },
];

export function formatRibuan(value: number) {
  return value.toLocaleString("id-ID");
}
