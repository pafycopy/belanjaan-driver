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
import { formatDateInput, isFutureOrToday, parseDateInput } from "../../utils/revisionFormat";

const CURRENT_STEP = 3;
const SIM_LENGTH = 12;
const INPUT_BORDER = "#d1d5db";

type FieldKey = "simNumber" | "simExpiry" | "simPhoto";
type Errors = Partial<Record<FieldKey, string>>;

// Langkah 3: Dokumen SIM C (nomor, masa berlaku, foto fisik)
export default function RegisterSimScreen() {
  const router = useRouter();
  const saved = useRegisterStore((state) => state.sim);
  const setSim = useRegisterStore((state) => state.setSim);

  const [simNumber, setSimNumber] = useState(saved.simNumber);
  const [simExpiry, setSimExpiry] = useState(saved.simExpiry);
  const [simPhoto, setSimPhoto] = useState<string | null>(saved.simPhotoUri);
  const [errors, setErrors] = useState<Errors>({});

  // Posisi tiap bagian, untuk menggulir ke bagian pertama yang salah
  const scrollRef = useRef<ScrollViewInstance>(null);
  const blockY = useRef<Partial<Record<FieldKey, number>>>({});
  const track = (key: FieldKey) => (event: { nativeEvent: { layout: { y: number } } }) => {
    blockY.current[key] = event.nativeEvent.layout.y;
  };
  const clearError = (key: FieldKey) =>
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));

  // Lencana "SIM Masih Aktif" / "SIM Kedaluwarsa" menyesuaikan tanggal yang diisi
  const expiryDate = parseDateInput(simExpiry);
  const expiryStatus = expiryDate ? (isFutureOrToday(expiryDate) ? "active" : "expired") : null;

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Izin kamera diperlukan", "Aktifkan izin kamera untuk memotret SIM C.");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      if (result.canceled) return;
      const uri = acceptAsset(result.assets[0]);
      if (uri) {
        setSimPhoto(uri);
        clearError("simPhoto");
      }
    } catch {
      Alert.alert("Gagal membuka kamera", "Coba lagi sebentar.");
    }
  };

  const next = () => {
    const found: Errors = {};
    if (simNumber.length !== SIM_LENGTH) found.simNumber = `Nomor SIM C terdiri dari ${SIM_LENGTH} digit.`;
    if (!expiryDate) found.simExpiry = "Isi tanggal dengan format DD/MM/YYYY.";
    else if (!isFutureOrToday(expiryDate)) found.simExpiry = "SIM sudah kedaluwarsa. Gunakan SIM yang masih berlaku.";
    if (!simPhoto) found.simPhoto = "Foto fisik SIM C wajib diambil.";
    setErrors(found);

    const order: FieldKey[] = ["simNumber", "simExpiry", "simPhoto"];
    const first = order.find((key) => found[key]);
    if (first) {
      scrollRef.current?.scrollTo({ y: Math.max(0, (blockY.current[first] ?? 0) - 12), animated: true });
      return;
    }

    setSim({ simNumber, simExpiry, simPhotoUri: simPhoto });
    router.push("/register-motor");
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
          <StepTitle step={CURRENT_STEP} title="Dokumen SIM (Surat Izin Mengemudi)" />

          {/* Nomor SIM C */}
          <View style={styles.field} onLayout={track("simNumber")}>
            <View style={styles.rowBetween}>
              <Text style={styles.label}>
                Nomor SIM C (Sepeda Motor)
                <Text style={styles.required}> *</Text>
              </Text>
              <Text style={styles.counter}>
                {simNumber.length}/{SIM_LENGTH} Digit
              </Text>
            </View>
            <View>
              <MaterialCommunityIcons name="motorbike" size={18} color={colors.textMuted} style={styles.inputIconLeft} />
              <TextInput
                style={[styles.input, styles.inputLeftIcon, errors.simNumber && styles.inputError]}
                value={simNumber}
                onChangeText={(value) => {
                  setSimNumber(value.replace(/\D/g, "").slice(0, SIM_LENGTH));
                  clearError("simNumber");
                }}
                placeholder="123456789012"
                placeholderTextColor={colors.disabled}
                keyboardType="number-pad"
                maxLength={SIM_LENGTH}
              />
            </View>
            {errors.simNumber ? <Text style={styles.errorText}>{errors.simNumber}</Text> : null}
          </View>

          {/* Masa berlaku */}
          <View style={styles.field} onLayout={track("simExpiry")}>
            <View style={styles.rowBetween}>
              <Text style={styles.label}>
                Masa Berlaku SIM
                <Text style={styles.required}> *</Text>
              </Text>
              {expiryStatus ? (
                <View style={[styles.statusBadge, expiryStatus === "expired" && styles.statusBadgeExpired]}>
                  <MaterialCommunityIcons
                    name={expiryStatus === "active" ? "check-circle" : "alert-circle"}
                    size={11}
                    color={expiryStatus === "active" ? colors.primaryDark : colors.danger}
                  />
                  <Text style={[styles.statusText, expiryStatus === "expired" && styles.statusTextExpired]}>
                    {expiryStatus === "active" ? "SIM Masih Aktif" : "SIM Kedaluwarsa"}
                  </Text>
                </View>
              ) : null}
            </View>
            <View>
              <MaterialCommunityIcons name="calendar-month-outline" size={18} color={colors.textMuted} style={styles.inputIconLeft} />
              <TextInput
                style={[styles.input, styles.inputLeftIcon, errors.simExpiry && styles.inputError]}
                value={simExpiry}
                onChangeText={(value) => {
                  setSimExpiry(formatDateInput(value));
                  clearError("simExpiry");
                }}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={colors.disabled}
                keyboardType="number-pad"
                maxLength={10}
              />
            </View>
            {errors.simExpiry ? (
              <Text style={styles.errorText}>{errors.simExpiry}</Text>
            ) : (
              <Text style={styles.helper}>Format: Tanggal / Bulan / Tahun berakhir SIM C Anda.</Text>
            )}
          </View>

          {/* Foto fisik SIM C */}
          <View style={styles.card} onLayout={track("simPhoto")}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Foto Fisik SIM C</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Wajib</Text>
              </View>
            </View>
            <Text style={styles.cardSub}>Pastikan masa berlaku dan nomor SIM tidak terpotong</Text>

            <View style={[styles.photoBox, errors.simPhoto && styles.boxError]}>
              {simPhoto ? (
                <Image source={{ uri: simPhoto }} style={styles.photo} resizeMode="cover" />
              ) : (
                <>
                  <View style={styles.photoIcon}>
                    <MaterialCommunityIcons name="card-account-details-outline" size={20} color={colors.primaryDark} />
                  </View>
                  <Text style={styles.photoTitle}>Posisikan SIM C di Dalam Bingkai</Text>
                  <Text style={styles.photoSub}>Nomor SIM dan foto harus terlihat jernih</Text>
                </>
              )}
            </View>
            {errors.simPhoto ? <Text style={styles.errorText}>{errors.simPhoto}</Text> : null}

            <Pressable
              style={({ pressed }) => [styles.photoButton, pressed && styles.pressed]}
              onPress={takePhoto}
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="camera-outline" size={16} color={colors.white} />
              <Text style={styles.photoButtonText}>{simPhoto ? "Ambil Ulang Foto SIM C" : "Ambil Foto SIM C"}</Text>
            </Pressable>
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

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  pressed: { opacity: 0.8 },
  content: { paddingHorizontal: 14, paddingBottom: 20, gap: 12 },

  field: { gap: 6 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  label: { flex: 1, fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.textPrimary },
  required: { color: colors.danger },
  counter: { fontFamily: fonts.regular, fontSize: 9, color: colors.textMuted },
  helper: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.textMuted },
  errorText: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.danger },

  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: INPUT_BORDER, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 11, fontFamily: fonts.regular, fontSize: 12, color: colors.textPrimary, letterSpacing: 0.5 },
  inputLeftIcon: { paddingLeft: 38 },
  inputError: { borderColor: colors.danger },
  inputIconLeft: { position: "absolute", left: 12, top: 12, zIndex: 1 },

  statusBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: colors.successBg, borderWidth: 1, borderColor: colors.primary, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  statusBadgeExpired: { backgroundColor: "#fee2e2", borderColor: colors.danger },
  statusText: { fontFamily: fonts.semiBold, fontSize: 8.5, color: colors.successText },
  statusTextExpired: { color: colors.danger },

  card: { backgroundColor: colors.white, borderRadius: 12, padding: 12, gap: 8 },
  cardTitle: { fontFamily: fonts.bold, fontSize: 12, color: colors.textPrimary },
  cardSub: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.textSecondary, marginTop: -4 },
  badge: { backgroundColor: colors.successBg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontFamily: fonts.semiBold, fontSize: 8.5, color: colors.successText },

  photoBox: { height: 170, borderRadius: 10, backgroundColor: colors.incomeTint, borderWidth: 1.5, borderStyle: "dashed", borderColor: colors.segmentBorder, alignItems: "center", justifyContent: "center", gap: 6, overflow: "hidden" },
  boxError: { borderColor: colors.danger },
  photo: { width: "100%", height: "100%" },
  photoIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  photoTitle: { fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.textPrimary, textAlign: "center", paddingHorizontal: 12 },
  photoSub: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.textSecondary, textAlign: "center", paddingHorizontal: 12 },
  photoButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.primaryDark, borderRadius: 8, paddingVertical: 11 },
  photoButtonText: { fontFamily: fonts.semiBold, fontSize: 11.5, color: colors.white },

  footer: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 12, backgroundColor: colors.background, gap: 6 },
  nextButton: { backgroundColor: colors.primaryDark, borderRadius: 10, paddingVertical: 13, alignItems: "center" },
  nextText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
  secureRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4 },
  secureText: { fontFamily: fonts.regular, fontSize: 9, color: colors.textMuted },
});
