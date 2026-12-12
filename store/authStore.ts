import { create } from "zustand";
import { REQUIRE_LOGIN } from "../constants/config";

// Status masuk driver. SEMENTARA hanya di memori (hilang saat aplikasi ditutup).
// Nanti diisi token dari backend dan disimpan di SecureStore.
type AuthState = {
  isLoggedIn: boolean;
  login: () => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  isLoggedIn: !REQUIRE_LOGIN,
  login: () => set({ isLoggedIn: true }),
  logout: () => set({ isLoggedIn: false }),
}));
