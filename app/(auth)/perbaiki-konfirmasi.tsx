import { Alert, Linking, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { RegisterTopBar } from "../../components/auth/RegisterStepHeader";
import { RED_BG, RevisionPill } from "../../components/auth/RevisionParts";
import { colors } from "../../constants/colors";
import { MOCK_REVISION_DOCS } from "../../constants/registrationRevision";
import { ADMIN_PHONE } from "../../constants/support";
import { fonts } from "../../constants/typography";

// Ringkasan sebelum driver mulai mengunggah ulang dokumen.
export default function RevisionConfirmScreen() {
  const router = useRouter();

  const askCs = () => {
    if (!ADMIN_PHONE) {
      Alert.alert("Nomor belum tersedia", "Nomor Tim CS belum ada untuk saat ini.");
      return;
    }
    Linking.openURL(`tel:${ADMIN_PHONE}`);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <RegisterTopBar title="Perbaiki Dokumen" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.brand}>BelanjaanDriver</Text>

        <View style={styles.infoBox}>
          <View style={styles.infoIcon}>
            <MaterialCommunityIcons name="file-document-edit-outline" size={18} color={colors.primaryDark} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.infoTitle}>Perbaiki Dokumen yang Ditolak!</Text>
            <Text style={styles.infoBody}>
              Anda hanya perlu mengunggah ulang berkas berstatus{" "}
              <Text style={styles.infoRed}>Perlu Revisi</Text>. Data profil yang sudah diverifikasi
              tetap aman.
            </Text>
          </View>
        </View>

        <View style={styles.listHead}>
          <Text style={styles.listTitle}>Dokumen Perlu Diupload Ulang:</Text>
          <View style={styles.countPill}>
            <Text style={styles.countText}>{MOCK_REVISION_DOCS.length} Berkas</Text>
          </View>
        </View>

        {MOCK_REVISION_DOCS.map((doc) => (
          <View key={doc.id} style={styles.docCard}>
            <View style={styles.docIcon}>
              <MaterialCommunityIcons
                name={doc.id === "license" ? "card-account-details-star-outline" : "motorbike"}
                size={18}
                color={colors.danger}
              />
            </View>
            <View style={styles.flex}>
              <Text style={styles.docTitle}>{doc.confirmTitle}</Text>
              <Text style={styles.docDesc}>{doc.confirmDesc}</Text>
            </View>
            <RevisionPill />
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          onPress={() => router.push("/perbaiki-dokumen")}
          accessibilityRole="button"
        >
          <Text style={styles.primaryText}>Ya, Lanjut Perbaiki Dokumen</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          onPress={() => router.back()}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryText}>Batal, Nanti Saja</Text>
        </Pressable>
        <Pressable style={styles.csRow} onPress={askCs} accessibilityRole="button">
          <MaterialCommunityIcons name="headset" size={13} color={colors.primaryDark} />
          <Text style={styles.csText}>
            Ada pertanyaan seputar dokumen? <Text style={styles.csLink}>Tanya Tim CS</Text>
          </Text>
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
  brand: { fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.primaryDark },
  infoBox: { flexDirection: "row", gap: 10, backgroundColor: colors.incomeTint, borderRadius: 14, padding: 12 },
  infoIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.successBg, alignItems: "center", justifyContent: "center" },
  infoTitle: { fontFamily: fonts.bold, fontSize: 12, color: colors.textPrimary },
  infoBody: { fontFamily: fonts.regular, fontSize: 10, lineHeight: 15, color: colors.textSecondary, marginTop: 2 },
  infoRed: { fontFamily: fonts.bold, color: colors.danger },
  listHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 2 },
  listTitle: { fontFamily: fonts.bold, fontSize: 11.5, color: colors.textPrimary },
  countPill: { backgroundColor: "#fde8d7", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  countText: { fontFamily: fonts.semiBold, fontSize: 8.5, color: "#c2410c" },
  docCard: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.white, borderRadius: 12, padding: 12 },
  docIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: RED_BG, alignItems: "center", justifyContent: "center" },
  docTitle: { fontFamily: fonts.bold, fontSize: 11.5, color: colors.textPrimary },
  docDesc: { fontFamily: fonts.regular, fontSize: 9, lineHeight: 13, color: colors.textSecondary, marginTop: 1 },
  footer: { padding: 14, gap: 8, backgroundColor: colors.background },
  primaryButton: { backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  primaryText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
  secondaryButton: { backgroundColor: colors.incomeTint, borderRadius: 12, paddingVertical: 13, alignItems: "center" },
  secondaryText: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.textSecondary },
  csRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 4 },
  csText: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.textSecondary },
  csLink: { fontFamily: fonts.bold, color: colors.primaryDark },
});
