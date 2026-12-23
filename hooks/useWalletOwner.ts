import { WALLET } from "../constants/wallet";
import { useIsNewAccount } from "./useIsNewAccount";
import { useEditableProfile } from "./useDriverProfile";
import { useRegisterStore } from "../store/registerStore";

// "Budi Santoso" -> "Budi S."
function shortName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return parts[0] ?? "";
  return `${parts[0]} ${parts[1][0].toUpperCase()}.`;
}

// Nama pemilik dompet dan rekening utama untuk layar Dompet / Isi Saldo.
export function useWalletOwner(): { ownerName: string; mainAccount: string } {
  const isNew = useIsNewAccount();
  const name = useEditableProfile().name;
  const bankAccount = useRegisterStore((state) => state.personal.bankAccount);

  if (!isNew) return { ownerName: name || WALLET.ownerName, mainAccount: WALLET.mainAccount };

  const last4 = bankAccount.slice(-4);
  return {
    ownerName: name || "-",
    mainAccount: last4 ? `•••• ${last4} (${shortName(name)})` : "Belum diatur",
  };
}
