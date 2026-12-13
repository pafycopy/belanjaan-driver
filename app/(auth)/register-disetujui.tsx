import { SafeAreaView, ScrollView, StyleSheet, Text, View, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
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
          <View style={styles.halo}>
            <View style={styles.checkCircle}>
              <MaterialCommunityIcons name="check" size={34} color={colors.white} />
            </View>
          </View>
          <View style={styles.congratsPill}>
            <MaterialCommunityIcons name="check-circle" size={12} color={colors.primary} />
            <Text style={styles.congratsText}>Selamat! Pendaftaran Disetujui</Text>
          </View>
          <Text style={styles.heroTitle}>Akun Driver Aktif!</Text>
          <Text style={styles.heroSub}>Data dan dokumenmu sudah diverifikasi admin.</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <MaterialCommunityIcons name="account" size={22} color={colors.textMuted} />
            </View>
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
          {APPROVED_DOCUMENTS.map((doc) => (
            <View key={doc.id} style={styles.docRow}>
              <View style={styles.docCheck}>
                <MaterialCommunityIcons name="check" size={12} color={colors.white} />
              </View>
              <Text style={styles.docName}>{doc.title}</Text>
              <View style={styles.approvedBadge}>
                <MaterialCommunityIcons name="check" size={10} color={colors.successText} />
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
  halo: { width: 96, height: 96, borderRadius: 48, backgroundColor: "rgba(45,179,77,0.15)", alignItems: "center", justifyContent: "center" },
  checkCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center" },
  congratsPill: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: colors.successBg, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3 },
  congratsText: { fontFamily: fonts.semiBold, fontSize: 9.5, color: colors.successText },
  heroTitle: { fontFamily: fonts.extraBold, fontSize: 22, color: colors.textPrimary },
  heroSub: { fontFamily: fonts.regular, fontSize: 10, color: colors.textSecondary, textAlign: "center" },
  card: { backgroundColor: colors.white, borderRadius: 14, padding: 12, gap: 10 },
  profileRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.neutralBg, alignItems: "center", justifyContent: "center" },
  name: { flex: 1, fontFamily: fonts.bold, fontSize: 13, color: colors.textPrimary },
  infoBox: { flexDirection: "row", backgroundColor: colors.incomeTint, borderRadius: 10, padding: 10 },
  infoCol: { flex: 1, gap: 2 },
  infoLabel: { fontFamily: fonts.regular, fontSize: 9, color: colors.textMuted },
  infoValue: { fontFamily: fonts.bold, fontSize: 11.5, color: colors.textPrimary },
  docHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  docTitle: { flex: 1, fontFamily: fonts.bold, fontSize: 11.5, color: colors.textPrimary },
  completeBadge: { backgroundColor: colors.successBg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  completeText: { fontFamily: fonts.semiBold, fontSize: 9, color: colors.successText },
  docRow: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.incomeTint, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 10 },
  docCheck: { width: 18, height: 18, borderRadius: 9, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center" },
  docName: { flex: 1, fontFamily: fonts.semiBold, fontSize: 11, color: colors.textPrimary },
  approvedBadge: { flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: colors.successBg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  approvedText: { fontFamily: fonts.semiBold, fontSize: 9, color: colors.successText },
  footer: { padding: 14, backgroundColor: colors.background },
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 14 },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
});
