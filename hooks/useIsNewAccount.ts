import { useRegisterStore } from "../store/registerStore";

// Akun baru = driver yang baru mendaftar lewat aplikasi (ada data pendaftaran).
// Akun baru tidak punya riwayat pesanan, pendapatan, maupun transaksi dompet sama sekali.
// Akun lama (login tanpa pendaftaran) masih memakai data contoh sampai backend tersedia.
export function isNewAccount(): boolean {
  return !!useRegisterStore.getState().personal.fullName;
}

export function useIsNewAccount(): boolean {
  return useRegisterStore((state) => !!state.personal.fullName);
}
