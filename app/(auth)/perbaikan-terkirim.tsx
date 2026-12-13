import { Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { RegisterTopBar } from "../../components/auth/RegisterStepHeader";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import { useRegisterStore } from "../../store/registerStore";
import { formatDayTimeWib, monthYearFromInput } from "../../utils/dateId";

const MONO = Platform.select({ android: "monospace", default: "Menlo" });
const baseName = (uri: string | undefined) => (uri ? uri.split("/").pop() ?? "-" : "-");

// Konfirmasi dokumen perbaikan sudah terkirim dan masuk antrean prioritas.
export default function RevisionSentScreen() {
  const router = useRouter();
  const revision = useRegisterStore((state) => state.revision);
  const ticket = useRegisterStore((state) => state.revisionTicket);
  const sentAt = useRegisterStore((state) => state.revisionSubmittedAt);

  const files = [
    {
      id: "sim",
      icon: "card-account-details-star-outline" as const,
      title: "SIM C Pengemudi",
      fileName: baseName(revision?.simPhotoUri),
      detail: revision ? `Masa berlaku s/d ${monthYearFromInput(revision.simExpiry)}` : "-",
    },
    {
      id: "stnk",
      icon: "motorbike" as const,
      title: "SKPD / STNK Motor",
      fileName: baseName(revision?.stnkPhotoUri),
      detail: revision ? `Pajak aktif s/d ${monthYearFromInput(revision.taxExpiry)}` : "-",
    },
  ];

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <RegisterTopBar title="Dokumen Perbaikan" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.priorityPill}>
            <View style={styles.priorityDot} />
            <Text style={styles.priorityText}>ANTREAN PRIORITAS AKTIF</Text>
          </View>
          <View style={styles.halo}>
            <View style={styles.checkCircle}>
              <MaterialCommunityIcons name="check" size={32} color={colors.white} />
            </View>
          </View>
          <Text style={styles.heroTitle}>Dokumen Berhasil Dikirim Ulang!</Text>
          <Text style={styles.heroBody}>
            Berkas perbaikan SIM C dan STNK Anda telah berhasil diterima oleh sistem dan sedang masuk
            antrean prioritas tim verifikator BelanjaanDriver.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.ticketRow}>
            <Text style={styles.ticketLabel}>No. Tiket Revisi</Text>
            <Text style={styles.ticketValue}>{ticket ?? "-"}</Text>
          </View>
          <View style={styles.metaRow}>
            <View style={styles.metaCell}>
              <View style={styles.metaLabelRow}>
                <MaterialCommunityIcons name="clock-outline" size={11} color={colors.textMuted} />
                <Text style={styles.metaLabel}>Waktu Kirim</Text>
              </View>
              <Text style={styles.metaValue}>{formatDayTimeWib(sentAt)}</Text>
            </View>
            <View style={styles.metaCell}>
              <View style={styles.metaLabelRow}>
                <MaterialCommunityIcons name="timer-sand" size={11} color={colors.textMuted} />
                <Text style={styles.metaLabel}>Estimasi Review</Text>
              </View>
              <Text style={styles.metaValue}>{"< 2 Jam Kerja"}</Text>
            </View>
          </View>
        </View>

        <View style={styles.summaryHead}>
          <Text style={styles.summaryTitle}>Ringkasan Berkas yang Diunggah</Text>
          <View style={styles.newPill}>
            <Text style={styles.newPillText}>{files.length} Berkas Baru</Text>
          </View>
        </View>

        {files.map((file) => (
          <View key={file.id} style={styles.fileRow}>
            <View style={styles.fileIcon}>
              <MaterialCommunityIcons name={file.icon} size={18} color={colors.primaryDark} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.fileTitle}>{file.title}</Text>
              <Text style={styles.fileName} numberOfLines={1}>{file.fileName}</Text>
              <Text style={styles.fileDetail}>{file.detail}</Text>
            </View>
            <View style={styles.uploadedPill}>
              <Text style={styles.uploadedText}>Diunggah</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          onPress={() => router.replace("/register-status")}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>Pantau Status Pengajuan</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  pressed: { opacity: 0.85 },
  content: { paddingHorizontal: 14, paddingBottom: 16, gap: 12 },
  hero: { alignItems: "center", gap: 8, backgroundColor: colors.white, borderRadius: 16, padding: 14 },
  priorityPill: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.successBg, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3 },
  priorityDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary },
  priorityText: { fontFamily: fonts.bold, fontSize: 8.5, letterSpacing: 0.4, color: colors.successText },
  halo: { width: 88, height: 88, borderRadius: 44, backgroundColor: "rgba(45,179,77,0.15)", alignItems: "center", justifyContent: "center" },
  checkCircle: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center" },
  heroTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.textPrimary, textAlign: "center" },
  heroBody: { fontFamily: fonts.regular, fontSize: 10, lineHeight: 15, color: colors.textSecondary, textAlign: "center" },
  card: { backgroundColor: colors.white, borderRadius: 14, padding: 12, gap: 10 },
  ticketRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: colors.incomeTint, borderRadius: 10, padding: 10 },
  ticketLabel: { fontFamily: fonts.regular, fontSize: 10, color: colors.textSecondary },
  ticketValue: { fontFamily: fonts.bold, fontSize: 11, color: colors.primaryDark },
  metaRow: { flexDirection: "row", gap: 8 },
  metaCell: { flex: 1, backgroundColor: colors.incomeTint, borderRadius: 10, padding: 10, gap: 3 },
  metaLabelRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaLabel: { fontFamily: fonts.regular, fontSize: 9, color: colors.textMuted },
  metaValue: { fontFamily: fonts.bold, fontSize: 10.5, color: colors.textPrimary },
  summaryHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 2 },
  summaryTitle: { fontFamily: fonts.bold, fontSize: 12, color: colors.textPrimary },
  newPill: { backgroundColor: "#e6e9fb", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  newPillText: { fontFamily: fonts.semiBold, fontSize: 8.5, color: "#4338ca" },
  fileRow: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.white, borderRadius: 12, padding: 12 },
  fileIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.successBg, alignItems: "center", justifyContent: "center" },
  fileTitle: { fontFamily: fonts.bold, fontSize: 11, color: colors.textPrimary },
  fileName: { fontFamily: MONO, fontSize: 9, color: colors.textSecondary, marginTop: 1 },
  fileDetail: { fontFamily: fonts.regular, fontSize: 9, color: colors.primaryDark, marginTop: 1 },
  uploadedPill: { backgroundColor: colors.successBg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  uploadedText: { fontFamily: fonts.semiBold, fontSize: 8.5, color: colors.successText },
  footer: { padding: 14, backgroundColor: colors.background },
  button: { backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
});
