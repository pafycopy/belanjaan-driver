import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../../constants/colors";
import { formatRupiah } from "../../constants/income";
import { fonts } from "../../constants/typography";
import { useTodayIncome, useTodayLabel } from "../../store/incomeStore";

type Props = {
  dateLabel?: string;
  // Angka yang ditampilkan di sini mengikuti kartu riwayat yang dibuka (mis. 15.000),
  // bukan total pendapatan hari ini. Kalau tidak diberi (dibuka tanpa item), fallback
  // ke ringkasan pendapatan hari ini.
  total?: number;
  shipping?: number;
  incentive?: number;
  orderCount?: number;
};

/** Ringkasan pendapatan khusus halaman Rincian Pendapatan. */
export default function IncomeDetailSummaryCard({ dateLabel, total, shipping, incentive, orderCount }: Props) {
  const today = useTodayIncome();
  const todayLabel = useTodayLabel();
  const totalValue = total ?? today.total;
  const shippingValue = shipping ?? today.shipping;
  const incentiveValue = incentive ?? today.incentive;

  return (
    <View style={styles.card}>
      <Text style={styles.date}>{dateLabel ?? todayLabel}</Text>
      <Text style={styles.total}>{formatRupiah(totalValue)}</Text>
      <Text style={styles.title}>Rincian Pendapatan</Text>

      <View style={styles.breakdownList}>
        <View style={styles.breakdownRow}>
          <View style={[styles.iconCircle, styles.shippingIcon]}>
            <MaterialCommunityIcons name="moped" size={15} color={colors.primaryDark} />
          </View>
          <View style={styles.breakdownCopy}>
            <Text style={styles.breakdownTitle}>Biaya Ongkir</Text>
            <Text style={styles.breakdownSubtitle}>{orderCount ?? today.deliveries} pengantaran sukses</Text>
          </View>
          <Text style={styles.amount}>{formatRupiah(shippingValue)}</Text>
        </View>

        <View style={styles.breakdownRow}>
          <View style={[styles.iconCircle, styles.bonusIcon]}>
            <MaterialCommunityIcons name="creation" size={15} color={colors.warningText} />
          </View>
          <View style={styles.breakdownCopy}>
            <Text style={styles.breakdownTitle}>Bonus Insentif</Text>
            <Text style={styles.breakdownSubtitle}>-</Text>
          </View>
          <Text style={styles.bonusAmount}>+{formatRupiah(incentiveValue)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 13,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    gap: 2,
  },
  date: {
    color: colors.textMuted,
    fontFamily: fonts.regular,
    fontSize: 10,
    lineHeight: 14,
  },
  total: {
    color: colors.primaryDark,
    fontFamily: fonts.bold,
    fontSize: 23,
    lineHeight: 28,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 3,
    marginBottom: 5,
  },
  breakdownList: { gap: 6 },
  breakdownRow: {
    minHeight: 38,
    backgroundColor: colors.incomeTint,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  iconCircle: {
    width: 19,
    height: 19,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  shippingIcon: { backgroundColor: colors.successBg },
  bonusIcon: { backgroundColor: colors.warningBg },
  breakdownCopy: { flex: 1, gap: 0 },
  breakdownTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 14,
  },
  breakdownSubtitle: {
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 9,
    lineHeight: 12,
  },
  amount: {
    color: colors.textPrimary,
    fontFamily: fonts.semiBold,
    fontSize: 11,
  },
  bonusAmount: {
    color: colors.primary,
    fontFamily: fonts.semiBold,
    fontSize: 11,
  },
});
