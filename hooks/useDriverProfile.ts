import { DRIVER_PROFILE, type DriverProfile } from "../constants/profile";
import { useIncomeStore } from "../store/incomeStore";
import { useProfileStore, type EditableProfile } from "../store/profileStore";
import { useRegisterStore } from "../store/registerStore";

// "81234567890" -> "0812-3456-7890"
export function formatPhone(digits: string) {
  return `0${digits}`.replace(/(\d{4})(?=\d)/g, "$1-");
}

// "31/12/2027" -> "2027"
function yearOf(date?: string) {
  return date && date.length >= 4 ? date.slice(-4) : "-";
}

// Data dasar kalau belum ada data pendaftaran (mis. login akun lama).
// SEMENTARA data contoh, sampai backend menyediakan profil asli.
const MOCK_EDITABLE: EditableProfile = {
  name: "Budi Santoso",
  phone: "81298432211",
  avatarUri: null,
  vehicle: { brand: "Honda", model: "Vario 160 CBS", color: "Hitam", plate: "B 4821 TZF", year: "2022" },
};

// Data profil yang bisa diedit: dasar (pendaftaran atau contoh) + perubahan dari layar edit.
export function useEditableProfile(): EditableProfile {
  const personal = useRegisterStore((state) => state.personal);
  const vehicle = useRegisterStore((state) => state.vehicle);
  const edits = useProfileStore((state) => state.edits);

  const base: EditableProfile = personal.fullName
    ? {
        name: personal.fullName,
        phone: personal.phone,
        avatarUri: null,
        vehicle: { brand: vehicle.brand, model: vehicle.model, color: vehicle.color, plate: vehicle.plate, year: vehicle.year },
      }
    : MOCK_EDITABLE;

  return {
    name: edits.name ?? base.name,
    phone: edits.phone ?? base.phone,
    avatarUri: edits.avatarUri !== undefined ? edits.avatarUri : base.avatarUri,
    vehicle: edits.vehicle ?? base.vehicle,
  };
}

// Profil driver untuk halaman Profil.
export function useDriverProfile(): DriverProfile {
  const editable = useEditableProfile();
  const registered = useRegisterStore((state) => !!state.personal.fullName);
  const sim = useRegisterStore((state) => state.sim);
  const revision = useRegisterStore((state) => state.revision);
  const reviewStatus = useRegisterStore((state) => state.reviewStatus);
  const pendingSim = useProfileStore((state) => state.pendingSim);
  const pendingVehicleYear = useProfileStore((state) => state.pendingVehicleYear);
  const confirmedSim = useProfileStore((state) => state.confirmedSim);
  const confirmedVehicleYear = useProfileStore((state) => state.confirmedVehicleYear);
  // Pesanan yang selesai di aplikasi ini menambah angka "Pengantaran Sukses"
  const addedDeliveries = useIncomeStore((state) => state.addedDeliveries);

  const v = editable.vehicle;
  const vehicleName =
    [`${v.brand} ${v.model}`.trim(), v.color ? `(${v.color})` : ""].filter(Boolean).join(" ") || "-";

  // Selama pengajuan perubahan belum diputuskan admin, data lama (disetujui / dari pendaftaran)
  // yang tetap tampil ke driver — hanya ditandai lencana "Menunggu Verifikasi".
  const currentYear = confirmedVehicleYear?.year ?? v.year;

  const common = {
    name: editable.name,
    phone: formatPhone(editable.phone),
    phoneActive: true,
    avatarUrl: editable.avatarUri ?? undefined,
    vehicle: { name: vehicleName, plate: v.plate || "-" },
    vehicleYear: currentYear || "-",
    vehicleYearPending: !!pendingVehicleYear,
  };

  if (!registered) {
    return {
      ...DRIVER_PROFILE,
      ...common,
      simStatus: { ...DRIVER_PROFILE.simStatus, pending: !!pendingSim },
      successDeliveries: DRIVER_PROFILE.successDeliveries + addedDeliveries,
    };
  }

  const simNumber = confirmedSim?.simNumber ?? sim.simNumber;
  const simExpiry = confirmedSim?.simExpiry ?? revision?.simExpiry ?? sim.simExpiry;

  return {
    ...common,
    simStatus: {
      label: "SIM C Driver",
      verified: !!confirmedSim || reviewStatus === "approved",
      expiryYear: yearOf(simExpiry),
      pending: !!pendingSim,
    },
    // Driver baru belum punya riwayat
    rating: 0,
    ratingCount: 0,
    successDeliveries: addedDeliveries,
  };
}

// Dipakai layar "Perbarui SIM C" / "Perbarui Tahun Kendaraan" untuk menampilkan data saat ini
// sebagai nilai awal form, dan status pengajuan yang sedang berjalan (kalau ada).
export function useVehicleVerification() {
  const sim = useRegisterStore((state) => state.sim);
  const revision = useRegisterStore((state) => state.revision);
  const registerVehicle = useRegisterStore((state) => state.vehicle);
  const vehicle = useEditableProfile().vehicle;
  const pendingSim = useProfileStore((state) => state.pendingSim);
  const pendingVehicleYear = useProfileStore((state) => state.pendingVehicleYear);
  const confirmedSim = useProfileStore((state) => state.confirmedSim);
  const confirmedVehicleYear = useProfileStore((state) => state.confirmedVehicleYear);

  return {
    currentSim: {
      simNumber: confirmedSim?.simNumber ?? sim.simNumber,
      simExpiry: confirmedSim?.simExpiry ?? revision?.simExpiry ?? sim.simExpiry,
      simPhotoUri: confirmedSim?.simPhotoUri ?? revision?.simPhotoUri ?? sim.simPhotoUri,
    },
    pendingSim,
    currentVehicleYear: confirmedVehicleYear?.year ?? vehicle.year,
    currentStnkPhotoUri: confirmedVehicleYear?.stnkPhotoUri ?? registerVehicle.stnkPhotoUri,
    pendingVehicleYear,
  };
}
