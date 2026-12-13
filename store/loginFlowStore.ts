import { create } from "zustand";

// Data sementara selama alur login -> verifikasi OTP -> atur PIN.
// SEMENTARA hanya di memori (hilang saat aplikasi ditutup), sama seperti authStore.
type LoginFlowState = {
  phone: string; // nomor HP tanpa +62, mis. "81234567890"
  pendingPin: string; // PIN yang baru saja diketik di layar "Atur PIN", menunggu konfirmasi
  setPhone: (phone: string) => void;
  setPendingPin: (pin: string) => void;
  reset: () => void;
};

export const useLoginFlowStore = create<LoginFlowState>((set) => ({
  phone: "",
  pendingPin: "",
  setPhone: (phone) => set({ phone }),
  setPendingPin: (pin) => set({ pendingPin: pin }),
  reset: () => set({ phone: "", pendingPin: "" }),
}));
