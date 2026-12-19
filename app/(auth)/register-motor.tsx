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
import OptionSheet from "../../components/auth/OptionSheet";
import { RegisterTopBar, StepProgress, StepTitle } from "../../components/auth/RegisterStepHeader";
import { colors } from "../../constants/colors";
import { MIN_VEHICLE_YEAR, VEHICLE_BRANDS } from "../../constants/vehicles";
import { fonts } from "../../constants/typography";
import { useRegisterStore } from "../../store/registerStore";
import { acceptAsset } from "../../utils/photo";

const CURRENT_STEP = 4;
const INPUT_BORDER = "#d1d5db";
const AMBER = "#d97706";

type FieldKey = "brand" | "model" | "plate" | "color" | "year" | "vehiclePhoto" | "stnkPhoto";
type Errors = Partial<Record<FieldKey, string>>;

// "b4821txx" -> "B 4821 TXX" (huruf wilayah, angka, huruf belakang)
function formatPlate(raw: string): string {
  const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const match = /^([A-Z]{0,2})(\d{0,4})([A-Z]{0,3})/.exec(clean);
  if (!match) return "";
  return [match[1], match[2], match[3]].filter(Boolean).join(" ");
}

const PLATE_PATTERN = /^[A-Z]{1,2} \d{1,4} [A-Z]{1,3}$/;

