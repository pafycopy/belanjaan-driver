import { DRIVER_PROFILE, type DriverProfile } from "../constants/profile";
import { useRegisterStore } from "../store/registerStore";

// "81234567890" -> "0812-3456-7890"
function formatPhone(digits: string) {
  return `0${digits}`.replace(/(\d{4})(?=\d)/g, "$1-");
}

// "31/12/2027" -> "2027"
function yearOf(date?: string) {
  return date && date.length >= 4 ? date.slice(-4) : "-";
}

// Profil driver untuk halaman Profil.
// Kalau driver mendaftar lewat alur registrasi, datanya diambil dari sana.
// Kalau belum ada data pendaftaran (mis. login akun lama), SEMENTARA memakai data contoh
// sampai backend menyediakan profil asli.
export function useDriverProfile(): DriverProfile {
  const personal = useRegisterStore((state) => state.personal);
  const vehicle = useRegisterStore((state) => state.vehicle);
  const sim = useRegisterStore((state) => state.sim);
  const revision = useRegisterStore((state) => state.revision);
  const reviewStatus = useRegisterStore((state) => state.reviewStatus);

  if (!personal.fullName) return DRIVER_PROFILE;

  const approved = reviewStatus === "approved";
  const vehicleName = [`${vehicle.brand} ${vehicle.model}`.trim(), vehicle.color ? `(${vehicle.color})` : ""]
    .filter(Boolean)
    .join(" ");

  return {
    name: personal.fullName,
    phone: formatPhone(personal.phone),
    phoneActive: true,
    vehicle: { name: vehicleName || "-", plate: vehicle.plate || "-" },
    simStatus: { label: "SIM C Driver", verified: approved, expiryYear: yearOf(revision?.simExpiry ?? sim.simExpiry) },
    taxStatus: { label: "Pajak / STNK", active: approved, expiryYear: yearOf(revision?.taxExpiry) },
    // Driver baru belum punya riwayat
    rating: 0,
    ratingCount: 0,
    successDeliveries: 0,
  };
}
