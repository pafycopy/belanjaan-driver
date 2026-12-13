// SEMENTARA: PIN contoh "1234". Ganti dengan verifikasi PIN ke API backend.
const MOCK_PIN = "1234";

export async function verifyPin(pin: string): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return pin === MOCK_PIN;
}

// Panjang PIN keamanan akun saat login pertama kali (berbeda dari PIN transfer di atas).
export const ACCOUNT_PIN_LENGTH = 6;

// SEMENTARA: belum benar-benar menyimpan ke server, hanya mensimulasikan jeda jaringan.
export async function saveAccountPin(pin: string): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return pin.length === ACCOUNT_PIN_LENGTH;
}
