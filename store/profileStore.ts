import { create } from "zustand";

// Data profil yang boleh diubah driver lewat layar Edit Profil / Edit Kendaraan.
export type EditableVehicle = {
  brand: string;
  model: string;
  color: string;
  plate: string; // "B 4821 TZF"
  year: string; // "2022"
};

export type EditableProfile = {
  name: string;
  phone: string; // angka saja tanpa 0 / +62 di depan, mis. "81298432211"
  avatarUri: string | null;
  vehicle: EditableVehicle;
};

// Data SIM C yang disetujui admin (dipakai saat pengajuan perubahan SIM disetujui).
export type ConfirmedSim = {
  simNumber: string; // 12 digit
  simExpiry: string; // "DD/MM/YYYY"
  simPhotoUri: string;
};

// Pengajuan perubahan SIM C yang menunggu diperiksa admin.
export type PendingSimUpdate = ConfirmedSim & {
  ticket: string; // "#UPD-SIM-20261213-001"
  submittedAt: string; // ISO
};

// Data tahun kendaraan + foto STNK yang disetujui admin.
export type ConfirmedVehicleYear = {
  year: string; // "2022"
  stnkPhotoUri: string;
};

// Pengajuan perubahan tahun kendaraan (dengan foto STNK pembuktian) yang menunggu diperiksa admin.
export type PendingVehicleYearUpdate = ConfirmedVehicleYear & {
  ticket: string; // "#UPD-THN-20261213-001"
  submittedAt: string; // ISO
};

function makeTicket(prefix: string) {
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  // SEMENTARA: nomor urut selalu 001, nanti nomor tiket asli dibuatkan backend
  return `#${prefix}-${day}-001`;
}

// Perubahan yang disimpan di atas data dasar (data pendaftaran atau data contoh).
// SEMENTARA hanya di memori. Nanti dikirim ke backend.
type ProfileState = {
  edits: Partial<Omit<EditableProfile, "vehicle">> & { vehicle?: EditableVehicle };
  // Pengajuan SIM C / tahun kendaraan yang sedang menunggu verifikasi admin.
  // Data lama (confirmedSim / confirmedVehicleYear, atau data pendaftaran) tetap tampil
  // ke driver sebagai "status saat ini" sampai admin menyetujui pengajuan.
  pendingSim: PendingSimUpdate | null;
  pendingVehicleYear: PendingVehicleYearUpdate | null;
  confirmedSim: ConfirmedSim | null;
  confirmedVehicleYear: ConfirmedVehicleYear | null;
  saveProfile: (data: Pick<EditableProfile, "name" | "phone" | "avatarUri">) => void;
  saveVehicle: (vehicle: EditableVehicle) => void;
  // Ajukan perubahan data SIM C. Status langsung "menunggu verifikasi" sampai admin memutuskan.
  submitSimUpdate: (data: ConfirmedSim) => void;
  // Ajukan perubahan tahun kendaraan + foto STNK terbaru.
  submitVehicleYearUpdate: (data: ConfirmedVehicleYear) => void;
  // Dipanggil setelah backend menyatakan pengajuan SIM disetujui / ditolak admin.
  resolveSimUpdate: (approved: boolean) => void;
  // Dipanggil setelah backend menyatakan pengajuan tahun kendaraan disetujui / ditolak admin.
  resolveVehicleYearUpdate: (approved: boolean) => void;
  reset: () => void;
};

export const useProfileStore = create<ProfileState>((set) => ({
  edits: {},
  pendingSim: null,
  pendingVehicleYear: null,
  confirmedSim: null,
  confirmedVehicleYear: null,
  saveProfile: (data) => set((state) => ({ edits: { ...state.edits, ...data } })),
  saveVehicle: (vehicle) => set((state) => ({ edits: { ...state.edits, vehicle } })),
  submitSimUpdate: (data) =>
    set({ pendingSim: { ...data, ticket: makeTicket("UPD-SIM"), submittedAt: new Date().toISOString() } }),
  submitVehicleYearUpdate: (data) =>
    set({ pendingVehicleYear: { ...data, ticket: makeTicket("UPD-THN"), submittedAt: new Date().toISOString() } }),
  resolveSimUpdate: (approved) =>
    set((state) => {
      if (!state.pendingSim) return state;
      const { simNumber, simExpiry, simPhotoUri } = state.pendingSim;
      return {
        pendingSim: null,
        confirmedSim: approved ? { simNumber, simExpiry, simPhotoUri } : state.confirmedSim,
      };
    }),
  resolveVehicleYearUpdate: (approved) =>
    set((state) => {
      if (!state.pendingVehicleYear) return state;
      const { year, stnkPhotoUri } = state.pendingVehicleYear;
      return {
        pendingVehicleYear: null,
        confirmedVehicleYear: approved ? { year, stnkPhotoUri } : state.confirmedVehicleYear,
      };
    }),
  reset: () =>
    set({ edits: {}, pendingSim: null, pendingVehicleYear: null, confirmedSim: null, confirmedVehicleYear: null }),
}));
