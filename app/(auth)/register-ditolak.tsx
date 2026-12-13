import { useState } from "react";
import { Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { RegisterTopBar } from "../../components/auth/RegisterStepHeader";
import { PhotoViewer, RED_BG, RED_DARK, RevisionPill } from "../../components/auth/RevisionParts";
import { colors } from "../../constants/colors";
import { APPROVED_AUDIT, MOCK_REVISION_DOCS } from "../../constants/registrationRevision";
import { fonts } from "../../constants/typography";
import { useRegisterStore } from "../../store/registerStore";
import { formatDateWib, isTodayWib } from "../../utils/dateId";

// Tampil saat admin menolak pendaftaran. Driver diminta memperbaiki dokumen.
export default function RegisterRejectedScreen() {
  const router = useRouter();
  const fullName = useRegisterStore((state) => state.personal.fullName);
  const rejectedAt = useRegisterStore((state) => state.rejectedAt);
  const stnkUri = useRegisterStore((state) => state.vehicle.stnkPhotoUri);
  const [viewing, setViewing] = useState<string | null>(null);

  const reviewDate = rejectedAt
    ? `${isTodayWib(rejectedAt) ? "Hari ini, " : ""}${formatDateWib(rejectedAt)}`
    : "-";

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <RegisterTopBar title="Verifikasi Ditolak" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Tinjauan Berkas Driver</Text>
          <View style={styles.reviewPill}>
            <Text style={styles.reviewPillText}>PERLU PERBAIKAN</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <View style={styles.alertBox}>
            <MaterialCommunityIcons name="alert-outline" size={26} color={colors.danger} />
          </View>
          <View style={styles.notApproved}>
            <View style={styles.notApprovedDot} />
            <Text style={styles.notApprovedText}>Pendaftaran Belum Dapat Disetujui</Text>
          </View>
          <Text style={styles.heroTitle}>Perlu Perbaikan Pada Dokumen Anda</Text>
          <Text style={styles.heroBody}>
            Mohon maaf, beberapa dokumen pendaftaran Anda tidak memenuhi standar verifikasi
            keselamatan & legalitas BelanjaanDriver.
          </Text>

          <View style={styles.metaBox}>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Nama Pendaftar</Text>
              <Text style={styles.metaValue} numberOfLines={1}>{fullName || "-"}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Tanggal Peninjauan</Text>
              <Text style={styles.metaValue}>{reviewDate}</Text>
            </View>
          </View>
        </View>

        <View style={styles.auditHead}>
          <Text style={styles.auditTitle}>Daftar Audit Berkas (3 Komponen)</Text>
          <View style={styles.rejectedCount}>
            <Text style={styles.rejectedCountText}>{MOCK_REVISION_DOCS.length} Ditolak</Text>
          </View>
        </View>

        <View style={styles.approvedRow}>
          <View style={styles.approvedIcon}>
            <MaterialCommunityIcons name="account-check-outline" size={16} color={colors.primaryDark} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.itemTitle}>{APPROVED_AUDIT.title}</Text>
            <Text style={styles.itemDesc}>{APPROVED_AUDIT.description}</Text>
          </View>
          <View style={styles.approvedBadge}>
            <MaterialCommunityIcons name="check-circle" size={11} color={colors.successText} />
            <Text style={styles.approvedText}>Disetujui</Text>
          </View>
        </View>

        {MOCK_REVISION_DOCS.map((doc) => {
          const thumb = doc.id === "vehicle" ? stnkUri : null;
          return (
            <View key={doc.id} style={styles.rejectedCard}>
              <View style={styles.rejectedHead}>
                <View style={styles.rejectedIcon}>
                  <MaterialCommunityIcons
                    name={doc.id === "license" ? "card-account-details-star-outline" : "motorbike"}
                    size={16}
                    color={colors.danger}
                  />
                </View>
                <Text style={[styles.itemTitle, styles.flex]}>{doc.auditTitle}</Text>
                <RevisionPill />
              </View>

              <View style={styles.noteBox}>
                <Pressable
                  style={styles.noteThumb}
                  onPress={() => thumb && setViewing(thumb)}
                  disabled={!thumb}
                  accessibilityLabel="Foto sebelumnya"
                >
                  {thumb ? (
                    <Image source={{ uri: thumb }} style={styles.noteThumbImage} />
                  ) : (
                    <MaterialCommunityIcons name="image-off-outline" size={16} color={colors.textMuted} />
                  )}
                </Pressable>
                <View style={styles.flex}>
                  <Text style={styles.noteLabel}>CATATAN:</Text>
                  <Text style={styles.noteText}>“{doc.note}”</Text>
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          onPress={() => router.push("/perbaiki-konfirmasi")}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>PERBAIKI & UPLOAD ULANG DOKUMEN</Text>
        </Pressable>
      </View>

      <PhotoViewer uri={viewing} onClose={() => setViewing(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  pressed: { opacity: 0.85 },
  content: { paddingHorizontal: 14, paddingBottom: 16, gap: 12 },
  statusRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fdecec", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9 },
  statusLabel: { fontFamily: fonts.medium, fontSize: 10, color: colors.textSecondary },
  reviewPill: { backgroundColor: RED_BG, borderWidth: 1, borderColor: "#fca5a5", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  reviewPillText: { fontFamily: fonts.bold, fontSize: 8, letterSpacing: 0.3, color: colors.danger },

  hero: { alignItems: "center", gap: 8, backgroundColor: colors.white, borderRadius: 16, padding: 14 },
  alertBox: { width: 52, height: 52, borderRadius: 14, backgroundColor: RED_BG, alignItems: "center", justifyContent: "center" },
  notApproved: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: RED_BG, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3 },
  notApprovedDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.danger },
  notApprovedText: { fontFamily: fonts.semiBold, fontSize: 9, color: colors.danger },
  heroTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.textPrimary, textAlign: "center" },
  heroBody: { fontFamily: fonts.regular, fontSize: 10, lineHeight: 15, color: colors.textSecondary, textAlign: "center" },
  metaBox: { alignSelf: "stretch", backgroundColor: colors.incomeTint, borderRadius: 10, padding: 10, gap: 6, marginTop: 4 },
  metaRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  metaLabel: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.textMuted },
  metaValue: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 10.5, color: colors.textPrimary },

  auditHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 2 },
  auditTitle: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.textPrimary },
  rejectedCount: { backgroundColor: RED_BG, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  rejectedCountText: { fontFamily: fonts.semiBold, fontSize: 8.5, color: colors.danger },

  approvedRow: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.white, borderRadius: 12, padding: 12 },
  approvedIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.successBg, alignItems: "center", justifyContent: "center" },
  itemTitle: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.textPrimary },
  itemDesc: { fontFamily: fonts.regular, fontSize: 9, color: colors.textSecondary, marginTop: 1 },
  approvedBadge: { flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: colors.successBg, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3 },
  approvedText: { fontFamily: fonts.semiBold, fontSize: 8.5, color: colors.successText },

  rejectedCard: { backgroundColor: colors.white, borderRadius: 12, borderLeftWidth: 3, borderLeftColor: colors.danger, padding: 12, gap: 10 },
  rejectedHead: { flexDirection: "row", alignItems: "center", gap: 10 },
  rejectedIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: RED_BG, alignItems: "center", justifyContent: "center" },
  noteBox: { flexDirection: "row", gap: 10, backgroundColor: colors.incomeTint, borderRadius: 10, padding: 10 },
  noteThumb: { width: 44, height: 44, borderRadius: 8, backgroundColor: colors.neutralBg, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  noteThumbImage: { width: "100%", height: "100%" },
  noteLabel: { fontFamily: fonts.bold, fontSize: 8.5, letterSpacing: 0.4, color: "#b45309" },
  noteText: { fontFamily: fonts.regular, fontSize: 9.5, lineHeight: 14, color: colors.textSecondary, fontStyle: "italic", marginTop: 1 },

  footer: { padding: 14, backgroundColor: colors.background },
  button: { backgroundColor: RED_DARK, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  buttonText: { fontFamily: fonts.bold, fontSize: 11.5, letterSpacing: 0.3, color: colors.white },
});
