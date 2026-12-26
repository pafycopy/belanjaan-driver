import { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import { useVehicleVerification } from "../../hooks/useDriverProfile";
import { useProfileStore } from "../../store/profileStore";
import { acceptAsset } from "../../utils/photo";
import { formatDateInput, isFutureOrToday, parseDateInput } from "../../utils/revisionFormat";

const SIM_LENGTH = 12;
const INPUT_BORDER = "#d1d5db";

type FieldKey = "simNumber" | "simExpiry" | "simPhoto";
type Errors = Partial<Record<FieldKey, string>>;

// Driver mengajukan perubahan nomor/masa berlaku/foto SIM C. Data lama tetap aktif dan
// ditampilkan di halaman Profil sampai admin menyetujui pengajuan ini.
export default function PerbaruiSimScreen() {
  const router = useRouter();
  const { currentSim, pendingSim } = useVehicleVerification();
  const submitSimUpdate = useProfileStore((state) => state.submitSimUpdate);

  const [simNumber, setSimNumber] = useState(pendingSim?.simNumber ?? currentSim.simNumber);
  const [simExpiry, setSimExpiry] = useState(pendingSim?.simExpiry ?? currentSim.simExpiry);
  const [simPhoto, setSimPhoto] = useState<string | null>(pendingSim?.simPhotoUri ?? currentSim.simPhotoUri ?? null);
  const [errors, setErrors] = useState<Errors>({});

  const clearError = (key: FieldKey) => setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Izin kamera diperlukan", "Aktifkan izin kamera untuk memotret SIM C.");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [4, 3], quality: 0.8 });
      if (result.canceled) return;
      const uri = acceptAsset(result.assets[0]);
      if (uri) { setSimPhoto(uri); clearError("simPhoto"); }
    } catch {
      Alert.alert("Gagal membuka kamera", "Coba lagi sebentar.");
    }
  };

  const pickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [4, 3], quality: 0.8 });
      if (result.canceled) return;
      const uri = acceptAsset(result.assets[0]);
      if (uri) { setSimPhoto(uri); clearError("simPhoto"); }
    } catch {
      Alert.alert("Gagal membuka galeri", "Coba lagi sebentar.");
    }
  };

  const submit = () => {
    const found: Errors = {};
    if (simNumber.length !== SIM_LENGTH) found.simNumber = `Nomor SIM C terdiri dari ${SIM_LENGTH} digit.`;
    const expiry = parseDateInput(simExpiry);
    if (!expiry) found.simExpiry = "Isi tanggal dengan format DD/MM/YYYY.";
    else if (!isFutureOrToday(expiry)) found.simExpiry = "SIM sudah kedaluwarsa. Gunakan SIM yang masih berlaku.";
    if (!simPhoto) found.simPhoto = "Foto fisik SIM C wajib diunggah.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // TODO: kirim pengajuan ke backend, lalu pakai nomor tiket dari server
    submitSimUpdate({ simNumber, simExpiry, simPhotoUri: simPhoto! });
    Alert.alert(
      "Pengajuan Terkirim",
      "Perubahan data SIM C kamu sedang diperiksa admin. Data SIM lama tetap berlaku sampai pengajuan ini disetujui.",
      [{ text: "Oke", onPress: () => router.back() }]
    );
  };

  const unchanged =
    !!pendingSim &&
    pendingSim.simNumber === simNumber &&
    pendingSim.simExpiry === simExpiry &&
    pendingSim.simPhotoUri === simPhoto;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Kembali" style={styles.backButton}>
          <MaterialCommunityIcons name="chevron-left" size={27} color={colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Perbarui SIM C</Text>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {pendingSim ? (
            <View style={styles.pendingBanner}>
              <MaterialCommunityIcons name="clock-outline" size={16} color={colors.warningText} />
              <Text style={styles.pendingBannerText}>
                Ada pengajuan ({pendingSim.ticket}) yang masih menunggu diperiksa admin. Mengirim lagi akan menggantikan pengajuan sebelumnya.
              </Text>
            </View>
          ) : (
            <View style={styles.infoBanner}>
              <MaterialCommunityIcons name="information-outline" size={16} color={colors.primaryDark} />
              <Text style={styles.infoBannerText}>Perubahan akan diperiksa admin dulu. SIM lama tetap berlaku selama proses verifikasi.</Text>
            </View>
          )}

          <View style={styles.card}>
            <View style={styles.field}>
              <View style={styles.rowBetween}>
                <Text style={styles.label}>Nomor SIM C</Text>
                <Text style={styles.counter}>{simNumber.length}/{SIM_LENGTH} Digit</Text>
              </View>
              <TextInput
                style={[styles.input, errors.simNumber && styles.inputError]}
                value={simNumber}
                onChangeText={(value) => { setSimNumber(value.replace(/\D/g, "").slice(0, SIM_LENGTH)); clearError("simNumber"); }}
                placeholder="123456789012"
                placeholderTextColor={colors.disabled}
                keyboardType="number-pad"
                maxLength={SIM_LENGTH}
              />
              {errors.simNumber ? <Text style={styles.errorText}>{errors.simNumber}</Text> : null}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Masa Berlaku SIM C</Text>
              <TextInput
                style={[styles.input, errors.simExpiry && styles.inputError]}
                value={simExpiry}
                onChangeText={(value) => { setSimExpiry(formatDateInput(value)); clearError("simExpiry"); }}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={colors.disabled}
                keyboardType="number-pad"
                maxLength={10}
              />
              {errors.simExpiry ? <Text style={styles.errorText}>{errors.simExpiry}</Text> : null}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Foto Fisik SIM C</Text>
              <View style={[styles.photoBox, errors.simPhoto && styles.boxError]}>
                {simPhoto ? (
                  <Image source={{ uri: simPhoto }} style={styles.photo} resizeMode="cover" />
                ) : (
                  <>
                    <View style={styles.photoIcon}>
                      <MaterialCommunityIcons name="card-account-details-outline" size={20} color={colors.primaryDark} />
                    </View>
                    <Text style={styles.photoTitle}>Posisikan SIM C di Dalam Bingkai</Text>
                    <Text style={styles.photoSub}>Nomor dan masa berlaku harus terlihat jelas</Text>
                  </>
                )}
              </View>
              {errors.simPhoto ? <Text style={styles.errorText}>{errors.simPhoto}</Text> : null}

              <View style={styles.photoActions}>
                <Pressable style={({ pressed }) => [styles.photoButton, pressed && styles.pressed]} onPress={takePhoto} accessibilityRole="button">
                  <MaterialCommunityIcons name="camera-outline" size={16} color={colors.white} />
                  <Text style={styles.photoButtonText}>Kamera</Text>
                </Pressable>
                <Pressable style={({ pressed }) => [styles.photoButtonOutline, pressed && styles.pressed]} onPress={pickFromGallery} accessibilityRole="button">
                  <MaterialCommunityIcons name="image-outline" size={16} color={colors.primaryDark} />
                  <Text style={styles.photoButtonOutlineText}>Galeri</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [styles.saveButton, (pressed || unchanged) && styles.pressed]}
            onPress={submit}
            disabled={unchanged}
            accessibilityRole="button"
          >
            <Text style={styles.saveText}>Kirim Pengajuan</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  pressed: { opacity: 0.8 },
  header: { minHeight: 82, paddingTop: 32, paddingBottom: 4, backgroundColor: colors.primary, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, gap: 4 },
  backButton: { width: 28, alignItems: "flex-start", justifyContent: "center" },
  headerTitle: { color: colors.white, fontFamily: fonts.medium, fontSize: 14 },
  content: { paddingHorizontal: 14, paddingTop: 16, paddingBottom: 20, gap: 12 },

  pendingBanner: { flexDirection: "row", gap: 8, backgroundColor: colors.warningBg, borderRadius: 12, padding: 12 },
  pendingBannerText: { flex: 1, fontFamily: fonts.regular, fontSize: 10.5, lineHeight: 15, color: colors.warningText },
  infoBanner: { flexDirection: "row", gap: 8, backgroundColor: colors.incomeTint, borderRadius: 12, padding: 12 },
  infoBannerText: { flex: 1, fontFamily: fonts.regular, fontSize: 10.5, lineHeight: 15, color: colors.textSecondary },

  card: { backgroundColor: colors.white, borderRadius: 14, padding: 14, gap: 14 },
  field: { gap: 6 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  label: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.textPrimary },
  counter: { fontFamily: fonts.regular, fontSize: 9, color: colors.textMuted },
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: INPUT_BORDER, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 11, fontFamily: fonts.regular, fontSize: 12.5, color: colors.textPrimary },
  inputError: { borderColor: colors.danger },
  errorText: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.danger },

  photoBox: { height: 150, borderRadius: 10, backgroundColor: colors.incomeTint, borderWidth: 1.5, borderStyle: "dashed", borderColor: colors.segmentBorder, alignItems: "center", justifyContent: "center", gap: 6, overflow: "hidden" },
  boxError: { borderColor: colors.danger },
  photo: { width: "100%", height: "100%" },
  photoIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  photoTitle: { fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.textPrimary, textAlign: "center", paddingHorizontal: 12 },
  photoSub: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.textSecondary, textAlign: "center", paddingHorizontal: 12 },
  photoActions: { flexDirection: "row", gap: 8 },
  photoButton: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.primaryDark, borderRadius: 8, paddingVertical: 11 },
  photoButtonText: { fontFamily: fonts.semiBold, fontSize: 11.5, color: colors.white },
  photoButtonOutline: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.primaryDark, borderRadius: 8, paddingVertical: 11 },
  photoButtonOutlineText: { fontFamily: fonts.semiBold, fontSize: 11.5, color: colors.primaryDark },

  footer: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 14, backgroundColor: colors.background },
  saveButton: { backgroundColor: colors.primaryDark, borderRadius: 10, paddingVertical: 13, alignItems: "center" },
  saveText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
});
