import { create } from "zustand";

export type Gender = "male" | "female";

// Data pendaftaran driver, diisi bertahap (4 langkah). Langkah SIM belum dibuat.
export type PersonalData = {
  fullName: string;
  email: string;
  phone: string; // angka saja tanpa 0 / +62 di depan, mis. "81234567890"
  bankAccount: string;
  gender: Gender | null;
  birthDate: string; // "DD/MM/YYYY"
  address: string;
  region: string;
};

// Langkah 2: dokumen identitas
export type IdentityData = {
  nik: string; // 16 digit
  ktpUri: string | null; // foto e-KTP
  selfieUri: string | null; // selfie verifikasi wajah
};

// Langkah 3: kendaraan
export type VehicleData = {
  brand: string;
  model: string;
  plate: string; // "B 4821 TXX"
  color: string;
  year: string; // "2021"
  vehiclePhotoUri: string | null; // foto motor tampak samping-depan
  stnkPhotoUri: string | null; // foto STNK aktif
};

type RegisterState = {
  personal: PersonalData;
  identity: IdentityData;
  vehicle: VehicleData;
  submittedAt: string | null; // ISO, waktu pendaftaran dikirim
  setPersonal: (data: PersonalData) => void;
  setIdentity: (data: IdentityData) => void;
  setVehicle: (data: VehicleData) => void;
  markSubmitted: () => void;
  reset: () => void;
};

const EMPTY: PersonalData = {
  fullName: "",
  email: "",
  phone: "",
  bankAccount: "",
  gender: null,
  birthDate: "",
  address: "",
  region: "",
};

const EMPTY_IDENTITY: IdentityData = { nik: "", ktpUri: null, selfieUri: null };

const EMPTY_VEHICLE: VehicleData = {
  brand: "",
  model: "",
  plate: "",
  color: "",
  year: "",
  vehiclePhotoUri: null,
  stnkPhotoUri: null,
};

export const useRegisterStore = create<RegisterState>((set) => ({
  personal: EMPTY,
  identity: EMPTY_IDENTITY,
  vehicle: EMPTY_VEHICLE,
  submittedAt: null,
  setPersonal: (personal) => set({ personal }),
  setIdentity: (identity) => set({ identity }),
  setVehicle: (vehicle) => set({ vehicle }),
  markSubmitted: () => set({ submittedAt: new Date().toISOString() }),
  reset: () => set({ personal: EMPTY, identity: EMPTY_IDENTITY, vehicle: EMPTY_VEHICLE, submittedAt: null }),
}));
