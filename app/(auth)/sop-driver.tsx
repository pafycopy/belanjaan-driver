import { useState } from "react";
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { RegisterTopBar } from "../../components/auth/RegisterStepHeader";
import { colors } from "../../constants/colors";
import { SOP_ITEMS, type SopItem } from "../../constants/sopDriver";
import { fonts } from "../../constants/typography";
import { useAuthStore } from "../../store/authStore";

const TONE: Record<SopItem["tone"], { bg: string; text: string }> = {
  orange: { bg: "#fde8d7", text: "#c2410c" },
  green: { bg: colors.successBg, text: "#15803d" },
  blue: { bg: "#e6e9fb", text: "#4338ca" },
};

// SOP wajib sebelum driver baru bisa masuk ke aplikasi.
export default function DriverSopScreen() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const [agreed, setAgreed] = useState(false);

  const finish = () => {
    if (!agreed) return;
    login();
    router.replace("/");
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <RegisterTopBar title="Panduan & SOP" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroPill}>
            <Text style={styles.heroPillText}>BELANJAANDRIVER</Text>
          </View>
          <Text style={styles.heroTitle}>
            Sebelum Mulai Antar Pesanan, Pahami 4 SOP Standar BelanjaanDriver
          </Text>
          <Text style={styles.heroBody}>
            Pastikan kualitas kesegaran belanjaan & kepuasan pelanggan pasar terjaga dengan standar
            higienis dan terpercaya.
          </Text>
        </View>

        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>4 SOP Wajib BelanjaanDriver</Text>
          <View style={styles.mustPill}>
            <Text style={styles.mustText}>Wajib Patuh</Text>
          </View>
        </View>

        {SOP_ITEMS.map((item) => {
          const tone = TONE[item.tone];
          return (
            <View key={item.id} style={styles.sopCard}>
              <View style={[styles.numberBox, { backgroundColor: tone.bg }]}>
                <Text style={[styles.numberText, { color: tone.text }]}>{item.id}</Text>
              </View>
              <View style={styles.sopCopy}>
                <Text style={styles.sopTitle}>{item.title}</Text>
                {item.points.map((point) => (
                  <View key={point} style={styles.pointRow}>
                    <MaterialCommunityIcons name="check-circle-outline" size={13} color={colors.primary} />
                    <Text style={styles.pointText}>{point}</Text>
                  </View>
                ))}
              </View>
            </View>
          );
        })}

        <Pressable
          style={styles.commitCard}
          onPress={() => setAgreed((value) => !value)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agreed }}
        >
          <View style={[styles.checkbox, agreed && styles.checkboxOn]}>
            {agreed ? <MaterialCommunityIcons name="check" size={13} color={colors.white} /> : null}
          </View>
          <View style={styles.commitCopy}>
            <Text style={styles.commitTitle}>Komitmen Pelayanan BelanjaanPasar</Text>
            <Text style={styles.commitBody}>
              Saya telah membaca, memahami, dan berkomitmen mematuhi seluruh Panduan & SOP Belanjaan
              Drive demi menjaga kesegaran belanjaan pasar.
            </Text>
          </View>
        </Pressable>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [styles.button, !agreed && styles.buttonDisabled, pressed && agreed && styles.pressed]}
          onPress={finish}
          disabled={!agreed}
          accessibilityRole="button"
          accessibilityState={{ disabled: !agreed }}
        >
          <Text style={styles.buttonText}>Saya Mengerti</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  pressed: { opacity: 0.85 },
  content: { paddingHorizontal: 14, paddingBottom: 16, gap: 12 },
  hero: { backgroundColor: colors.primaryDark, borderRadius: 16, padding: 14, gap: 8, overflow: "hidden" },
  heroPill: { alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3 },
  heroPillText: { fontFamily: fonts.semiBold, fontSize: 8.5, letterSpacing: 0.6, color: colors.white },
  heroTitle: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 22, color: colors.white },
  heroBody: { fontFamily: fonts.regular, fontSize: 10, lineHeight: 15, color: "rgba(255,255,255,0.85)" },
  sectionHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  sectionTitle: { fontFamily: fonts.bold, fontSize: 13, color: colors.textPrimary },
  mustPill: { backgroundColor: "#e6e9fb", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  mustText: { fontFamily: fonts.semiBold, fontSize: 8.5, color: "#4338ca" },
  sopCard: { flexDirection: "row", gap: 12, backgroundColor: colors.white, borderRadius: 14, padding: 12 },
  numberBox: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  numberText: { fontFamily: fonts.bold, fontSize: 12 },
  sopCopy: { flex: 1, gap: 4 },
  sopTitle: { fontFamily: fonts.bold, fontSize: 12, color: colors.textPrimary },
  pointRow: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
  pointText: { flex: 1, fontFamily: fonts.regular, fontSize: 10, lineHeight: 15, color: colors.textSecondary },
  commitCard: { flexDirection: "row", gap: 10, backgroundColor: colors.incomeTint, borderRadius: 14, padding: 12, marginTop: 2 },
  checkbox: { width: 20, height: 20, borderRadius: 5, borderWidth: 1.5, borderColor: colors.primaryDark, backgroundColor: colors.white, alignItems: "center", justifyContent: "center", marginTop: 1 },
  checkboxOn: { backgroundColor: colors.primaryDark },
  commitCopy: { flex: 1, gap: 3 },
  commitTitle: { fontFamily: fonts.bold, fontSize: 11.5, color: colors.textPrimary },
  commitBody: { fontFamily: fonts.regular, fontSize: 9.5, lineHeight: 14, color: colors.textSecondary },
  footer: { padding: 14, backgroundColor: colors.background },
  button: { backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  buttonDisabled: { backgroundColor: colors.disabled },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
});
