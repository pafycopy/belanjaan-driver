import { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import { requestOtp } from "../../services/otp";
import { useLoginFlowStore } from "../../store/loginFlowStore";

const logo = require("../../assets/images/belanjaan-driver-logo.png");
const INPUT_BORDER = "#d1d5db";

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

export default function LoginScreen() {
  const router = useRouter();
  const setPhone = useLoginFlowStore((state) => state.setPhone);

  const [phone, setLocalPhone] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [sending, setSending] = useState(false);

  const submit = async () => {
    if (phone.length < 9 || phone.length > 12 || !phone.startsWith("8")) {
      setError("Nomor HP harus diawali 8 dan 9–12 digit.");
      return;
    }
    setError(undefined);
    setSending(true);
    try {
      await requestOtp(phone);
      setPhone(phone);
      router.push("/verifikasi-otp");
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <Image source={logo} style={styles.logo} resizeMode="contain" accessibilityLabel="Logo BelanjaanDriver" />
          </View>

          <Text style={styles.title}>Login</Text>
          <Text style={styles.subtitle}>Masukkan nomor WhatsApp aktif Anda untuk bertugas.</Text>

          <View style={styles.card}>
            <Text style={styles.label}>Masukkan No.HP</Text>
            <View style={styles.phoneRow}>
              <View style={[styles.prefix, error && styles.inputError]}>
                <Text style={styles.prefixText}>+62</Text>
              </View>
              <TextInput
                style={[styles.input, error && styles.inputError]}
                value={formatPhone(phone)}
                onChangeText={(value) => {
                  setLocalPhone(cleanPhone(value));
                  setError(undefined);
                }}
                placeholder="Ketik disini"
                placeholderTextColor={colors.disabled}
                keyboardType="phone-pad"
                autoComplete="tel"
                maxLength={14}
              />
            </View>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <Pressable
              style={({ pressed }) => [styles.primaryButton, (pressed || sending) && styles.pressed]}
              onPress={submit}
              disabled={sending}
              accessibilityRole="button"
            >
              <Text style={styles.primaryText}>{sending ? "Mengirim Kode..." : "Kirim Kode OTP"}</Text>
            </Pressable>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>ATAU</Text>
              <View style={styles.dividerLine} />
            </View>

            <Pressable
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
              // TODO: alur pemulihan akun belum dibuat
              onPress={() => Alert.alert("Segera hadir", "Pemulihan akun belum tersedia.")}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryText}>Pulihkan Akun</Text>
            </Pressable>

            <View style={styles.infoBox}>
              <MaterialCommunityIcons name="information-outline" size={15} color={colors.textSecondary} />
              <Text style={styles.infoText}>
                Kode verifikasi 4–6 digit akan dikirim otomatis ke device aktif Anda demi keamanan akses akun anda.
              </Text>
            </View>
          </View>

          <View style={styles.footer}>
            <View style={styles.secureRow}>
              <MaterialCommunityIcons name="shield-check" size={13} color={colors.primaryDark} />
              <Text style={styles.secureText}>Terlindungi Enkripsi Belanjaan Driver</Text>
            </View>

            <Pressable onPress={() => router.push("/register")} accessibilityRole="link" hitSlop={8}>
              <Text style={styles.registerText}>
                Belum jadi mitra belanjaan driver? <Text style={styles.registerLink}>Daftar di sini</Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 28 },
  pressed: { opacity: 0.8 },

  brand: { alignItems: "center", marginBottom: 12 },
  logo: { width: 96, height: 94 },

  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.textPrimary, textAlign: "center" },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 11.5,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 24,
    paddingHorizontal: 12,
  },

  card: { backgroundColor: colors.white, borderRadius: 16, padding: 18, gap: 12 },
  label: { fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.textPrimary },

  phoneRow: { flexDirection: "row", gap: 8 },
  prefix: {
    backgroundColor: colors.incomeTint,
    borderWidth: 1,
    borderColor: INPUT_BORDER,
    borderRadius: 8,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  prefixText: { fontFamily: fonts.semiBold, fontSize: 11.5, color: colors.textPrimary },
  input: {
    flex: 1,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: INPUT_BORDER,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontFamily: fonts.regular,
    fontSize: 11.5,
    color: colors.textPrimary,
  },
  inputError: { borderColor: colors.danger },
  errorText: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.danger, marginTop: -6 },

  primaryButton: { backgroundColor: colors.primaryDark, borderRadius: 10, paddingVertical: 14, alignItems: "center" },
  primaryText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },

  dividerRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.divider },
  dividerText: { fontFamily: fonts.medium, fontSize: 9.5, color: colors.textMuted },

  secondaryButton: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: INPUT_BORDER,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
  secondaryText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.textPrimary },

  infoBox: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 10,
    alignItems: "flex-start",
  },
  infoText: { flex: 1, fontFamily: fonts.regular, fontSize: 9.5, color: colors.textSecondary, lineHeight: 14 },

  footer: { marginTop: 28, alignItems: "center", gap: 14 },
  secureRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  secureText: { fontFamily: fonts.medium, fontSize: 10, color: colors.primaryDark },
  registerText: { fontFamily: fonts.regular, fontSize: 11, color: colors.textSecondary, textAlign: "center" },
  registerLink: { fontFamily: fonts.semiBold, color: colors.primaryDark },
});
