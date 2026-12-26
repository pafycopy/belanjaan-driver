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
import { useEditableProfile } from "../../hooks/useDriverProfile";
import { useProfileStore } from "../../store/profileStore";
import { acceptAsset } from "../../utils/photo";

const INPUT_BORDER = "#d1d5db";
const AVATAR_SIZE = 96;

// Buang awalan 0 / 62 dan huruf, sisakan angka nomor HP
function cleanPhone(value: string) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("62")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = digits.slice(1);
  return digits.slice(0, 12);
}

export default function EditProfileScreen() {
  const router = useRouter();
  const current = useEditableProfile();
  const saveProfile = useProfileStore((state) => state.saveProfile);

  const [name, setName] = useState(current.name);
  const [phone, setPhone] = useState(current.phone);
  const [avatarUri, setAvatarUri] = useState<string | null>(current.avatarUri);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Izin kamera diperlukan", "Aktifkan izin kamera untuk mengambil foto profil.");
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
      if (uri) setAvatarUri(uri);
    } catch {
      Alert.alert("Gagal membuka kamera", "Coba lagi sebentar.");
    }
  };

  const pickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (result.canceled) return;
      const uri = acceptAsset(result.assets[0]);
      if (uri) setAvatarUri(uri);
    } catch {
      Alert.alert("Gagal membuka galeri", "Coba lagi sebentar.");
    }
  };

  const changePhoto = () =>
    Alert.alert("Foto Profil", "Pilih sumber foto.", [
      { text: "Kamera", onPress: takePhoto },
      { text: "Galeri", onPress: pickFromGallery },
      ...(avatarUri ? [{ text: "Hapus Foto", style: "destructive" as const, onPress: () => setAvatarUri(null) }] : []),
      { text: "Batal", style: "cancel" as const },
    ]);

  const save = () => {
    const found: { name?: string; phone?: string } = {};
    if (name.trim().length < 3) found.name = "Isi nama lengkap minimal 3 huruf.";
    if (phone.length < 9 || phone.length > 12 || !phone.startsWith("8")) {
      found.phone = "Nomor HP harus diawali 8 dan 9–12 digit.";
    }
    setErrors(found);
    if (found.name || found.phone) return;

    // TODO: kirim perubahan ke backend (perubahan nomor HP sebaiknya diverifikasi OTP)
    saveProfile({ name: name.trim(), phone, avatarUri });
    router.back();
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Kembali" style={styles.backButton}>
          <MaterialCommunityIcons name="chevron-left" size={27} color={colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Edit Profil</Text>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.avatarWrap}>
            <Pressable onPress={changePhoto} accessibilityRole="button" accessibilityLabel="Ganti foto profil">
              {avatarUri ? (
                <Image source={{ uri: avatarUri }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <MaterialCommunityIcons name="account" size={48} color={colors.primaryDark} />
                </View>
              )}
              <View style={styles.cameraBadge}>
                <MaterialCommunityIcons name="camera" size={14} color={colors.white} />
              </View>
            </Pressable>
            <Text style={styles.avatarHint}>Ketuk untuk mengganti foto</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.field}>
              <Text style={styles.label}>Nama Lengkap</Text>
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                value={name}
                onChangeText={(value) => {
                  setName(value);
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Nama lengkap"
                placeholderTextColor={colors.disabled}
                autoCapitalize="words"
              />
              {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Nomor HP</Text>
              <TextInput
                style={[styles.input, errors.phone && styles.inputError]}
                value={phone}
                onChangeText={(value) => {
                  setPhone(cleanPhone(value));
                  setErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                placeholder="81234567890"
                placeholderTextColor={colors.disabled}
                keyboardType="phone-pad"
                maxLength={14}
              />
              {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : <Text style={styles.helper}>Tanpa angka 0 atau +62 di depan.</Text>}
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]} onPress={save} accessibilityRole="button">
            <Text style={styles.saveText}>Simpan Perubahan</Text>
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
  content: { paddingHorizontal: 14, paddingTop: 20, paddingBottom: 20, gap: 16 },

  avatarWrap: { alignItems: "center", gap: 8 },
  avatar: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2 },
  avatarFallback: { backgroundColor: colors.incomeTint, alignItems: "center", justifyContent: "center" },
  cameraBadge: { position: "absolute", right: 0, bottom: 2, width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primaryDark, borderWidth: 2, borderColor: colors.background, alignItems: "center", justifyContent: "center" },
  avatarHint: { fontFamily: fonts.regular, fontSize: 10, color: colors.textMuted },

  card: { backgroundColor: colors.white, borderRadius: 14, padding: 14, gap: 14 },
  field: { gap: 6 },
  label: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.textPrimary },
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: INPUT_BORDER, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 11, fontFamily: fonts.regular, fontSize: 12.5, color: colors.textPrimary },
  inputError: { borderColor: colors.danger },
  helper: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.textMuted },
  errorText: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.danger },

  footer: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 14, backgroundColor: colors.background },
  saveButton: { backgroundColor: colors.primaryDark, borderRadius: 10, paddingVertical: 13, alignItems: "center" },
  saveText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
});
