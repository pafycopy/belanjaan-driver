import { StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";

// Badge hijau "Langkah Terakhir Pengamanan Akun" di atas judul
export function LastStepBadge() {
  return (
    <View style={styles.badge}>
      <MaterialCommunityIcons name="check-circle" size={14} color={colors.primaryDark} />
      <Text style={styles.badgeText}>Langkah Terakhir Pengamanan Akun</Text>
    </View>
  );
}

// Kartu "Panduan Keamanan PIN" dengan 3 anjuran
export default function PinGuideCard() {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Panduan Keamanan PIN</Text>

      <View style={styles.row}>
        <MaterialCommunityIcons name="check-circle" size={16} color={colors.primary} />
        <Text style={styles.text}>Gunakan kombinasi angka acak yang mudah Anda ingat</Text>
      </View>

      <View style={styles.row}>
        <MaterialCommunityIcons name="close-circle" size={16} color={colors.danger} />
        <Text style={styles.text}>Hindari tanggal lahir, angka urut (123456)</Text>
      </View>

      <View style={styles.row}>
        <MaterialCommunityIcons name="lock-outline" size={16} color={colors.textSecondary} />
        <Text style={styles.text}>PIN bersifat rahasia dan dilarang dibagikan ke siapapun</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "center" },
  badgeText: { fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.primaryDark },

  card: { backgroundColor: colors.successBg, borderRadius: 12, padding: 14, gap: 10 },
  title: { fontFamily: fonts.bold, fontSize: 11.5, color: "#166534" },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  text: { flex: 1, fontFamily: fonts.regular, fontSize: 10.5, color: colors.successText, lineHeight: 15 },
});