export default function RegisterMotorScreen() {
  const router = useRouter();
  const saved = useRegisterStore((state) => state.vehicle);
  const setVehicle = useRegisterStore((state) => state.setVehicle);
  const markSubmitted = useRegisterStore((state) => state.markSubmitted);

  const [brand, setBrand] = useState(saved.brand);
  const [model, setModel] = useState(saved.model);
  const [plate, setPlate] = useState(saved.plate);
  const [color, setColor] = useState(saved.color);
  const [year, setYear] = useState(saved.year);
  const [vehiclePhoto, setVehiclePhoto] = useState<string | null>(saved.vehiclePhotoUri);
  const [stnkPhoto, setStnkPhoto] = useState<string | null>(saved.stnkPhotoUri);
  const [errors, setErrors] = useState<Errors>({});
  const [brandOpen, setBrandOpen] = useState(false);

  // Posisi tiap bagian, untuk menggulir ke bagian pertama yang salah
  const scrollRef = useRef<ScrollViewInstance>(null);
  const blockY = useRef<Partial<Record<FieldKey, number>>>({});
  const track = (key: FieldKey) => (event: { nativeEvent: { layout: { y: number } } }) => {
    blockY.current[key] = event.nativeEvent.layout.y;
  };
  const clearError = (key: FieldKey) =>
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));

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

  const submit = () => {
    const found: Errors = {};
    const yearNumber = Number(year);
    const thisYear = new Date().getFullYear();

    if (!brand) found.brand = "Pilih merek motor.";
    if (model.trim().length < 2) found.model = "Isi tipe / model.";
    if (!PLATE_PATTERN.test(plate)) found.plate = "Format plat belum benar, mis. B 4821 TXX.";
    if (color.trim().length < 3) found.color = "Isi warna body.";
    if (year.length !== 4) {
      found.year = "Isi tahun 4 digit.";
    } else if (yearNumber < MIN_VEHICLE_YEAR) {
      found.year = `Motor minimal tahun ${MIN_VEHICLE_YEAR}.`;
    } else if (yearNumber > thisYear) {
      found.year = "Tahun tidak boleh di masa depan.";
    }
    if (!vehiclePhoto) found.vehiclePhoto = "Foto sepeda motor wajib diambil.";
    if (!stnkPhoto) found.stnkPhoto = "Foto STNK wajib diambil.";
    setErrors(found);

    // Urutan di layar, supaya menggulir ke yang paling atas
    const order: FieldKey[] = ["brand", "model", "plate", "color", "year", "vehiclePhoto", "stnkPhoto"];
    const firstKey = order.find((key) => found[key]);
    if (firstKey) {
      scrollRef.current?.scrollTo({ y: Math.max(0, (blockY.current[firstKey] ?? 0) - 12), animated: true });
      return;
    }

    setVehicle({
      brand,
      model: model.trim(),
      plate,
      color: color.trim(),
      year,
      vehiclePhotoUri: vehiclePhoto,
      stnkPhotoUri: stnkPhoto,
    });
    // TODO: kirim seluruh data pendaftaran ke backend untuk diverifikasi tim operasional
    markSubmitted();
    router.replace("/register-status");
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
          <StepTitle step={CURRENT_STEP} title="Detail Spesifikasi Motor" />

          {/* Jenis kendaraan: sementara hanya sepeda motor */}
          <View style={styles.field}>
            <Text style={styles.label}>Jenis Kendaraan</Text>
            <View style={styles.vehicleType} accessibilityRole="radio" accessibilityState={{ selected: true }}>
              <View style={styles.vehicleIcon}>
                <MaterialCommunityIcons name="motorbike" size={18} color={colors.white} />
              </View>
              <Text style={styles.vehicleTypeText}>Sepeda Motor (Bebek / Matic / Manual)</Text>
              <View style={styles.vehicleCheck}>
                <MaterialCommunityIcons name="check" size={14} color={colors.primaryDark} />
              </View>
            </View>
          </View>

          <View style={styles.pair}>
            <View style={styles.pairItem} onLayout={track("brand")}>
              <Text style={styles.label}>Merek Motor</Text>
              <Pressable
                style={[styles.input, styles.select, errors.brand && styles.inputError]}
                onPress={() => setBrandOpen(true)}
                accessibilityRole="button"
              >
                <Text style={brand ? styles.selectValue : styles.selectPlaceholder} numberOfLines={1}>
                  {brand || "Pilih"}
                </Text>
                <MaterialCommunityIcons name="chevron-down" size={18} color={colors.textMuted} />
              </Pressable>
              {errors.brand ? <Text style={styles.errorText}>{errors.brand}</Text> : null}
            </View>

            <View style={styles.pairItem} onLayout={track("model")}>
              <Text style={styles.label}>Tipe / Model</Text>
              <TextInput
                style={[styles.input, errors.model && styles.inputError]}
                value={model}
                onChangeText={(value) => { setModel(value); clearError("model"); }}
                placeholder="Vario 150 FI"
                placeholderTextColor={colors.disabled}
                autoCapitalize="words"
              />
              {errors.model ? <Text style={styles.errorText}>{errors.model}</Text> : null}
            </View>
          </View>

          <View style={styles.pair}>
            <View style={styles.pairItem} onLayout={track("plate")}>
              <Text style={styles.label}>Plat Nomor</Text>
              <TextInput
                style={[styles.input, errors.plate && styles.inputError]}
                value={plate}
                onChangeText={(value) => { setPlate(formatPlate(value)); clearError("plate"); }}
                placeholder="B 4821 TXX"
                placeholderTextColor={colors.disabled}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={11}
              />
              {errors.plate ? <Text style={styles.errorText}>{errors.plate}</Text> : null}
            </View>

            <View style={styles.pairItem} onLayout={track("color")}>
              <Text style={styles.label}>Warna Body</Text>
              <TextInput
                style={[styles.input, errors.color && styles.inputError]}
                value={color}
                onChangeText={(value) => { setColor(value); clearError("color"); }}
                placeholder="Hitam Doff"
                placeholderTextColor={colors.disabled}
                autoCapitalize="words"
              />
              {errors.color ? <Text style={styles.errorText}>{errors.color}</Text> : null}
            </View>
          </View>

          <View style={styles.field} onLayout={track("year")}>
            <View style={styles.rowBetween}>
              <Text style={styles.label}>Tahun Pembuatan Kendaraan</Text>
              <Text style={styles.minYear}>Min. Thn {MIN_VEHICLE_YEAR}</Text>
            </View>
            <View>
              <TextInput
                style={[styles.input, styles.inputWithIcon, errors.year && styles.inputError]}
                value={year}
                onChangeText={(value) => { setYear(value.replace(/\D/g, "").slice(0, 4)); clearError("year"); }}
                placeholder="2021"
                placeholderTextColor={colors.disabled}
                keyboardType="number-pad"
                maxLength={4}
              />
              <MaterialCommunityIcons name="calendar-month-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
            </View>
            {errors.year ? <Text style={styles.errorText}>{errors.year}</Text> : null}
          </View>

          <Text style={styles.sectionLabel}>Verifikasi Fisik & Dokumen</Text>

          <View onLayout={track("vehiclePhoto")}>
            <PhotoCard
              title="Foto Sepeda Motor"
              subtitle="Tampak samping-depan"
              placeholderIcon="camera"
              placeholderText="Silahkan Foto Kendaraan Anda"
              buttonLabel="Kamera"
              retakeLabel="Ambil Ulang"
              uri={vehiclePhoto}
              error={errors.vehiclePhoto}
              onPress={() => takePhoto((uri) => { setVehiclePhoto(uri); clearError("vehiclePhoto"); })}
            />
          </View>

          <View onLayout={track("stnkPhoto")}>
            <PhotoCard
              title="Foto STNK Aktif"
              subtitle="Masa berlaku pajak & kesesuaian plat nomor"
              placeholderIcon="scan-helper"
              placeholderText="Silahkan Foto STNK (Pajak Aktif) Anda"
              buttonLabel="Ambil Foto STNK"
              retakeLabel="Ambil Ulang Foto STNK"
              uri={stnkPhoto}
              error={errors.stnkPhoto}
              onPress={() => takePhoto((uri) => { setStnkPhoto(uri); clearError("stnkPhoto"); })}
            />
          </View>

          <View style={styles.infoBanner}>
            <MaterialCommunityIcons name="check-decagram" size={22} color={colors.primaryDark} />
            <Text style={styles.infoText}>
              Verifikasi data STNK & kelayakan armada diproses tim operasional dalam{" "}
              <Text style={styles.infoBold}>15 menit</Text> pada jam kerja pasar (04:00 - 12:00 WIB).
            </Text>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [styles.submitButton, pressed && styles.pressed]}
            onPress={submit}
            accessibilityRole="button"
          >
            <Text style={styles.submitText}>Kirim Verifikasi Pendaftaran</Text>
          </Pressable>
          <View style={styles.secureRow}>
            <MaterialCommunityIcons name="lock-outline" size={11} color={colors.textMuted} />
            <Text style={styles.secureText}>Data terlindungi enkripsi</Text>
          </View>
        </View>
      </KeyboardAvoidingView>

      <OptionSheet
        visible={brandOpen}
        title="Pilih Merek Motor"
        options={VEHICLE_BRANDS}
        selected={brand}
        onSelect={(value) => { setBrand(value); clearError("brand"); }}
        onClose={() => setBrandOpen(false)}
      />
    </SafeAreaView>
  );
}

