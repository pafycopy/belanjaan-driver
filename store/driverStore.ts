import { create } from "zustand";

export type GpsStatus = "checking" | "ready" | "off" | "denied";

// Satu sumber kebenaran untuk tampilan menu Pesanan.
// Toggle ON/OFF di header langsung menentukan status pengantaran — tidak ada
// status "offline" terpisah dan tidak ada tombol "siap menerima tugas" lagi.
export type DriverMode = "gps-problem" | "not-ready" | "standby";

type DriverState = {
  isOnline: boolean; // toggle ON/OFF di header: ON = standby menunggu pesanan
  gpsStatus: GpsStatus;
  setOnline: (value: boolean) => void;
  setGpsStatus: (status: GpsStatus) => void;
};

export const useDriverStore = create<DriverState>((set) => ({
  isOnline: false,
  gpsStatus: "checking",

  setOnline: (value) => set({ isOnline: value }),

  setGpsStatus: (gpsStatus) => set({ gpsStatus }),
}));

export const selectDriverMode = (state: DriverState): DriverMode => {
  if (state.gpsStatus !== "ready") return "gps-problem";
  return state.isOnline ? "standby" : "not-ready";
};
