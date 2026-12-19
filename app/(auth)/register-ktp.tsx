import { useRef, useState } from "react";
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
  type ScrollViewInstance,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { RegisterTopBar, StepProgress, StepTitle } from "../../components/auth/RegisterStepHeader";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import { useRegisterStore } from "../../store/registerStore";
import { acceptAsset } from "../../utils/photo";

const CURRENT_STEP = 2;
const NIK_LENGTH = 16;
const INPUT_BORDER = "#d1d5db";

type FieldKey = "nik" | "ktp" | "selfie";
type Errors = Partial<Record<FieldKey, string>>;

// NIK: 6 digit wilayah, lalu tanggal lahir DDMMYY (perempuan: tanggal + 40), lalu 4 digit urut.
// Cek ringan saja: tanggal dan bulan masuk akal. Selebihnya diverifikasi saat peninjauan dokumen.
function validateNik(nik: string): string | undefined {
  if (nik.length !== NIK_LENGTH) return "NIK harus 16 digit.";
  const day = Number(nik.slice(6, 8));
  const month = Number(nik.slice(8, 10));
  const dayOk = (day >= 1 && day <= 31) || (day >= 41 && day <= 71);
  if (!dayOk || month < 1 || month > 12) return "NIK tidak valid, periksa kembali sesuai e-KTP.";
  return undefined;
}