type PhotoCardProps = {
  title: string;
  subtitle: string;
  placeholderIcon: "camera" | "scan-helper";
  placeholderText: string;
  buttonLabel: string;
  retakeLabel: string;
  uri: string | null;
  error?: string;
  onPress: () => void;
};

function PhotoCard({
  title,
  subtitle,
  placeholderIcon,
  placeholderText,
  buttonLabel,
  retakeLabel,
  uri,
  error,
  onPress,
}: PhotoCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.cardTitle}>{title}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Wajib</Text>
        </View>
      </View>
      <Text style={styles.cardSub}>{subtitle}</Text>

      <View style={[styles.photoBox, error && styles.boxError]}>
        {uri ? (
          <Image source={{ uri }} style={styles.photo} resizeMode="cover" />
        ) : (
          <>
            <View style={styles.photoIcon}>
              <MaterialCommunityIcons name={placeholderIcon} size={20} color={colors.primaryDark} />
            </View>
            <Text style={styles.photoText}>{placeholderText}</Text>
          </>
        )}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Pressable
        style={({ pressed }) => [styles.photoButton, pressed && styles.pressed]}
        onPress={onPress}
        accessibilityRole="button"
      >
        <MaterialCommunityIcons name="camera-outline" size={15} color={colors.white} />
        <Text style={styles.photoButtonText}>{uri ? retakeLabel : buttonLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  pressed: { opacity: 0.8 },
  content: { paddingHorizontal: 14, paddingBottom: 20, gap: 12 },

  field: { gap: 5 },
  label: { fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.textPrimary },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  minYear: { fontFamily: fonts.medium, fontSize: 9, color: AMBER },
  errorText: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.danger },

  vehicleType: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.primaryDark, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  vehicleIcon: { width: 28, height: 28, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  vehicleTypeText: { flex: 1, fontFamily: fonts.semiBold, fontSize: 11, color: colors.white },
  vehicleCheck: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },

  pair: { flexDirection: "row", gap: 10 },
  pairItem: { flex: 1, gap: 5 },

  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: INPUT_BORDER, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontFamily: fonts.regular, fontSize: 11.5, color: colors.textPrimary },
  inputError: { borderColor: colors.danger },
  inputWithIcon: { paddingRight: 38 },
  inputIcon: { position: "absolute", right: 12, top: 11 },
  select: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 6 },
  selectValue: { flex: 1, fontFamily: fonts.regular, fontSize: 11.5, color: colors.textPrimary },
  selectPlaceholder: { flex: 1, fontFamily: fonts.regular, fontSize: 11.5, color: colors.disabled },

  sectionLabel: { fontFamily: fonts.bold, fontSize: 12, color: colors.textPrimary, marginTop: 4 },

  card: { backgroundColor: colors.white, borderRadius: 12, padding: 12, gap: 8 },
  cardTitle: { fontFamily: fonts.bold, fontSize: 12, color: colors.textPrimary },
  cardSub: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.textSecondary, marginTop: -4 },
  badge: { backgroundColor: colors.successBg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontFamily: fonts.semiBold, fontSize: 8.5, color: colors.successText },

  photoBox: { height: 150, borderRadius: 10, backgroundColor: colors.incomeTint, alignItems: "center", justifyContent: "center", gap: 8, overflow: "hidden", borderWidth: 1, borderColor: "transparent" },
  boxError: { borderColor: colors.danger },
  photo: { width: "100%", height: "100%" },
  photoIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  photoText: { fontFamily: fonts.semiBold, fontSize: 9.5, color: colors.textPrimary, textAlign: "center", paddingHorizontal: 12 },
  photoButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.primaryDark, borderRadius: 8, paddingVertical: 11 },
  photoButtonText: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.white },

  infoBanner: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#e6e9fb", borderRadius: 12, padding: 12 },
  infoText: { flex: 1, fontFamily: fonts.regular, fontSize: 10, color: colors.textSecondary, lineHeight: 15 },
  infoBold: { fontFamily: fonts.bold, color: colors.textPrimary },

  footer: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 12, backgroundColor: colors.background, gap: 6 },
  submitButton: { backgroundColor: colors.primaryDark, borderRadius: 10, paddingVertical: 13, alignItems: "center" },
  submitText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
  secureRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4 },
  secureText: { fontFamily: fonts.regular, fontSize: 9, color: colors.textMuted },
});
