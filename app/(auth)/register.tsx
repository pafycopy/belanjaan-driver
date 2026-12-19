import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type ScrollViewInstance,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { RegisterTopBar, StepProgress, StepTitle } from "../../components/auth/RegisterStepHeader";
import { colors } from "../../constants/colors";
import { OPERATIONAL_REGIONS } from "../../constants/regions";
import { fonts } from "../../constants/typography";
import { useRegisterStore, type Gender } from "../../store/registerStore";

const CURRENT_STEP = 1;
const MIN_AGE = 17; // usia minimal punya SIM C
const INPUT_BORDER = "#d1d5db";

type FieldKey =
  | "fullName"
  | "email"
  | "phone"
  | "bankAccount"
  | "gender"
  | "birthDate"
  | "address"
  | "region"
  | "agreed";

type Errors = Partial<Record<FieldKey, string>>;

// ---------- format & validasi ----------

// "81234567890" -> "812-3456-7890"
function formatPhone(digits: string): string {
  const parts = [digits.slice(0, 3), digits.slice(3, 7), digits.slice(7, 11)].filter(Boolean);
  return parts.join("-");
}

// Ambil angka saja, buang 0 / 62 di depan karena sudah ada prefix +62
function cleanPhone(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("62")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = digits.slice(1);
  return digits.slice(0, 12);
}

// "08121994" -> "08/12/1994"
function formatBirthDate(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  const parts = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean);
  return parts.join("/");
}

function parseBirthDate(value: string): Date | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return null;
  const [, dd, mm, yyyy] = match;
  const date = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  const valid =
    date.getFullYear() === Number(yyyy) &&
    date.getMonth() === Number(mm) - 1 &&
    date.getDate() === Number(dd);
  return valid ? date : null;
}

function ageOf(birth: Date, today = new Date()): number {
  let age = today.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

type Draft = {
  fullName: string;
  email: string;
  phone: string;
  bankAccount: string;
  gender: Gender | null;
  birthDate: string;
  address: string;
  region: string;
  agreed: boolean;
};

function validate(draft: Draft): Errors {
  const errors: Errors = {};

  if (draft.fullName.trim().length < 3) errors.fullName = "Isi nama lengkap sesuai KTP.";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(draft.email.trim())) {
    errors.email = "Format email belum benar.";
  }

  if (draft.phone.length < 9 || draft.phone.length > 12 || !draft.phone.startsWith("8")) {
    errors.phone = "Nomor HP harus diawali 8 dan 9–12 digit.";
  }

  if (draft.bankAccount.length < 8) errors.bankAccount = "Nomor rekening minimal 8 digit.";

  if (!draft.gender) errors.gender = "Pilih jenis kelamin.";

  const birth = parseBirthDate(draft.birthDate);
  if (!birth) {
    errors.birthDate = "Isi tanggal lahir dengan format DD/MM/YYYY.";
  } else if (birth > new Date()) {
    errors.birthDate = "Tanggal lahir tidak boleh di masa depan.";
  } else if (ageOf(birth) < MIN_AGE) {
    errors.birthDate = `Usia minimal ${MIN_AGE} tahun.`;
  }

  if (draft.address.trim().length < 10) errors.address = "Isi alamat domisili selengkapnya.";
  if (!draft.region) errors.region = "Pilih area operasional.";
  if (!draft.agreed) errors.agreed = "Centang pernyataan ini untuk melanjutkan.";

  return errors;
}

// ---------- layar ----------

