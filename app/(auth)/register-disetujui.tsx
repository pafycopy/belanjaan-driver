import { useEffect, useRef } from "react";
import { Animated, SafeAreaView, ScrollView, StyleSheet, Text, View, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import AnimatedCheck from "../../components/common/AnimatedCheck";
import { RegisterTopBar } from "../../components/auth/RegisterStepHeader";
import { colors } from "../../constants/colors";
import { APPROVED_DOCUMENTS, MOCK_DRIVER_ID } from "../../constants/registrationStatus";
import { fonts } from "../../constants/typography";
import { useRegisterStore } from "../../store/registerStore";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

// "2026-12-12T01:30:00Z" -> "12 Des 2026" (WIB)
function formatDateWib(iso: string | null): string {
  if (!iso) return "-";
  const wib = new Date(new Date(iso).getTime() + 7 * 60 * 60 * 1000);
  return `${wib.getUTCDate()} ${MONTHS[wib.getUTCMonth()]} ${wib.getUTCFullYear()}`;
}

// Tampil saat admin menyetujui pendaftaran. Dari sini driver lanjut ke SOP.
export default function RegisterApprovedScreen() {
  const router = useRouter();
  const fullName = useRegisterStore((state) => state.personal.fullName);
  const approvedAt = useRegisterStore((state) => state.approvedAt);
  // Centang tiap dokumen muncul membal, satu per satu
  const checks = useRef(APPROVED_DOCUMENTS.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const animation = Animated.stagger(
      220,
      checks.map((value) => Animated.spring(value, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true })),
    );
    animation.start();
    return () => animation.stop();
  }, [checks]);

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <RegisterTopBar title="Verifikasi Disetujui" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Status Pendaftaran Akun</Text>
          <View style={styles.activePill}>
            <View style={styles.activeDot} />
            <Text style={styles.activeText}>Resmi Aktif</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <AnimatedCheck label="Pendaftaran disetujui" />
          <View style={styles.congratsPill}>
            <MaterialCommunityIcons name="check-circle" size={12} color={colors.primary} />
            <Text style={styles.congratsText}>Selamat! Pendaftaran Disetujui</Text>
          </View>
          <Text style={styles.heroTitle}>Akun Driver Aktif!</Text>
          <Text style={styles.heroSub}>Data dan dokumenmu sudah diverifikasi admin.</Text>
        </View>

        <View style={[styles.card, styles.profileCard]}>
          <View style={styles.profileRow}>
            <View style={styles.avatar} />
            <Text style={styles.name} numberOfLines={1}>{fullName || "-"}</Text>
          </View>
          <View style={styles.infoBox}>
            <View style={styles.infoCol}>
              <Text style={styles.infoLabel}>ID Driver</Text>
              <Text style={styles.infoValue}>{MOCK_DRIVER_ID}</Text>
            </View>
            <View style={styles.infoCol}>
              <Text style={styles.infoLabel}>Tanggal Disetujui</Text>
              <Text style={styles.infoValue}>{formatDateWib(approvedAt)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.docHead}>
            <Text style={styles.docTitle}>Validasi Dokumen Fisik & Higienis</Text>
            <View style={styles.completeBadge}>
              <Text style={styles.completeText}>Lengkap</Text>
            </View>
          </View>
          {APPROVED_DOCUMENTS.map((doc, index) => (
            <View key={doc.id} style={styles.docRow}>
              <Animated.View style={[styles.docCheck, { transform: [{ scale: checks[index] }] }]}>
                <MaterialCommunityIcons name="check" size={15} color={colors.white} />
              </Animated.View>
              <Text style={styles.docName}>{doc.title}</Text>
              <View style={styles.approvedBadge}>
                <MaterialCommunityIcons name="check-circle" size={13} color={colors.primaryDark} />
                <Text style={styles.approvedText}>Disetujui</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          onPress={() => router.push("/sop-driver")}
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="book-open-variant" size={16} color={colors.white} />
          <Text style={styles.buttonText}>Lihat Panduan & SOP</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  pressed: { opacity: 0.85 },
  content: { paddingHorizontal: 14, paddingBottom: 16, gap: 12 },
  statusRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: colors.white, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9 },
  statusLabel: { fontFamily: fonts.regular, fontSize: 10, color: colors.textSecondary },
  activePill: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: colors.successBg, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  activeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary },
  activeText: { fontFamily: fonts.semiBold, fontSize: 9, color: colors.successText },
  hero: { alignItems: "center", gap: 8, paddingVertical: 8 },
  congratsPill: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: colors.successBg, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3 },
  congratsText: { fontFamily: fonts.semiBold, fontSize: 9.5, color: colors.successText },
  heroTitle: { fontFamily: fonts.extraBold, fontSize: 22, color: colors.textPrimary },
  heroSub: { fontFamily: fonts.regular, fontSize: 10, color: colors.textSecondary, textAlign: "center" },
  card: { backgroundColor: colors.white, borderRadius: 10, padding: 10, gap: 9 },
  // Semburat hijau tipis di pojok kanan atas
  profileCard: { gap: 14, experimental_backgroundImage: "linear-gradient(225deg, #edfbf1 0%, #ffffff 45%)" },
  profileRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.segmentBorder },
  name: { flex: 1, fontFamily: fonts.bold, fontSize: 13, color: colors.textPrimary },
  infoBox: { flexDirection: "row", backgroundColor: colors.incomeTint, borderRadius: 8, paddingVertical: 9 },
  infoCol: { flex: 1, alignItems: "center", gap: 1 },
  infoLabel: { fontFamily: fonts.regular, fontSize: 10, color: colors.textSecondary },
  infoValue: { fontFamily: fonts.bold, fontSize: 13, color: colors.textPrimary },
  docHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  docTitle: { flex: 1, fontFamily: fonts.bold, fontSize: 12, color: colors.textPrimary },
  completeBadge: { backgroundColor: colors.successBg, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 2 },
  completeText: { fontFamily: fonts.semiBold, fontSize: 9.5, color: colors.primaryDark },
  docRow: { flexDirection: "row", alignItems: "center", gap: 9, backgroundColor: colors.incomeTint, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 7 },
  docCheck: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center" },
  docName: { flex: 1, fontFamily: fonts.semiBold, fontSize: 11, color: colors.textPrimary },
  approvedBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#cbe3da", borderRadius: 12, paddingHorizontal: 9, paddingVertical: 4 },
  approvedText: { fontFamily: fonts.semiBold, fontSize: 10, color: colors.primaryDark },
  footer: { padding: 14, backgroundColor: colors.background },
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 14 },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
});
