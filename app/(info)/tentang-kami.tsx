import { Image, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import SimpleHeader from "../../components/common/SimpleHeader";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";

// DRAFT: ganti dengan profil resmi BelanjaanDriver
const POINTS = [
  { icon: "storefront-outline", title: "Dari pasar", text: "Kami menghubungkan pedagang pasar dengan pelanggan di rumah." },
  { icon: "moped", title: "Diantar mitra driver", text: "Kamu mengambil pesanan di toko dan mengantarnya sampai ke pelanggan." },
  { icon: "shield-check-outline", title: "Terjaga", text: "Setiap pengantaran dilengkapi bukti foto dan mengikuti SOP kebersihan." },
] as const;

export default function AboutScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <SimpleHeader title="Tentang Kami" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, styles.center]}>
          <Image source={require("../../assets/images/belanjaan-driver-logo.png")} style={styles.logo} resizeMode="contain" />
          <Text style={styles.name}>BelanjaanDriver</Text>
          <Text style={styles.text}>Aplikasi mitra pengantar layanan Belanjaan Pasar.</Text>
        </View>
        {POINTS.map((point) => (
          <View key={point.title} style={[styles.card, styles.row]}>
            <View style={styles.icon}>
              <MaterialCommunityIcons name={point.icon} size={20} color={colors.primaryDark} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.title}>{point.title}</Text>
              <Text style={styles.text}>{point.text}</Text>
            </View>
          </View>
        ))}
        <Text style={[styles.text, styles.version]}>Versi 1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 12, gap: 10 },
  card: { backgroundColor: colors.white, borderRadius: 12, padding: 14, gap: 10 },
  center: { alignItems: "center", gap: 6 },
  row: { flexDirection: "row", alignItems: "center" },
  flex: { flex: 1, gap: 2 },
  logo: { width: 96, height: 96 },
  icon: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.successBg, alignItems: "center", justifyContent: "center" },
  name: { fontFamily: fonts.bold, fontSize: 16, color: colors.textPrimary },
  title: { fontFamily: fonts.semiBold, fontSize: 12.5, color: colors.textPrimary },
  text: { fontFamily: fonts.regular, fontSize: 11, lineHeight: 17, color: colors.textSecondary },
  version: { textAlign: "center" },
});
