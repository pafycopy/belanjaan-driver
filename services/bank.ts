// SEMENTARA: pengecekan nama pemilik rekening masih data contoh.
// Ganti isi lookupAccountName dengan panggilan API backend nanti.
const MOCK_ACCOUNTS: Record<string, string> = {
  "bca:5410982312": "BUDI SANTOSO",
  "bri:123456789012": "SITI AMINAH",
};

// Mengembalikan nama pemilik rekening, atau null kalau rekening tidak ditemukan.
export async function lookupAccountName(
  bankId: string,
  accountNumber: string
): Promise<string | null> {
  await new Promise((resolve) => setTimeout(resolve, 700));
  return MOCK_ACCOUNTS[`${bankId}:${accountNumber}`] ?? null;
}
