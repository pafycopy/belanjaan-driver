import { Alert, Image, Linking, Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors } from "../../constants/colors";
import { CS_WHATSAPP } from "../../constants/support";
import { fonts } from "../../constants/typography";

const logo = require("../../assets/images/belanjaan-driver-logo.png");

export default function WelcomeScreen() {
  const router = useRouter();
  const version = Constants.expoConfig?.version ?? "1.0.0";

  const contactCs = () => {
    if (!CS_WHATSAPP) {
      Alert.alert("Nomor belum tersedia", "Nomor WhatsApp CS belum ada untuk saat ini.");
      return;
    }
    Linking.openURL(`https://wa.me/${CS_WHATSAPP}`).catch(() =>
      Alert.alert("Gagal membuka WhatsApp", "Pastikan WhatsApp terpasang di perangkatmu."),
    );
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />

      <View style={styles.brand}>
        <Image source={logo} style={styles.logo} resizeMode="contain" accessibilityLabel="Logo BelanjaanDriver" />
        <Text style={styles.brandName}>BelanjaanDriver</Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          onPress={() => router.push("/register")}
          accessibilityRole="button"
        >
          <Text style={styles.primaryText}>Daftar Sekarang</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          onPress={() => router.push("/login")}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryText}>Sudah Punya Akun</Text>
        </Pressable>

        <Pressable style={styles.help} onPress={contactCs} accessibilityRole="link" hitSlop={8}>
          <MaterialCommunityIcons name="message-text" size={14} color={colors.primaryDark} />
          <Text style={styles.helpText}>Butuh bantuan? Hubungi CS WhatsApp</Text>
        </Pressable>

        <Text style={styles.version}>v{version} • Resmi Belanjaan Pasar</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 16 },
  pressed: { opacity: 0.8 },
  brand: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 },
  logo: { width: 110, height: 108 },
  brandName: { fontFamily: fonts.bold, fontSize: 20, color: colors.textPrimary },
  actions: { paddingBottom: 18, gap: 10 },
  primaryButton: { backgroundColor: colors.primaryDark, borderRadius: 10, paddingVertical: 14, alignItems: "center" },
  primaryText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
  secondaryButton: { backgroundColor: colors.white, borderRadius: 10, paddingVertical: 14, alignItems: "center" },
  secondaryText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.primaryDark },
  help: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 6 },
  helpText: { fontFamily: fonts.medium, fontSize: 10.5, color: colors.textPrimary },
  version: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.textMuted, textAlign: "center" },
});
