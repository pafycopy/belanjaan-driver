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

// Perubahan yang disimpan di atas data dasar (data pendaftaran atau data contoh).
// SEMENTARA hanya di memori. Nanti dikirim ke backend.
type ProfileState = {
  edits: Partial<Omit<EditableProfile, "vehicle">> & { vehicle?: EditableVehicle };
  saveProfile: (data: Pick<EditableProfile, "name" | "phone" | "avatarUri">) => void;
  saveVehicle: (vehicle: EditableVehicle) => void;
  reset: () => void;
};

export const useProfileStore = create<ProfileState>((set) => ({
  edits: {},
  saveProfile: (data) => set((state) => ({ edits: { ...state.edits, ...data } })),
  saveVehicle: (vehicle) => set((state) => ({ edits: { ...state.edits, vehicle } })),
  reset: () => set({ edits: {} }),
}));