export default function RegisterKtpScreen() {
  const router = useRouter();
  const saved = useRegisterStore((state) => state.identity);
  const setIdentity = useRegisterStore((state) => state.setIdentity);

  const [nik, setNik] = useState(saved.nik);
  const [ktpUri, setKtpUri] = useState<string | null>(saved.ktpUri);
  const [selfieUri, setSelfieUri] = useState<string | null>(saved.selfieUri);
  const [errors, setErrors] = useState<Errors>({});

  // Posisi tiap kartu, untuk menggulir ke bagian pertama yang salah
  const scrollRef = useRef<ScrollViewInstance>(null);
  const cardY = useRef<Partial<Record<FieldKey, number>>>({});
  const track = (key: FieldKey) => (event: { nativeEvent: { layout: { y: number } } }) => {
    cardY.current[key] = event.nativeEvent.layout.y;
  };
  const clearError = (key: FieldKey) =>
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));

  const takeKtpWithCamera = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Izin kamera diperlukan", "Aktifkan izin kamera untuk memotret e-KTP.");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [86, 54], // rasio kartu e-KTP
        quality: 0.8,
      });
      if (result.canceled) return;
      const uri = acceptAsset(result.assets[0]);
      if (uri) {
        setKtpUri(uri);
        clearError("ktp");
      }
    } catch {
      Alert.alert("Gagal membuka kamera", "Coba lagi sebentar.");
    }
  };

  const pickKtpFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [86, 54],
        quality: 0.8,
      });
      if (result.canceled) return;
      const uri = acceptAsset(result.assets[0]);
      if (uri) {
        setKtpUri(uri);
        clearError("ktp");
      }
    } catch {
      Alert.alert("Gagal membuka galeri", "Coba lagi sebentar.");
    }
  };

  // Tombol putar di pojok foto: ganti foto e-KTP
  const replaceKtp = () =>
    Alert.alert("Ganti foto e-KTP", "Pilih sumber foto.", [
      { text: "Kamera", onPress: takeKtpWithCamera },
      { text: "Galeri", onPress: pickKtpFromGallery },
      { text: "Batal", style: "cancel" },
    ]);

  const takeSelfie = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Izin kamera diperlukan", "Aktifkan izin kamera untuk mengambil selfie.");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        cameraType: ImagePicker.CameraType.front,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (result.canceled) return;
      const uri = acceptAsset(result.assets[0]);
      if (uri) {
        setSelfieUri(uri);
        clearError("selfie");
      }
    } catch {
      Alert.alert("Gagal membuka kamera", "Coba lagi sebentar.");
    }
  };

  const next = () => {
    const found: Errors = {};
    const nikError = validateNik(nik);
    if (nikError) found.nik = nikError;
    if (!ktpUri) found.ktp = "Foto e-KTP wajib diunggah.";
    if (!selfieUri) found.selfie = "Foto selfie wajib diambil.";
    setErrors(found);

    const firstKey = (Object.keys(found) as FieldKey[])[0];
    if (firstKey) {
      scrollRef.current?.scrollTo({ y: Math.max(0, (cardY.current[firstKey] ?? 0) - 12), animated: true });
      return;
    }

    setIdentity({ nik, ktpUri, selfieUri });
    router.push("/register-sim");
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <RegisterTopBar onBack={() => router.back()} />

      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <StepProgress step={CURRENT_STEP} />
          <StepTitle step={CURRENT_STEP} title="Dokumen Identitas (KTP)" />

          {/* NIK */}
          <View style={styles.card} onLayout={track("nik")}>
            <View style={styles.rowBetween}>
              <Text style={styles.label}>
                Nomor Induk Kependudukan (NIK)
                <Text style={styles.required}> *</Text>
              </Text>
              <Text style={styles.counter}>
                {nik.length}/{NIK_LENGTH} Digit
              </Text>
            </View>
            <View>
              <MaterialCommunityIcons name="card-account-details-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, errors.nik && styles.inputError]}
                value={nik}
                onChangeText={(value) => {
                  setNik(value.replace(/\D/g, "").slice(0, NIK_LENGTH));
                  clearError("nik");
                }}
                placeholder="3201••••••••••••"
                placeholderTextColor={colors.disabled}
                keyboardType="number-pad"
                maxLength={NIK_LENGTH}
              />
            </View>
            {errors.nik ? (
              <Text style={styles.errorText}>{errors.nik}</Text>
            ) : (
              <Text style={styles.helper}>Pastikan 16 digit sesuai fisik e-KTP asli Anda.</Text>
            )}
          </View>

          {/* Foto e-KTP */}
          <View style={styles.card} onLayout={track("ktp")}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Foto e-KTP Asli</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Wajib</Text>
              </View>
            </View>
            <Text style={styles.cardSub}>Wajah, NIK, dan alamat harus terbaca jelas</Text>

            <View style={[styles.ktpBox, errors.ktp && styles.boxError]}>
              {ktpUri ? (
                <>
                  <Image source={{ uri: ktpUri }} style={styles.ktpImage} resizeMode="cover" />
                  <Pressable
                    style={styles.replaceButton}
                    onPress={replaceKtp}
                    accessibilityRole="button"
                    accessibilityLabel="Ganti foto e-KTP"
                  >
                    <MaterialCommunityIcons name="refresh" size={16} color={colors.white} />
                  </Pressable>
                </>
              ) : (
                <View style={styles.ktpEmpty}>
                  <MaterialCommunityIcons name="card-account-details-outline" size={38} color={colors.textMuted} />
                  <Text style={styles.emptyText}>Belum ada foto e-KTP</Text>
                </View>
              )}
            </View>

            <View style={styles.buttonRow}>
              <Pressable
                style={({ pressed }) => [styles.cameraButton, pressed && styles.pressed]}
                onPress={takeKtpWithCamera}
                accessibilityRole="button"
              >
                <MaterialCommunityIcons name="camera-outline" size={15} color={colors.white} />
                <Text style={styles.cameraText}>Kamera</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.galleryButton, pressed && styles.pressed]}
                onPress={pickKtpFromGallery}
                accessibilityRole="button"
              >
                <MaterialCommunityIcons name="image-multiple-outline" size={15} color={colors.textPrimary} />
                <Text style={styles.galleryText}>Galeri</Text>
              </Pressable>
            </View>
            {errors.ktp ? <Text style={styles.errorText}>{errors.ktp}</Text> : null}
            <Text style={styles.formatNote}>Format JPG/PNG, maksimal 5 MB</Text>
          </View>

          {/* Selfie */}
          <View style={styles.card} onLayout={track("selfie")}>
            <Text style={styles.cardTitle}>Verifikasi Wajah (Selfie)</Text>
            <Text style={styles.cardSub}>Foto selfie tegak tanpa kacamata hitam/masker</Text>

            <View style={styles.selfieRow}>
              <View style={[styles.faceBox, errors.selfie && styles.boxError]}>
                {selfieUri ? (
                  <Image source={{ uri: selfieUri }} style={styles.faceImage} resizeMode="cover" />
                ) : (
                  <>
                    <MaterialCommunityIcons name="face-man-shimmer-outline" size={34} color={colors.textMuted} />
                    <Text style={styles.faceLabel}>Area Wajah</Text>
                  </>
                )}
              </View>

              <View style={styles.selfieSide}>
                <Tip ok text="Pencahayaan terang" />
                <Tip ok text="Pandangan lurus ke kamera" />
                <Tip text="Lepas topi dan kacamata" />
                <Pressable
                  style={({ pressed }) => [styles.selfieButton, pressed && styles.pressed]}
                  onPress={takeSelfie}
                  accessibilityRole="button"
                >
                  <MaterialCommunityIcons name="camera-outline" size={15} color={colors.white} />
                  <Text style={styles.cameraText}>{selfieUri ? "Ambil Ulang" : "Ambil Selfie"}</Text>
                </Pressable>
              </View>
            </View>
            {errors.selfie ? <Text style={styles.errorText}>{errors.selfie}</Text> : null}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [styles.nextButton, pressed && styles.pressed]}
            onPress={next}
            accessibilityRole="button"
          >
            <Text style={styles.nextText}>Berikutnya</Text>
          </Pressable>
          <View style={styles.secureRow}>
            <MaterialCommunityIcons name="lock-outline" size={11} color={colors.textMuted} />
            <Text style={styles.secureText}>Data terlindungi enkripsi</Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Satu baris petunjuk selfie: centang hijau (lakukan) atau silang merah (hindari)
