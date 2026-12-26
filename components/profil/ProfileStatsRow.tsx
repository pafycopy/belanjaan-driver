import { StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import { formatRibuan } from "../../constants/profile";

type Props = {
  rating: number;
  ratingCount: number;
  successDeliveries: number;
};

export default function ProfileStatsRow({ rating, ratingCount, successDeliveries }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.card}>
        <View style={styles.valueRow}>
          <MaterialCommunityIcons name="star" size={20} color={colors.warning} />
          <Text style={styles.value}>{rating.toFixed(2)}</Text>
        </View>
        <Text style={styles.label}>Rating Layanan</Text>
        <Text style={styles.sub}>{formatRibuan(ratingCount)} Ulasan</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.valueRow}>
          <MaterialCommunityIcons name="truck-fast-outline" size={20} color={colors.primary} />
          <Text style={styles.value}>{formatRibuan(successDeliveries)}</Text>
        </View>
        <Text style={styles.label}>Pengantaran Sukses</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 10 },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    gap: 2,
    alignItems: "center",
  },
  valueRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  value: { fontFamily: fonts.bold, fontSize: 19, color: colors.textPrimary },
  label: { fontFamily: fonts.medium, fontSize: 11.5, color: colors.textSecondary },
  sub: { fontFamily: fonts.regular, fontSize: 10.5, color: colors.textMuted },
});
