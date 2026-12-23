import { MOCK_VIOLATIONS, levelFor, type ViolationLevel, type ViolationRecord } from "../constants/violations";
import { useIsNewAccount } from "./useIsNewAccount";

// Riwayat pelanggaran driver. Akun baru belum punya pelanggaran sama sekali.
export function useViolations(): {
  records: ViolationRecord[];
  totalPoints: number;
  level: ViolationLevel;
} {
  const isNew = useIsNewAccount();
  const records = isNew ? [] : MOCK_VIOLATIONS;
  const totalPoints = records.reduce((sum, item) => sum + item.points, 0);
  return { records, totalPoints, level: levelFor(totalPoints) };
}
