import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../../constants/colors";
import { formatRp } from "../../constants/wallet";
import { fonts } from "../../constants/typography";

type Props = {
  label: string;
  amount: number;
};

export default function TopUpAmountCard({ label, amount }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.amount}>{formatRp(amount)}</Text>
      <View style={styles.badge}>
        <MaterialCommunityIcons name="check-circle" size={12} color={colors.primary} />
        <Text style={styles.badgeText}>Bebas Biaya Admin</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 12, alignItems: "center", gap: 4 },
  label: { color: colors.textSecondary, fontFamily: fonts.medium, fontSize: 9, letterSpacing: 0.5 },
  amount: { color: colors.primaryDark, fontFamily: fonts.bold, fontSize: 26, lineHeight: 36 },
  badge: { backgroundColor: colors.successBg, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3, flexDirection: "row", alignItems: "center", gap: 4 },
  badgeText: { color: colors.successText, fontFamily: fonts.medium, fontSize: 9 },
});
