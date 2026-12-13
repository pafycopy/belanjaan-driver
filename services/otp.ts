// SEMENTARA: OTP dummy "582736" dan tidak benar-benar mengirim SMS.
// Ganti isi fungsi di bawah dengan pemanggilan API backend saat sudah tersedia.

export const OTP_LENGTH = 6;
export const RESEND_SECONDS = 60;

const MOCK_OTP = "582736";

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Memicu pengiriman kode OTP ke nomor yang diberikan.
export async function requestOtp(phone: string): Promise<{ sentTo: string }> {
  await delay(600);
  return { sentTo: phone };
}

// Mengecek apakah kode yang diketik pengguna cocok dengan yang dikirim.
export async function verifyOtp(phone: string, code: string): Promise<boolean> {
  await delay(500);
  return code === MOCK_OTP;
}