function Tip({ text, ok }: { text: string; ok?: boolean }) {
  return (
    <View style={styles.tipRow}>
      <MaterialCommunityIcons
        name={ok ? "check" : "close"}
        size={13}
        color={ok ? colors.primaryDark : colors.danger}
      />
      <Text style={styles.tipText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  pressed: { opacity: 0.8 },
  content: { paddingHorizontal: 14, paddingBottom: 20, gap: 12 },

  card: { backgroundColor: colors.white, borderRadius: 12, padding: 12, gap: 8 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  label: { flex: 1, fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.textPrimary },
  required: { color: colors.danger },
  counter: { fontFamily: fonts.regular, fontSize: 9, color: colors.textMuted },
  helper: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.textMuted },
  errorText: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.danger },

  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: INPUT_BORDER, borderRadius: 8, paddingLeft: 38, paddingRight: 12, paddingVertical: 10, fontFamily: fonts.regular, fontSize: 12, color: colors.textPrimary, letterSpacing: 0.5 },
  inputError: { borderColor: colors.danger },
  inputIcon: { position: "absolute", left: 12, top: 11, zIndex: 1 },

  cardTitle: { fontFamily: fonts.bold, fontSize: 12, color: colors.textPrimary },
  cardSub: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.textSecondary, marginTop: -4 },
  badge: { backgroundColor: colors.successBg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontFamily: fonts.semiBold, fontSize: 8.5, color: colors.successText },

  ktpBox: { height: 150, borderRadius: 10, backgroundColor: colors.neutralBg, overflow: "hidden", borderWidth: 1, borderColor: "transparent" },
  boxError: { borderColor: colors.danger },
  ktpImage: { width: "100%", height: "100%" },
  ktpEmpty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 6 },
  emptyText: { fontFamily: fonts.medium, fontSize: 10, color: colors.textMuted },
  replaceButton: { position: "absolute", top: 8, right: 8, width: 28, height: 28, borderRadius: 14, backgroundColor: "rgba(17,24,39,0.75)", alignItems: "center", justifyContent: "center" },

  buttonRow: { flexDirection: "row", gap: 10 },
  cameraButton: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.primaryDark, borderRadius: 8, paddingVertical: 10 },
  cameraText: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.white },
  galleryButton: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.incomeTint, borderRadius: 8, paddingVertical: 10 },
  galleryText: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.textPrimary },
  formatNote: { fontFamily: fonts.regular, fontSize: 9, color: colors.textMuted, textAlign: "center" },

  selfieRow: { flexDirection: "row", gap: 12, alignItems: "center" },
  faceBox: { width: 112, height: 112, borderRadius: 28, backgroundColor: colors.incomeTint, alignItems: "center", justifyContent: "center", gap: 2, overflow: "hidden", borderWidth: 1, borderColor: "transparent" },
  faceImage: { width: "100%", height: "100%" },
  faceLabel: { fontFamily: fonts.medium, fontSize: 9, color: colors.textSecondary },
  selfieSide: { flex: 1, gap: 6 },
  tipRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  tipText: { flex: 1, fontFamily: fonts.regular, fontSize: 10, color: colors.textPrimary },
  selfieButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.primaryDark, borderRadius: 8, paddingVertical: 9, marginTop: 4 },

  footer: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 12, backgroundColor: colors.background, gap: 6 },
  nextButton: { backgroundColor: colors.primaryDark, borderRadius: 10, paddingVertical: 13, alignItems: "center" },
  nextText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
  secureRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4 },
  secureText: { fontFamily: fonts.regular, fontSize: 9, color: colors.textMuted },
});
