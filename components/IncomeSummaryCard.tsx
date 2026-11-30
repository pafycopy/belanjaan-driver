import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { INCOME_SUMMARY, formatRupiah } from "../constants/income";
import { colors } from "../constants/colors";
import { fonts } from "../constants/typography";

export default function IncomeSummaryCard() {
  const router = useRouter();

  return (
    <View style={styles.card}>
      <View style={styles.dateRow}>
        <View style={styles.dateLabel}>
          <MaterialCommunityIcons name="calendar-month-outline" size={17} color={colors.primaryDark} />
          <Text style={styles.dateText}>{INCOME_SUMMARY.dateLabel}</Text>
        </View>
        <Pressable
          style={styles.historyButton}
          onPress={() => router.push("/riwayat-pesanan")}
          accessibilityRole="button"
          accessibilityLabel="Buka riwayat pesanan"
        >
          <Text style={styles.historyButtonText}>Riwayat Pesanan</Text>
          <MaterialCommunityIcons name="chevron-right" size={15} color={colors.white} />
        </Pressable>
      </View>

      <Text style={styles.helperText}>Total pendapatan hari ini</Text>
      <Text style={styles.total}>{formatRupiah(INCOME_SUMMARY.total)}</Text>

      <View style={styles.actionRow}>
        <View style={styles.textAction}>
          <Text style={styles.actionText}>Rincian Saldo Dompet</Text>
          <MaterialCommunityIcons name="chevron-right" size={17} color={colors.primaryDark} />
        </View>
        <View style={styles.withdrawButton}>
          <MaterialCommunityIcons name="wallet-outline" size={14} color={colors.white} />
          <Text style={styles.withdrawText}>Tarik ke Rekening</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Rincian Pendapatan</Text>
      <View style={styles.breakdown}>
        <View style={styles.breakdownIcon}>
          <MaterialCommunityIcons name="moped" size={17} color={colors.primaryDark} />
        </View>
        <View style={styles.breakdownCopy}>
          <Text style={styles.breakdownTitle}>Biaya Ongkir</Text>
          <Text style={styles.breakdownSubtitle}>10 pengantaran sukses</Text>
        </View>
        <Text style={styles.breakdownAmount}>{formatRupiah(INCOME_SUMMARY.shipping)}</Text>
      </View>
      <View style={styles.breakdown}>
        <View style={[styles.breakdownIcon, styles.bonusIcon]}>
          <MaterialCommunityIcons name="gift-outline" size={17} color={colors.warningText} />
        </View>
        <View style={styles.breakdownCopy}>
          <Text style={styles.breakdownTitle}>Bonus Insentif</Text>
          <Text style={styles.breakdownSubtitle}>-</Text>
        </View>
        <Text style={styles.bonusAmount}>+{formatRupiah(INCOME_SUMMARY.incentive)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 13, padding: 12, gap: 7 },
  dateRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 5 },
  dateLabel: { flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 1 },
  dateText: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 10 },
  historyButton: { backgroundColor: colors.primaryDark, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 4, flexDirection: "row", alignItems: "center", gap: 1 },
  historyButtonText: { color: colors.white, fontFamily: fonts.medium, fontSize: 10 },
  helperText: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 10, marginTop: 1 },
  total: { color: colors.primaryDark, fontFamily: fonts.bold, fontSize: 24, lineHeight: 32, marginBottom: 2 },
  actionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 3, gap: 5 },
  textAction: { flexDirection: "row", alignItems: "center", gap: 2 },
  actionText: { color: colors.primaryDark, fontFamily: fonts.medium, fontSize: 11 },
  withdrawButton: { backgroundColor: colors.primaryDark, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, flexDirection: "row", alignItems: "center", gap: 4 },
  withdrawText: { color: colors.white, fontFamily: fonts.semiBold, fontSize: 10 },
  sectionTitle: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 16, marginTop: 1, marginBottom: 1 },
  breakdown: { backgroundColor: colors.incomeTint, borderRadius: 8, minHeight: 39, paddingHorizontal: 8, paddingVertical: 5, flexDirection: "row", alignItems: "center", gap: 7 },
  breakdownIcon: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.successBg, alignItems: "center", justifyContent: "center" },
  bonusIcon: { backgroundColor: colors.warningBg },
  breakdownCopy: { flex: 1, gap: 0 },
  breakdownTitle: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 12 },
  breakdownSubtitle: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 12 },
  breakdownAmount: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 12 },
  bonusAmount: { color: colors.primary, fontFamily: fonts.semiBold, fontSize: 12 },
});
