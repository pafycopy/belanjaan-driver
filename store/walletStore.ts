import { create } from "zustand";
import { useIsNewAccount, isNewAccount } from "../hooks/useIsNewAccount";
import { SEED_TRANSACTIONS, WALLET, type WalletTransaction } from "../constants/wallet";

// Saldo dan riwayat transaksi untuk semua layar Dompet.
// Store ini hanya menyimpan perubahan yang terjadi di aplikasi (komisi, isi saldo, transfer).
// Data dasarnya: akun lama = data contoh (WALLET + SEED_TRANSACTIONS), akun baru = saldo 0 tanpa transaksi.
// SEMENTARA hanya di memori (hilang saat app ditutup). Nanti diganti data dari API.
type WalletState = {
  balanceDelta: number; // total perubahan saldo sejak aplikasi dibuka
  transactions: WalletTransaction[]; // hanya transaksi baru, terbaru di urutan pertama
  addTransaction: (tx: Omit<WalletTransaction, "createdAt">) => void;
  recordTopUp: (input: { id: string; amount: number }) => void;
  recordCommission: (input: { id: string; amount: number; orderCode: string }) => void;
  recordTransfer: (input: { id: string; amount: number; recipient: string }) => boolean;
  reset: () => void;
};

const SORTED_SEED = [...SEED_TRANSACTIONS].sort((a, b) => b.createdAt - a.createdAt);

export const useWalletStore = create<WalletState>((set, get) => ({
  balanceDelta: 0,
  transactions: [],

  // Transaksi dengan id yang sama diabaikan, jadi aman kalau terpanggil dua kali
  addTransaction: (tx) => {
    if (get().transactions.some((item) => item.id === tx.id)) return;
    set((state) => ({
      balanceDelta: state.balanceDelta + tx.amount,
      transactions: [{ ...tx, createdAt: Date.now() }, ...state.transactions],
    }));
  },

  // Komisi pengantaran (ongkir + bonus) masuk ke saldo saat pesanan selesai
  recordCommission: ({ id, amount, orderCode }) => {
    if (amount <= 0) return;
    get().addTransaction({
      id,
      title: `Komisi Pengantaran ${orderCode}`,
      amount,
      kind: "commission",
      status: "success",
    });
  },

  recordTopUp: ({ id, amount }) =>
    get().addTransaction({ id, title: "Isi Saldo", amount, kind: "topup", status: "success" }),

  // Mengembalikan false kalau saldo tidak cukup
  recordTransfer: ({ id, amount, recipient }) => {
    if (amount <= 0 || amount > getWalletBalance()) return false;
    get().addTransaction({
      id,
      title: `Transfer ke ${recipient}`,
      amount: -amount,
      kind: "transfer",
      status: "success",
    });
    return true;
  },

  reset: () => set({ balanceDelta: 0, transactions: [] }),
}));

// Saldo sekarang di luar komponen (mis. dicatat saat layar dibuka)
export function getWalletBalance(): number {
  const base = isNewAccount() ? 0 : WALLET.balance;
  return base + useWalletStore.getState().balanceDelta;
}

// Saldo sekarang untuk komponen
export function useWalletBalance(): number {
  const isNew = useIsNewAccount();
  const delta = useWalletStore((state) => state.balanceDelta);
  return (isNew ? 0 : WALLET.balance) + delta;
}

// Riwayat transaksi, terbaru di atas. Akun baru hanya berisi transaksi yang terjadi di aplikasi.
export function useWalletTransactions(): WalletTransaction[] {
  const isNew = useIsNewAccount();
  const added = useWalletStore((state) => state.transactions);
  return isNew ? added : [...added, ...SORTED_SEED];
}
