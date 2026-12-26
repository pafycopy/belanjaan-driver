import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { formatRupiah } from "../../constants/income";
import type { IncomePeriod } from "../../constants/income";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import { useIncomeHistory } from "../../store/incomeStore";

type Props = { period: IncomePeriod; onPeriodChange: (period: IncomePeriod) => void };

export default function IncomeHistory({ period, onPeriodChange }: Props) {
  const router = useRouter();
  const items = useIncomeHistory(period);

  return (
    <View style={styles.card}>
      <View style={styles.segment}>
        <Pressable
          onPress={() => onPeriodChange("daily")}
          style={[styles.segmentItem, period === "daily" && styles.segmentActive]}
          accessibilityRole="tab"
          accessibilityState={{ selected: period === "daily" }}
        >
          <Text style={[styles.segmentText, period === "daily" && styles.segmentTextActive]}>Harian</Text>
        </Pressable>
        <Pressable
          onPress={() => onPeriodChange("weekly")}
          style={[styles.segmentItem, period === "weekly" && styles.segmentActive]}
          accessibilityRole="tab"
          accessibilityState={{ selected: period === "weekly" }}
        >
          <Text style={[styles.segmentText, period === "weekly" && styles.segmentTextActive]}>Mingguan</Text>
        </Pressable>
      </View>

      <View style={styles.list}>
        {items.length === 0 ? (
          <Text style={styles.empty}>
            {period === "daily" ? "Belum ada riwayat pendapatan harian." : "Belum ada riwayat pendapatan mingguan."}
          </Text>
        ) : null}
        {items.map((item) => (
          <View key={item.id} style={styles.historyItem}>
            <View style={styles.historyCopy}>
              <Text style={styles.date}>{item.dateLabel}</Text>
              <Text style={styles.separator}> • </Text>
              <Text style={styles.orders}>{item.orderCount} Pesanan</Text>
            </View>
            <View style={styles.amountColumn}>
              <Text style={styles.amount}>{formatRupiah(item.amount)}</Text>
              <Pressable
                style={styles.detailButton}
                onPress={() =>
                  router.push({ pathname: "/rincian-pendapatan/[id]", params: { id: item.id } })
                }
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Lihat rincian pendapatan ${item.dateLabel}`}
              >
                <Text style={styles.detailText}>Lihat Rincian</Text>
                <Text style={styles.detailArrow}>›</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 13, padding: 10, gap: 12 },
  segment: { backgroundColor: colors.segmentTrack, borderRadius: 20, padding: 2, flexDirection: "row", minHeight: 36 },
  segmentItem: { flex: 1, alignItems: "center", justifyContent: "center", borderRadius: 18 },
  segmentActive: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.segmentBorder },
  segmentText: { color: colors.textSecondary, fontFamily: fonts.medium, fontSize: 12 },
  segmentTextActive: { color: colors.primaryDark, fontFamily: fonts.semiBold },
  list: { gap: 4 },
  empty: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 12, textAlign: "center", paddingVertical: 24 },
  historyItem: { minHeight: 62, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.divider, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  historyCopy: { flexDirection: "row", alignItems: "center", flexShrink: 1 },
  date: { color: colors.primaryDark, fontFamily: fonts.semiBold, fontSize: 12 },
  separator: { color: colors.textMuted, fontSize: 8 },
  orders: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 10 },
  amountColumn: { alignItems: "flex-end", gap: 2 },
  amount: { color: colors.primaryDark, fontFamily: fonts.medium, fontSize: 20 },
  detailButton: { flexDirection: "row", alignItems: "center", gap: 2 },
  detailText: { color: colors.primaryDark, fontFamily: fonts.medium, fontSize: 10 },
  detailArrow: { color: colors.primaryDark, fontSize: 12, lineHeight: 12 },
});
