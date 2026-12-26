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
import OptionSheet from "../../components/auth/OptionSheet";
import { colors } from "../../constants/colors";
import { MIN_VEHICLE_YEAR, VEHICLE_BRANDS } from "../../constants/vehicles";
import { fonts } from "../../constants/typography";
import { useEditableProfile, useVehicleVerification } from "../../hooks/useDriverProfile";
import { useProfileStore } from "../../store/profileStore";
import { acceptAsset } from "../../utils/photo";
import { PLATE_PATTERN, formatPlate } from "../../utils/revisionFormat";

const INPUT_BORDER = "#d1d5db";

type FieldKey = "brand" | "model" | "plate" | "color" | "year" | "stnkPhoto";
type Errors = Partial<Record<FieldKey, string>>;

// Merek / model / plat / warna tersimpan langsung (tanpa verifikasi admin).
// Tahun kendaraan + foto STNK diajukan dulu dan menunggu admin menyetujui — data tahun
// lama tetap tampil di halaman Profil selama pengajuan belum diputuskan.
export default function PerbaruiKendaraanScreen() {
  const router = useRouter();
  const current = useEditableProfile().vehicle;
  const saveVehicle = useProfileStore((state) => state.saveVehicle);
  const submitVehicleYearUpdate = useProfileStore((state) => state.submitVehicleYearUpdate);
  const { currentVehicleYear, currentStnkPhotoUri, pendingVehicleYear } = useVehicleVerification();

  const [brand, setBrand] = useState(current.brand);
  const [model, setModel] = useState(current.model);
  const [plate, setPlate] = useState(current.plate);
  const [color, setColor] = useState(current.color);
  const [year, setYear] = useState(pendingVehicleYear?.year ?? currentVehicleYear);
  const [stnkPhoto, setStnkPhoto] = useState<string | null>(pendingVehicleYear?.stnkPhotoUri ?? currentStnkPhotoUri ?? null);
  const [errors, setErrors] = useState<Errors>({});
  const [brandOpen, setBrandOpen] = useState(false);

  const clearError = (key: FieldKey) => setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));

  const yearChanged = year !== currentVehicleYear;
  const stnkChanged = stnkPhoto !== currentStnkPhotoUri;

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Izin kamera diperlukan", "Aktifkan izin kamera untuk memotret STNK.");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [4, 3], quality: 0.8 });
      if (result.canceled) return;
      const uri = acceptAsset(result.assets[0]);
      if (uri) { setStnkPhoto(uri); clearError("stnkPhoto"); }
    } catch {
      Alert.alert("Gagal membuka kamera", "Coba lagi sebentar.");
    }
  };

  const pickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [4, 3], quality: 0.8 });
      if (result.canceled) return;
      const uri = acceptAsset(result.assets[0]);
      if (uri) { setStnkPhoto(uri); clearError("stnkPhoto"); }
    } catch {
      Alert.alert("Gagal membuka galeri", "Coba lagi sebentar.");
    }
  };

  const save = () => {
    const found: Errors = {};
    const yearNumber = Number(year);
    const thisYear = new Date().getFullYear();

    if (!brand) found.brand = "Pilih merek motor.";
    if (model.trim().length < 2) found.model = "Isi tipe / model.";
    if (!PLATE_PATTERN.test(plate)) found.plate = "Format plat belum benar, mis. B 4821 TXX.";
    if (color.trim().length < 3) found.color = "Isi warna body.";
    if (year.length !== 4) found.year = "Isi tahun 4 digit.";
    else if (yearNumber < MIN_VEHICLE_YEAR) found.year = `Motor minimal tahun ${MIN_VEHICLE_YEAR}.`;
    else if (yearNumber > thisYear) found.year = "Tahun tidak boleh di masa depan.";
    if ((yearChanged || stnkChanged) && !stnkPhoto) found.stnkPhoto = "Foto STNK aktif wajib diunggah.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // TODO: kirim perubahan ke backend. Ganti plat / STNK sebaiknya diverifikasi ulang tim operasional.
    saveVehicle({ brand, model: model.trim(), plate, color: color.trim(), year: currentVehicleYear });

    if (yearChanged || stnkChanged) {
      // Tahun kendaraan & STNK tidak langsung berubah — menunggu admin menyetujui dulu.
      submitVehicleYearUpdate({ year, stnkPhotoUri: stnkPhoto! });
      Alert.alert(
        "Perubahan Tersimpan",
        "Merek, model, plat, dan warna berhasil disimpan. Perubahan tahun kendaraan / STNK sedang diperiksa admin — data lama tetap berlaku sampai disetujui.",
        [{ text: "Oke", onPress: () => router.back() }]
      );
      return;
    }

    router.back();
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Kembali" style={styles.backButton}>
          <MaterialCommunityIcons name="chevron-left" size={27} color={colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Edit Data Kendaraan</Text>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {pendingVehicleYear ? (
            <View style={styles.pendingBanner}>
              <MaterialCommunityIcons name="clock-outline" size={16} color={colors.warningText} />
              <Text style={styles.pendingBannerText}>
                Ada pengajuan tahun kendaraan ({pendingVehicleYear.ticket}) ke tahun {pendingVehicleYear.year} yang masih menunggu admin. Menyimpan lagi akan menggantikan pengajuan sebelumnya.
              </Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <View style={styles.field}>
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

            <View style={styles.field}>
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

            <View style={styles.pair}>
              <View style={[styles.field, styles.pairItem]}>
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

              <View style={[styles.field, styles.pairItem]}>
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

            <View style={styles.field}>
              <View style={styles.rowBetween}>
                <Text style={styles.label}>Tahun Kendaraan</Text>
                <Text style={styles.minYear}>Min. Thn {MIN_VEHICLE_YEAR}</Text>
              </View>
              <TextInput
                style={[styles.input, errors.year && styles.inputError]}
                value={year}
                onChangeText={(value) => { setYear(value.replace(/\D/g, "").slice(0, 4)); clearError("year"); }}
                placeholder="2021"
                placeholderTextColor={colors.disabled}
                keyboardType="number-pad"
                maxLength={4}
              />
              {errors.year ? (
                <Text style={styles.errorText}>{errors.year}</Text>
              ) : yearChanged ? (
                <Text style={styles.helper}>Perubahan tahun akan diperiksa admin dulu sebelum berlaku.</Text>
              ) : null}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Foto STNK Aktif</Text>
              <View style={[styles.photoBox, errors.stnkPhoto && styles.boxError]}>
                {stnkPhoto ? (
                  <Image source={{ uri: stnkPhoto }} style={styles.photo} resizeMode="cover" />
                ) : (
                  <>
                    <View style={styles.photoIcon}>
                      <MaterialCommunityIcons name="file-document-outline" size={20} color={colors.primaryDark} />
                    </View>
                    <Text style={styles.photoTitle}>Unggah Foto STNK</Text>
                    <Text style={styles.photoSub}>Pastikan tahun kendaraan di STNK terlihat jelas</Text>
                  </>
                )}
              </View>
              {errors.stnkPhoto ? (
                <Text style={styles.errorText}>{errors.stnkPhoto}</Text>
              ) : (
                <Text style={styles.helper}>Wajib diunggah kalau tahun kendaraan diubah, sebagai bukti ke admin.</Text>
              )}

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
          <Pressable style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]} onPress={save} accessibilityRole="button">
            <Text style={styles.saveText}>Simpan Perubahan</Text>
          </Pressable>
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

  card: { backgroundColor: colors.white, borderRadius: 14, padding: 14, gap: 14 },
  field: { gap: 6 },
  pair: { flexDirection: "row", gap: 10 },
  pairItem: { flex: 1 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  label: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.textPrimary },
  minYear: { fontFamily: fonts.medium, fontSize: 9, color: "#d97706" },
  helper: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.textMuted },
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: INPUT_BORDER, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 11, fontFamily: fonts.regular, fontSize: 12.5, color: colors.textPrimary },
  inputError: { borderColor: colors.danger },
  select: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 6 },
  selectValue: { flex: 1, fontFamily: fonts.regular, fontSize: 12.5, color: colors.textPrimary },
  selectPlaceholder: { flex: 1, fontFamily: fonts.regular, fontSize: 12.5, color: colors.disabled },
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
