// Satu PIN 6 digit untuk semuanya: dibuat saat login pertama (layar Atur PIN),
// lalu dipakai juga untuk mengonfirmasi transfer di Dompet.
export const ACCOUNT_PIN_LENGTH = 6;

// SEMENTARA: "server" palsu yang menyimpan PIN di memori (hilang saat aplikasi ditutup).
// Ganti dengan API backend. PIN tidak boleh disimpan polos di perangkat.
let savedPin: string | null = null;

// PIN contoh kalau belum ada PIN tersimpan (mis. login dilewati lewat REQUIRE_LOGIN = false).
const DEV_FALLBACK_PIN = "123456";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// SEMENTARA: belum benar-benar menyimpan ke server, hanya mensimulasikan jeda jaringan.
export async function saveAccountPin(pin: string): Promise<boolean> {
  await delay(500);
  if (pin.length !== ACCOUNT_PIN_LENGTH) return false;
  savedPin = pin;
  return true;
}

export async function verifyPin(pin: string): Promise<boolean> {
  await delay(500);
  return pin === (savedPin ?? DEV_FALLBACK_PIN);
}
