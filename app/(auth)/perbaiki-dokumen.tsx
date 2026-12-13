import { useRef, useState } from "react";
import {
  Alert,
  Linking,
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
import { RegisterTopBar } from "../../components/auth/RegisterStepHeader";
import {
  PhotoViewer,
  PreviousUpload,
  RED_DARK,
  RevisionNote,
  RevisionPill,
  RevisionUploadCard,
} from "../../components/auth/RevisionParts";
import { colors } from "../../constants/colors";
import { MOCK_REVISION_DOCS } from "../../constants/registrationRevision";
import { ADMIN_PHONE } from "../../constants/support";
import { fonts } from "../../constants/typography";
import { useRegisterStore } from "../../store/registerStore";
import { acceptAsset } from "../../utils/photo";
import {
  PLATE_PATTERN,
  formatDateInput,
  formatPlate,
  isFutureOrToday,
  parseDateInput,
} from "../../utils/revisionFormat";

const INPUT_BORDER = "#d1d5db";
const [SIM_DOC, STNK_DOC] = MOCK_REVISION_DOCS;

type FieldKey = "simPhoto" | "simNumber" | "simExpiry" | "stnkPhoto" | "plate" | "taxExpiry";
type Errors = Partial<Record<FieldKey, string>>;

const baseName = (uri: string | null, fallback: string) => (uri ? uri.split("/").pop() ?? fallback : fallback);

// Unggah ulang dokumen yang ditolak: langkah 1 SIM C, langkah 2 STNK motor.
export default function RevisionFormScreen() {
  const router = useRouter();
  const oldStnkUri = useRegisterStore((state) => state.vehicle.stnkPhotoUri);
  const savedPlate = useRegisterStore((state) => state.vehicle.plate);
  const submitRevision = useRegisterStore((state) => state.submitRevision);

  const [step, setStep] = useState<0 | 1>(0);
  const [simPhoto, setSimPhoto] = useState<string | null>(null);
  const [simNumber, setSimNumber] = useState("");
  const [simExpiry, setSimExpiry] = useState("");
  const [stnkPhoto, setStnkPhoto] = useState<string | null>(null);
  const [plate, setPlate] = useState(savedPlate);
  const [taxExpiry, setTaxExpiry] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [viewing, setViewing] = useState<string | null>(null);

  const scrollRef = useRef<ScrollViewInstance>(null);
  const blockY = useRef<Partial<Record<FieldKey, number>>>({});
  const track = (key: FieldKey) => (event: { nativeEvent: { layout: { y: number } } }) => {
    blockY.current[key] = event.nativeEvent.layout.y;
  };
  const clearError = (key: FieldKey) =>
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  const scrollToError = (key: FieldKey) =>
    scrollRef.current?.scrollTo({ y: Math.max(0, (blockY.current[key] ?? 0) - 12), animated: true });

  const takePhoto = async (onDone: (uri: string) => void) => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Izin kamera diperlukan", "Aktifkan izin kamera untuk mengambil foto.");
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
      if (uri) onDone(uri);
    } catch {
      Alert.alert("Gagal membuka kamera", "Coba lagi sebentar.");
    }
  };

  const pickFromGallery = async (onDone: (uri: string) => void) => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      if (result.canceled) return;
      const uri = acceptAsset(result.assets[0]);
      if (uri) onDone(uri);
    } catch {
      Alert.alert("Gagal membuka galeri", "Coba lagi sebentar.");
    }
  };

  const validateSim = (): boolean => {
    const found: Errors = {};
    if (!simPhoto) found.simPhoto = "Foto fisik SIM C wajib diunggah.";
    if (simNumber.length !== 16) found.simNumber = "Nomor SIM C terdiri dari 16 digit.";
    const expiry = parseDateInput(simExpiry);
    if (!expiry) found.simExpiry = "Isi tanggal dengan format DD/MM/YYYY.";
    else if (!isFutureOrToday(expiry)) found.simExpiry = "SIM sudah kedaluwarsa. Gunakan SIM yang masih berlaku.";
    setErrors((prev) => ({ ...prev, ...found, simPhoto: found.simPhoto, simNumber: found.simNumber, simExpiry: found.simExpiry }));
    const first = (["simPhoto", "simNumber", "simExpiry"] as FieldKey[]).find((key) => found[key]);
    if (first) scrollToError(first);
    return !first;
  };

  const validateStnk = (): boolean => {
    const found: Errors = {};
    if (!stnkPhoto) found.stnkPhoto = "Foto STNK / SKPD wajib diunggah.";
    if (!PLATE_PATTERN.test(plate)) found.plate = "Format plat belum benar, mis. B 4821 TKV.";
    const tax = parseDateInput(taxExpiry);
    if (!tax) found.taxExpiry = "Isi tanggal dengan format DD/MM/YYYY.";
    else if (!isFutureOrToday(tax)) found.taxExpiry = "Masa berlaku pajak sudah lewat. Gunakan SKPD terbaru.";
    setErrors((prev) => ({ ...prev, stnkPhoto: found.stnkPhoto, plate: found.plate, taxExpiry: found.taxExpiry }));
    const first = (["stnkPhoto", "plate", "taxExpiry"] as FieldKey[]).find((key) => found[key]);
    if (first) scrollToError(first);
    return !first;
  };

  const next = () => {
    if (!validateSim()) return;
    setStep(1);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const submit = () => {
    if (!validateStnk() || !simPhoto || !stnkPhoto) return;
    // TODO: kirim dokumen perbaikan ke backend, lalu pakai nomor tiket dari server
    submitRevision({ simPhotoUri: simPhoto, simNumber, simExpiry, stnkPhotoUri: stnkPhoto, plate, taxExpiry });
    router.replace("/perbaikan-terkirim");
  };

  const goBack = () => {
    if (step === 1) {
      setStep(0);
      scrollRef.current?.scrollTo({ y: 0, animated: false });
      return;
    }
    router.back();
  };

  const askCs = () => {
    if (!ADMIN_PHONE) {
      Alert.alert("Nomor belum tersedia", "Nomor Tim CS belum ada untuk saat ini.");
      return;
    }
    Linking.openURL(`tel:${ADMIN_PHONE}`);
  };

  const doc = step === 0 ? SIM_DOC : STNK_DOC;
  const previousUri = step === 0 ? null : oldStnkUri;

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <RegisterTopBar title="Perbaiki Dokumen" onBack={goBack} />

      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.banner}>
            <View style={styles.bannerIcon}>
              <MaterialCommunityIcons name="clipboard-alert-outline" size={18} color="#c2410c" />
            </View>
            <View style={styles.flex}>
              <Text style={styles.bannerTitle}>Perhatian Driver</Text>
              <Text style={styles.bannerText}>
                Perbaiki {MOCK_REVISION_DOCS.length} dokumen yang ditolak agar akun driver Anda dapat
                segera aktif untuk mengirim produk belanjaan pasar.
              </Text>
            </View>
          </View>

          <View style={styles.sectionHead}>
            <View style={styles.sectionNumber}>
              <Text style={styles.sectionNumberText}>{step + 1}</Text>
            </View>
            <Text style={[styles.sectionTitle, styles.flex]}>{doc.formTitle}</Text>
            <RevisionPill />
          </View>

          <RevisionNote text={doc.note} />
          <PreviousUpload
            uri={previousUri}
            reason={doc.rejectReason}
            fileName={baseName(previousUri, doc.previousFile)}
            onView={() =>
              previousUri
                ? setViewing(previousUri)
                : Alert.alert("Foto tidak tersedia", "Foto lama tidak dapat ditampilkan.")
            }
          />

          {step === 0 ? (
            <>
              <View onLayout={track("simPhoto")}>
                <RevisionUploadCard
                  title="Foto Fisik SIM C"
                  description="Foto SIM C asli dengan pencahayaan terang, seluruh bagian kartu terlihat jelas, tanpa pantulan flash."
                  uri={simPhoto}
                  error={errors.simPhoto}
                  onCamera={() => takePhoto((uri) => { setSimPhoto(uri); clearError("simPhoto"); })}
                  onGallery={() => pickFromGallery((uri) => { setSimPhoto(uri); clearError("simPhoto"); })}
                />
              </View>

              <View style={styles.field} onLayout={track("simNumber")}>
                <Text style={styles.label}>Nomor SIM C</Text>
                <View>
                  <TextInput
                    style={[styles.input, styles.inputWithIcon, errors.simNumber && styles.inputError]}
                    value={simNumber}
                    onChangeText={(value) => { setSimNumber(value.replace(/\D/g, "").slice(0, 16)); clearError("simNumber"); }}
                    placeholder="16 digit nomor SIM C"
                    placeholderTextColor={colors.disabled}
                    keyboardType="number-pad"
                    maxLength={16}
                  />
                  <MaterialCommunityIcons name="card-account-details-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                </View>
                {errors.simNumber ? (
                  <Text style={styles.errorText}>{errors.simNumber}</Text>
                ) : (
                  <Text style={styles.helper}>Sesuaikan jika nomor pada kartu lama salah ketik</Text>
                )}
              </View>

              <View style={styles.field} onLayout={track("simExpiry")}>
                <Text style={styles.label}>Masa Berlaku SIM C</Text>
                <View>
                  <TextInput
                    style={[styles.input, styles.inputWithIcon, errors.simExpiry && styles.inputError]}
                    value={simExpiry}
                    onChangeText={(value) => { setSimExpiry(formatDateInput(value)); clearError("simExpiry"); }}
                    placeholder="DD/MM/YYYY"
                    placeholderTextColor={colors.disabled}
                    keyboardType="number-pad"
                    maxLength={10}
                  />
                  <MaterialCommunityIcons name="calendar-month-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                </View>
                {errors.simExpiry ? <Text style={styles.errorText}>{errors.simExpiry}</Text> : null}
              </View>
            </>
          ) : (
            <>
              <View onLayout={track("stnkPhoto")}>
                <RevisionUploadCard
                  title="Foto STNK Aktif"
                  description="Foto lembar SKPD (bukti pelunasan pajak tahunan terbaru) dengan stempel validasi Samsat aktif."
                  uri={stnkPhoto}
                  error={errors.stnkPhoto}
                  onCamera={() => takePhoto((uri) => { setStnkPhoto(uri); clearError("stnkPhoto"); })}
                  onGallery={() => pickFromGallery((uri) => { setStnkPhoto(uri); clearError("stnkPhoto"); })}
                />
              </View>

              <View style={styles.field} onLayout={track("plate")}>
                <Text style={styles.label}>Nomor Polisi / Plat Motor Operasional</Text>
                <View>
                  <TextInput
                    style={[styles.input, styles.inputWithIcon, errors.plate && styles.inputError]}
                    value={plate}
                    onChangeText={(value) => { setPlate(formatPlate(value)); clearError("plate"); }}
                    placeholder="B 4821 TKV"
                    placeholderTextColor={colors.disabled}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    maxLength={11}
                  />
                  <MaterialCommunityIcons name="motorbike" size={18} color={colors.textMuted} style={styles.inputIcon} />
                </View>
                {errors.plate ? <Text style={styles.errorText}>{errors.plate}</Text> : null}
              </View>

              <View style={styles.field} onLayout={track("taxExpiry")}>
                <Text style={styles.label}>Tanggal Pajak Berlaku Baru (SKPD)</Text>
                <View>
                  <TextInput
                    style={[styles.input, styles.inputWithIcon, errors.taxExpiry && styles.inputError]}
                    value={taxExpiry}
                    onChangeText={(value) => { setTaxExpiry(formatDateInput(value)); clearError("taxExpiry"); }}
                    placeholder="DD/MM/YYYY"
                    placeholderTextColor={colors.disabled}
                    keyboardType="number-pad"
                    maxLength={10}
                  />
                  <MaterialCommunityIcons name="calendar-month-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                </View>
                {errors.taxExpiry ? (
                  <Text style={styles.errorText}>{errors.taxExpiry}</Text>
                ) : (
                  <Text style={styles.helper}>Masukkan tanggal masa berlaku pajak yang tercantum di lembar PKB baru.</Text>
                )}
              </View>
            </>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <Pressable style={styles.csRow} onPress={askCs} accessibilityRole="button">
            <MaterialCommunityIcons name="headset" size={13} color={colors.primaryDark} />
            <Text style={styles.csText}>
              Butuh bantuan verifikasi dokumen? <Text style={styles.csLink}>Chat Tim CS</Text>
            </Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.button, step === 1 && styles.buttonSubmit, pressed && styles.pressed]}
            onPress={step === 0 ? next : submit}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>{step === 0 ? "Berikutnya" : "Kirim Dokumen Perbaikan"}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <PhotoViewer uri={viewing} onClose={() => setViewing(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  pressed: { opacity: 0.85 },
  content: { paddingHorizontal: 14, paddingBottom: 16, gap: 12 },
  banner: { flexDirection: "row", gap: 10, backgroundColor: "#fff1e6", borderRadius: 12, padding: 12 },
  bannerIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: "#fde0c8", alignItems: "center", justifyContent: "center" },
  bannerTitle: { fontFamily: fonts.bold, fontSize: 11, color: "#9a3412" },
  bannerText: { fontFamily: fonts.regular, fontSize: 9.5, lineHeight: 14, color: "#7c2d12", marginTop: 1 },
  sectionHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionNumber: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.danger, alignItems: "center", justifyContent: "center" },
  sectionNumberText: { fontFamily: fonts.bold, fontSize: 11, color: colors.white },
  sectionTitle: { fontFamily: fonts.bold, fontSize: 13, color: colors.textPrimary },
  field: { gap: 5 },
  label: { fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.textPrimary },
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: INPUT_BORDER, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontFamily: fonts.medium, fontSize: 11.5, color: colors.textPrimary },
  inputWithIcon: { paddingRight: 38 },
  inputIcon: { position: "absolute", right: 12, top: 12 },
  inputError: { borderColor: colors.danger },
  helper: { fontFamily: fonts.regular, fontSize: 9, color: colors.textMuted },
  errorText: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.danger },
  footer: { padding: 14, gap: 8, backgroundColor: colors.background },
  csRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  csText: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.textSecondary },
  csLink: { fontFamily: fonts.bold, color: colors.primaryDark },
  button: { backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  buttonSubmit: { backgroundColor: colors.primaryDark },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
});
