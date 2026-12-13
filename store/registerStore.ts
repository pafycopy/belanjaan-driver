import { create } from "zustand";

export type Gender = "male" | "female";

// Data pendaftaran driver, diisi bertahap: data pribadi, KTP, SIM, lalu motor & STNK.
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

// Langkah 3: SIM C
export type SimData = {
  simNumber: string; // 12 digit
  simExpiry: string; // "DD/MM/YYYY"
  simPhotoUri: string | null; // foto fisik SIM C
};

export type ReviewResult = "pending" | "approved" | "rejected";

// Dokumen yang diunggah ulang setelah pendaftaran ditolak admin
export type RevisionData = {
  simPhotoUri: string;
  simNumber: string; // 16 digit
  simExpiry: string; // "DD/MM/YYYY"
  stnkPhotoUri: string;
  plate: string; // "B 4821 TKV"
  taxExpiry: string; // "DD/MM/YYYY", masa berlaku pajak (SKPD)
};

type RegisterState = {
  personal: PersonalData;
  identity: IdentityData;
  sim: SimData;
  vehicle: VehicleData;
  submittedAt: string | null; // ISO, waktu pendaftaran dikirim
  reviewStatus: ReviewResult; // hasil peninjauan admin
  approvedAt: string | null; // ISO, waktu disetujui admin
  rejectedAt: string | null; // ISO, waktu ditolak admin
  revision: RevisionData | null;
  revisionTicket: string | null; // "#REV-SM-20261213-001"
  revisionSubmittedAt: string | null; // ISO
  setPersonal: (data: PersonalData) => void;
  setIdentity: (data: IdentityData) => void;
  setSim: (data: SimData) => void;
  setVehicle: (data: VehicleData) => void;
  markSubmitted: () => void;
  approve: () => void;
  reject: () => void;
  submitRevision: (data: RevisionData) => void;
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

const EMPTY_SIM: SimData = { simNumber: "", simExpiry: "", simPhotoUri: null };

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
  sim: EMPTY_SIM,
  vehicle: EMPTY_VEHICLE,
  submittedAt: null,
  reviewStatus: "pending",
  approvedAt: null,
  rejectedAt: null,
  revision: null,
  revisionTicket: null,
  revisionSubmittedAt: null,
  setPersonal: (personal) => set({ personal }),
  setIdentity: (identity) => set({ identity }),
  setSim: (sim) => set({ sim }),
  setVehicle: (vehicle) => set({ vehicle }),
  markSubmitted: () => set({ submittedAt: new Date().toISOString() }),
  // Nanti dipanggil setelah backend menyatakan pendaftaran disetujui admin
  approve: () => set({ reviewStatus: "approved", approvedAt: new Date().toISOString() }),
  // Nanti dipanggil setelah backend menyatakan pendaftaran ditolak admin
  reject: () => set({ reviewStatus: "rejected", rejectedAt: new Date().toISOString() }),
  // Dokumen perbaikan terkirim: kembali ke antrean peninjauan
  submitRevision: (data) =>
    set((state) => {
      const now = new Date();
      const day = now.toISOString().slice(0, 10).replace(/-/g, "");
      return {
        revision: data,
        revisionTicket: `#REV-SM-${day}-001`, // SEMENTARA: nomor tiket asli dari backend
        revisionSubmittedAt: now.toISOString(),
        reviewStatus: "pending",
        vehicle: { ...state.vehicle, plate: data.plate, stnkPhotoUri: data.stnkPhotoUri },
      };
    }),
  reset: () => set({ personal: EMPTY, identity: EMPTY_IDENTITY, sim: EMPTY_SIM, vehicle: EMPTY_VEHICLE, submittedAt: null, reviewStatus: "pending", approvedAt: null, rejectedAt: null, revision: null, revisionTicket: null, revisionSubmittedAt: null }),
}));
