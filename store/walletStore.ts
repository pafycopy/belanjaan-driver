import { create } from "zustand";
import { SEED_TRANSACTIONS, WALLET, type WalletTransaction } from "../constants/wallet";

// Satu sumber kebenaran untuk saldo dan riwayat transaksi di semua layar Dompet.
// SEMENTARA hanya di memori (hilang saat app ditutup). Nanti diganti data dari API.
type WalletState = {
  balance: number;
  transactions: WalletTransaction[]; // terbaru di urutan pertama
  addTransaction: (tx: Omit<WalletTransaction, "createdAt">) => void;
  recordTopUp: (input: { id: string; amount: number }) => void;
  recordCommission: (input: { id: string; amount: number; orderCode: string }) => void;
  recordTransfer: (input: { id: string; amount: number; recipient: string }) => boolean;
};

export const useWalletStore = create<WalletState>((set, get) => ({
  balance: WALLET.balance,
  transactions: [...SEED_TRANSACTIONS].sort((a, b) => b.createdAt - a.createdAt),

  // Transaksi dengan id yang sama diabaikan, jadi aman kalau terpanggil dua kali
  addTransaction: (tx) => {
    if (get().transactions.some((item) => item.id === tx.id)) return;
    set((state) => ({
      balance: state.balance + tx.amount,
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
    if (amount <= 0 || amount > get().balance) return false;
    get().addTransaction({
      id,
      title: `Transfer ke ${recipient}`,
      amount: -amount,
      kind: "transfer",
      status: "success",
    });
    return true;
  },
}));