export default function RegisterScreen() {
  const router = useRouter();
  const saved = useRegisterStore((state) => state.personal);
  const setPersonal = useRegisterStore((state) => state.setPersonal);

  const [fullName, setFullName] = useState(saved.fullName);
  const [email, setEmail] = useState(saved.email);
  const [phone, setPhone] = useState(saved.phone);
  const [bankAccount, setBankAccount] = useState(saved.bankAccount);
  const [gender, setGender] = useState<Gender | null>(saved.gender);
  const [birthDate, setBirthDate] = useState(saved.birthDate);
  const [address, setAddress] = useState(saved.address);
  const [region, setRegion] = useState(saved.region);
  const [agreed, setAgreed] = useState(false);

  const [errors, setErrors] = useState<Errors>({});
  const [locating, setLocating] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);

  // Posisi tiap kolom, untuk menggulir ke kolom pertama yang salah
  const scrollRef = useRef<ScrollViewInstance>(null);
  const formY = useRef(0);
  const fieldY = useRef<Partial<Record<FieldKey, number>>>({});
  const track = (key: FieldKey) => (event: { nativeEvent: { layout: { y: number } } }) => {
    fieldY.current[key] = event.nativeEvent.layout.y;
  };

  const clearError = (key: FieldKey) =>
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));

  const pickGps = async () => {
    setLocating(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Izin lokasi diperlukan", "Aktifkan izin lokasi untuk memakai titik GPS saat ini.");
        return;
      }
      const position = await Location.getCurrentPositionAsync({});
      const [place] = await Location.reverseGeocodeAsync(position.coords);
      if (!place) {
        Alert.alert("Alamat tidak ditemukan", "Isi alamat domisili secara manual.");
        return;
      }
      const text = [
        [place.street, place.streetNumber].filter(Boolean).join(" "),
        place.district,
        place.subregion ?? place.city,
        place.region,
        place.postalCode,
      ]
        .filter(Boolean)
        .join(", ");
      setAddress(text);
      clearError("address");
    } catch {
      Alert.alert("Gagal mengambil lokasi", "Pastikan GPS aktif, lalu coba lagi.");
    } finally {
      setLocating(false);
    }
  };

  const next = () => {
    const found = validate({ fullName, email, phone, bankAccount, gender, birthDate, address, region, agreed });
    setErrors(found);

    const firstKey = (Object.keys(found) as FieldKey[])[0];
    if (firstKey) {
      const y = (fieldY.current[firstKey] ?? 0) + formY.current;
      scrollRef.current?.scrollTo({ y: Math.max(0, y - 12), animated: true });
      return;
    }

    setPersonal({ fullName: fullName.trim(), email: email.trim(), phone, bankAccount, gender, birthDate, address: address.trim(), region });
    router.push("/register-ktp");
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />

      <RegisterTopBar />

      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <StepProgress step={CURRENT_STEP} />
          <StepTitle step={CURRENT_STEP} title="Data Pribadi Pengemudi" subtitle="Lengkapi identitas diri sesuai dokumen sah" />

          <View style={styles.form} onLayout={(e) => { formY.current = e.nativeEvent.layout.y; }}>
            <Field label="Nama Lengkap" hint="Sesuai KTP" error={errors.fullName} onLayout={track("fullName")}>
              <TextInput
                style={[styles.input, errors.fullName && styles.inputError]}
                value={fullName}
                onChangeText={(value) => { setFullName(value); clearError("fullName"); }}
                placeholder="e.g. Budi Santoso"
                placeholderTextColor={colors.disabled}
                autoCapitalize="words"
                autoComplete="name"
              />
            </Field>

            <Field label="Alamat Email Aktif" error={errors.email} onLayout={track("email")}>
              <TextInput
                style={[styles.input, errors.email && styles.inputError]}
                value={email}
                onChangeText={(value) => { setEmail(value); clearError("email"); }}
                placeholder="driver.budisantoso@gmail.com"
                placeholderTextColor={colors.disabled}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
            </Field>

            <Field label="Nomor Handphone" error={errors.phone} onLayout={track("phone")}>
              <View style={styles.phoneRow}>
                <View style={[styles.prefix, errors.phone && styles.inputError]}>
                  <Text style={styles.prefixText}>+62</Text>
                </View>
                <TextInput
                  style={[styles.input, styles.flex, errors.phone && styles.inputError]}
                  value={formatPhone(phone)}
                  onChangeText={(value) => { setPhone(cleanPhone(value)); clearError("phone"); }}
                  placeholder="812-3456-7890"
                  placeholderTextColor={colors.disabled}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                />
              </View>
            </Field>

            <Field label="Nomor Rekening" error={errors.bankAccount} onLayout={track("bankAccount")}>
              <TextInput
                style={[styles.input, errors.bankAccount && styles.inputError]}
                value={bankAccount}
                onChangeText={(value) => { setBankAccount(value.replace(/\D/g, "").slice(0, 20)); clearError("bankAccount"); }}
                placeholder="Nomor rekening untuk pencairan"
                placeholderTextColor={colors.disabled}
                keyboardType="number-pad"
              />
            </Field>

            <Field label="Jenis Kelamin" error={errors.gender} onLayout={track("gender")}>
              <View style={styles.genderRow}>
                <GenderOption label="Laki-laki" icon="gender-male" selected={gender === "male"} onPress={() => { setGender("male"); clearError("gender"); }} />
                <GenderOption label="Perempuan" icon="gender-female" selected={gender === "female"} onPress={() => { setGender("female"); clearError("gender"); }} />
              </View>
            </Field>

            <Field label="Tanggal Lahir" error={errors.birthDate} onLayout={track("birthDate")}>
              <View>
                <TextInput
                  style={[styles.input, styles.inputWithIcon, errors.birthDate && styles.inputError]}
                  value={birthDate}
                  onChangeText={(value) => { setBirthDate(formatBirthDate(value)); clearError("birthDate"); }}
                  placeholder="DD/MM/YYYY"
                  placeholderTextColor={colors.disabled}
                  keyboardType="number-pad"
                  maxLength={10}
                />
                <MaterialCommunityIcons name="calendar-month-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              </View>
            </Field>

            <Field label="Alamat Domisili Saat Ini" error={errors.address} onLayout={track("address")}>
              <TextInput
                style={[styles.input, styles.multiline, errors.address && styles.inputError]}
                value={address}
                onChangeText={(value) => { setAddress(value); clearError("address"); }}
                placeholder="Jalan, RT/RW, kelurahan, kota"
                placeholderTextColor={colors.disabled}
                multiline
                textAlignVertical="top"
              />
              <Pressable
                style={({ pressed }) => [styles.gpsButton, pressed && styles.pressed]}
                onPress={pickGps}
                disabled={locating}
                accessibilityRole="button"
              >
                {locating ? (
                  <ActivityIndicator size="small" color={colors.primaryDark} />
                ) : (
                  <MaterialCommunityIcons name="crosshairs-gps" size={14} color={colors.primaryDark} />
                )}
                <Text style={styles.gpsText}>{locating ? "Mencari lokasi..." : "Pilih titik lokasi GPS saat ini"}</Text>
              </Pressable>
            </Field>

            <Field label="Kota / Area Operasional Utama" required error={errors.region} onLayout={track("region")}>
              <Pressable
                style={[styles.input, styles.select, errors.region && styles.inputError]}
                onPress={() => setRegionOpen(true)}
                accessibilityRole="button"
              >
                <Text style={region ? styles.selectValue : styles.selectPlaceholder} numberOfLines={1}>
                  {region || "Pilih area operasional"}
                </Text>
                <MaterialCommunityIcons name="chevron-down" size={20} color={colors.textMuted} />
              </Pressable>
            </Field>

            <View onLayout={track("agreed")}>
              <Pressable
                style={styles.agreeRow}
                onPress={() => { setAgreed((value) => !value); clearError("agreed"); }}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: agreed }}
              >
                <MaterialCommunityIcons
                  name={agreed ? "checkbox-marked" : "checkbox-blank-outline"}
                  size={20}
                  color={agreed ? colors.primaryDark : errors.agreed ? colors.danger : colors.textMuted}
                />
                <Text style={styles.agreeText}>
                  Saya menyatakan data diri yang diisi adalah benar dan dapat dipertanggungjawabkan untuk verifikasi pendaftaran.
                </Text>
              </Pressable>
              {errors.agreed ? <Text style={styles.errorText}>{errors.agreed}</Text> : null}
            </View>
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

      {/* Pilihan area operasional */}
      <Modal visible={regionOpen} transparent animationType="fade" onRequestClose={() => setRegionOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setRegionOpen(false)}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Pilih Area Operasional</Text>
            {OPERATIONAL_REGIONS.map((item) => {
              const on = item === region;
              return (
                <Pressable
                  key={item}
                  style={styles.sheetRow}
                  onPress={() => { setRegion(item); clearError("region"); setRegionOpen(false); }}
                  accessibilityRole="button"
                >
                  <Text style={[styles.sheetText, on && styles.sheetTextOn]}>{item}</Text>
                  {on ? <MaterialCommunityIcons name="check" size={18} color={colors.primaryDark} /> : null}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

// ---------- komponen kecil ----------

type FieldProps = {
  label: string;
  hint?: string;
  required?: boolean;
  error?: string;
  onLayout?: (event: { nativeEvent: { layout: { y: number } } }) => void;
  children: React.ReactNode;
};

function Field({ label, hint, required, error, onLayout, children }: FieldProps) {
  return (
    <View style={styles.field} onLayout={onLayout}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
        </Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      {children}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

function GenderOption({
  label,
  icon,
  selected,
  onPress,
}: {
  label: string;
  icon: "gender-male" | "gender-female";
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[styles.genderOption, selected && styles.genderOptionOn]}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      <MaterialCommunityIcons name={icon} size={16} color={selected ? colors.white : colors.textPrimary} />
      <Text style={[styles.genderText, selected && styles.genderTextOn]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  pressed: { opacity: 0.8 },


  content: { paddingHorizontal: 14, paddingBottom: 20, gap: 14 },



  form: { gap: 12 },
  field: { gap: 5 },
  labelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  label: { fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.textPrimary },
  required: { color: colors.danger },
  hint: { fontFamily: fonts.regular, fontSize: 9, color: colors.textMuted },

  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: INPUT_BORDER, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontFamily: fonts.regular, fontSize: 11.5, color: colors.textPrimary },
  inputError: { borderColor: colors.danger },
  inputWithIcon: { paddingRight: 38 },
  inputIcon: { position: "absolute", right: 12, top: 11 },
  multiline: { minHeight: 64 },
  errorText: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.danger },

  phoneRow: { flexDirection: "row", gap: 8 },
  prefix: { backgroundColor: colors.incomeTint, borderWidth: 1, borderColor: INPUT_BORDER, borderRadius: 8, paddingHorizontal: 12, alignItems: "center", justifyContent: "center" },
  prefixText: { fontFamily: fonts.semiBold, fontSize: 11.5, color: colors.textPrimary },

  genderRow: { flexDirection: "row", gap: 10 },
  genderOption: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.white, borderWidth: 1, borderColor: INPUT_BORDER, borderRadius: 8, paddingVertical: 10 },
  genderOptionOn: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  genderText: { fontFamily: fonts.medium, fontSize: 11, color: colors.textPrimary },
  genderTextOn: { color: colors.white },

  gpsButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.successBg, borderRadius: 8, paddingVertical: 9 },
  gpsText: { fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.primaryDark },

  select: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  selectValue: { flex: 1, fontFamily: fonts.regular, fontSize: 11.5, color: colors.textPrimary },
  selectPlaceholder: { flex: 1, fontFamily: fonts.regular, fontSize: 11.5, color: colors.disabled },

  agreeRow: { flexDirection: "row", alignItems: "flex-start", gap: 8, backgroundColor: colors.white, borderWidth: 1, borderColor: INPUT_BORDER, borderRadius: 8, padding: 10 },
  agreeText: { flex: 1, fontFamily: fonts.regular, fontSize: 10, color: colors.textPrimary, lineHeight: 15 },

  footer: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 12, backgroundColor: colors.background, gap: 6 },
  nextButton: { backgroundColor: colors.primaryDark, borderRadius: 10, paddingVertical: 13, alignItems: "center" },
  nextText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
  secureRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4 },
  secureText: { fontFamily: fonts.regular, fontSize: 9, color: colors.textMuted },

  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", paddingHorizontal: 24 },
  sheet: { backgroundColor: colors.white, borderRadius: 14, paddingVertical: 8 },
  sheetTitle: { fontFamily: fonts.bold, fontSize: 13, color: colors.textPrimary, paddingHorizontal: 16, paddingVertical: 10 },
  sheetRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 13 },
  sheetText: { flex: 1, fontFamily: fonts.regular, fontSize: 11.5, color: colors.textPrimary },
  sheetTextOn: { fontFamily: fonts.semiBold, color: colors.primaryDark },
});
