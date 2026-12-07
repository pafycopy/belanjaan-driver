// SEMENTARA: PIN contoh "1234". Ganti dengan verifikasi PIN ke API backend.
const MOCK_PIN = "1234";

export async function verifyPin(pin: string): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return pin === MOCK_PIN;
}
