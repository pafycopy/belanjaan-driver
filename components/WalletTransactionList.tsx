import { ComponentProps } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/colors";
import {
  FILTER_LABELS,
  formatSignedRp,
  formatTransactionTime,
  type TransactionFilter,
  type TransactionKind,
  type TransactionStatus,
  type WalletTransaction,
} from "../constants/wallet";
import { fonts } from "../constants/typography";
import { useWalletStore } from "../store/walletStore";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

const KIND_STYLE: Record<TransactionKind, { icon: IconName; bg: string; fg: string }> = {
  commission: { icon: "moped", bg: colors.successBg, fg: colors.successText },
  payment: { icon: "arrow-bottom-left", bg: colors.successBg, fg: colors.successText },
  transfer: { icon: "arrow-top-right", bg: "#fee2e2", fg: colors.danger },
  refund: { icon: "arrow-top-right", bg: "#fee2e2", fg: colors.danger },
  withdraw: { icon: "plus", bg: colors.successBg, fg: colors.successText },
  topup: { icon: "credit-card-plus-outline", bg: colors.warningBg, fg: colors.warningText },
};

const STATUS_STYLE: Record<TransactionStatus, { label: string; color: string }> = {
  success: { label: "Berhasil", color: colors.primary },
  received: { label: "Diterima", color: colors.warning },
};

const FILTER_ORDER: TransactionFilter[] = ["all", "in", "out"];

type Props = {
  filter: TransactionFilter;
  onFilterChange: (filter: TransactionFilter) => void;
};

function matchesFilter(item: WalletTransaction, filter: TransactionFilter) {
  if (filter === "in") return item.amount > 0;
  if (filter === "out") return item.amount < 0;
  return true;
}

export default function WalletTransactionList({ filter, onFilterChange }: Props) {
  const transactions = useWalletStore((state) => state.transactions);
  const items = transactions.filter((item) => matchesFilter(item, filter));

  const nextFilter = () => {
    const next = FILTER_ORDER[(FILTER_ORDER.indexOf(filter) + 1) % FILTER_ORDER.length];
    onFilterChange(next);
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <MaterialCommunityIcons name="receipt-text-outline" size={16} color={colors.primaryDark} />
          <Text style={styles.title}>Transaksi</Text>
        </View>
        <Pressable
          style={styles.filterButton}
          onPress={nextFilter}
          accessibilityRole="button"
          accessibilityLabel={`Filter transaksi: ${FILTER_LABELS[filter]}`}
        >
          <Text style={styles.filterText}>{filter === "all" ? "Filter" : FILTER_LABELS[filter]}</Text>
          <MaterialCommunityIcons name="filter" size={16} color={colors.primary} />
        </Pressable>
      </View>

      {items.length === 0 ? (
        <Text style={styles.empty}>Belum ada transaksi.</Text>
      ) : (
        items.map((item) => {
          const kind = KIND_STYLE[item.kind];
          const status = STATUS_STYLE[item.status];
          const isIncome = item.amount > 0;

          return (
            <View key={item.id} style={styles.row}>
              <View style={[styles.icon, { backgroundColor: kind.bg }]}>
                <MaterialCommunityIcons name={kind.icon} size={18} color={kind.fg} />
              </View>
              <View style={styles.copy}>
                <Text style={styles.rowTitle}>{item.title}</Text>
                <Text style={styles.rowTime}>{formatTransactionTime(item.createdAt)}</Text>
              </View>
              <View style={styles.right}>
                <Text style={[styles.amount, { color: isIncome ? colors.primary : colors.danger }]}>
                  {formatSignedRp(item.amount)}
                </Text>
                <View style={styles.statusRow}>
                  <View style={[styles.dot, { backgroundColor: status.color }]} />
                  <Text style={[styles.status, { color: status.color }]}>{status.label}</Text>
                </View>
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 8 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  title: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 14 },
  filterButton: { flexDirection: "row", alignItems: "center", gap: 3 },
  filterText: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 12 },
  empty: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 12, textAlign: "center", paddingVertical: 20 },
  row: { backgroundColor: colors.surface, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 10 },
  icon: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  copy: { flex: 1 },
  rowTitle: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 12 },
  rowTime: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 10 },
  right: { alignItems: "flex-end" },
  amount: { fontFamily: fonts.semiBold, fontSize: 12 },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  status: { fontFamily: fonts.medium, fontSize: 9 },
});
