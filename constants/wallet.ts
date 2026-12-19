export type TransactionKind = "payment" | "refund" | "withdraw" | "topup" | "transfer" | "commission";
export type TransactionStatus = "success" | "received";
export type TransactionFilter = "all" | "in" | "out";

export type WalletTransaction = {
  id: string;
  title: string;
  createdAt: number; // timestamp (ms)
  amount: number; // positif = masuk, negatif = keluar
  kind: TransactionKind;
  status: TransactionStatus;
};

export type Bank = {
  id: string;
  name: string;
  label: string;
  fullName: string;
  color: string;
};

// Data contoh sampai API dompet tersedia.
export const WALLET = {
  balance: 342_500,
  mainAccount: "BCA •••• 8821 (Budi S.)",
  ownerName: "Budi Santoso",
} as const;

// SEMENTARA: nomor VA dan ID transaksi nanti datang dari API top up.
export const MOCK_VA_NUMBER = "8271 0812 8899 7712";

export const PAYMENT_METHOD_LABEL: Record<string, string> = {
  bca: "BCA Virtual Account",
  qris: "QRIS",
};

function seedDate(daysAgo: number, hour: number, minute: number): number {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date.getTime();
}

// Riwayat awal (data contoh). Transaksi baru ditambahkan lewat store/walletStore.ts.
export const SEED_TRANSACTIONS: WalletTransaction[] = [
  { id: "t1", title: "Pembayaran", createdAt: seedDate(0, 6, 15), amount: 87_500, kind: "payment", status: "success" },
  { id: "t2", title: "Dana dikembalikan", createdAt: seedDate(1, 14, 30), amount: -150_000, kind: "refund", status: "success" },
  { id: "t3", title: "Pencairan transfer", createdAt: seedDate(46, 16, 0), amount: 100_000, kind: "withdraw", status: "success" },
  { id: "t4", title: "Isi Saldo", createdAt: seedDate(46, 9, 0), amount: 50_000, kind: "topup", status: "received" },
];

export const FILTER_LABELS: Record<TransactionFilter, string> = {
  all: "Semua",
  in: "Masuk",
  out: "Keluar",
};

export const TOPUP_AMOUNTS = [10_000, 20_000, 50_000, 100_000, 500_000, 1_000_000];

export const TOPUP_METHODS = [
  { id: "bca", label: "BCA Transfer" },
  { id: "qris", label: "QRIS", subtitle: "GoPay, ShopeePay, OVO, Dana" },
] as const;

export type TopUpMethodId = (typeof TOPUP_METHODS)[number]["id"];

export const BANKS: Bank[] = [
  { id: "bca", name: "BCA", label: "Bank BCA", fullName: "Bank Central Asia (BCA)", color: "#0060af" },
  { id: "bri", name: "BRI", label: "Bank BRI", fullName: "Bank Rakyat Indonesia (BRI)", color: "#00529c" },
  { id: "mandiri", name: "Mandiri", label: "Mandiri", fullName: "Bank Mandiri", color: "#003d79" },
  { id: "bni", name: "BNI", label: "BNI", fullName: "Bank Negara Indonesia (BNI)", color: "#f15a23" },
];

export const TRANSFER_QUICK_AMOUNTS = [25_000, 50_000, 100_000, 150_000, 250_000, 500_000];
export const MIN_TRANSFER = 10_000;
export const MIN_TOPUP = 10_000;
export const ACCOUNT_NUMBER_MIN_LENGTH = 10;
export const ACCOUNT_NUMBER_MAX_LENGTH = 16;

export function formatRp(value: number): string {
  return `Rp ${value.toLocaleString("id-ID")}`;
}

export function formatSignedRp(value: number): string {
  return `${value < 0 ? "-" : "+"}${formatRp(Math.abs(value))}`;
}

export function formatShortRp(value: number): string {
  return value >= 1_000_000 && value % 1_000_000 === 0
    ? `Rp ${value / 1_000_000}jt`
    : `Rp ${value / 1_000}rb`;
}

export function makeMockTransferId(bankId: string, date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const day = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
  const unique = String(date.getTime()).slice(-4); // SEMENTARA: ID asli dari API
  return `TRF-${bankId.toUpperCase()}-${day}-${unique}`;
}

// 5410982312 -> 5410 9823 12
export function formatAccountNumberSpaced(digits: string): string {
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

// 5410982312 -> 5410-9823-12
export function formatAccountNumber(digits: string): string {
  return digits.replace(/(\d{4})(?=\d)/g, "$1-");
}

export function onlyDigits(text: string): string {
  return text.replace(/\D/g, "");
}

const MONTHS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

// 7 Des 2026, 16.52 WIB
export function formatDateTimeId(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getDate()} ${MONTHS_ID[date.getMonth()]} ${date.getFullYear()}, ${pad(date.getHours())}.${pad(date.getMinutes())} WIB`;
}

export function makeMockTransactionId(method: string, date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const day = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
  const unique = String(date.getTime()).slice(-4); // SEMENTARA: ID asli dari API
  return `TOP-${method.toUpperCase()}-${day}-${unique}`;
}

// "Hari ini, 06:15 WIB" / "Kemarin, 14:30 WIB" / "22 Okt, 16:00 WIB"
export function formatTransactionTime(timestamp: number, now: Date = new Date()): string {
  const date = new Date(timestamp);
  const pad = (n: number) => String(n).padStart(2, "0");
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())} WIB`;
  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const dayDiff = Math.round((startOf(now) - startOf(date)) / 86_400_000);
  if (dayDiff === 0) return `Hari ini, ${time}`;
  if (dayDiff === 1) return `Kemarin, ${time}`;
  return `${date.getDate()} ${MONTHS_ID[date.getMonth()]}, ${time}`;
}
