import { useEffect, useRef, useState } from "react";
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import { OTP_LENGTH, RESEND_SECONDS, requestOtp, verifyOtp } from "../../services/otp";
import { useLoginFlowStore } from "../../store/loginFlowStore";

// "81234567890" -> "812-3456-7890"
function formatPhone(digits: string): string {
  const parts = [digits.slice(0, 3), digits.slice(3, 7), digits.slice(7, 11)].filter(Boolean);
  return parts.join("-");
}

export default function VerifikasiOtpScreen() {
  const router = useRouter();
  const phone = useLoginFlowStore((state) => state.phone);

  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const [checking, setChecking] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [resending, setResending] = useState(false);
  const inputRef = useRef<TextInputInstance>(null);

  // Hitung mundur kirim ulang kode
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const submit = async (value: string) => {
    setChecking(true);
    const valid = await verifyOtp(phone, value);
    setChecking(false);

    if (!valid) {
      setError(true);
      setCode("");
      return;
    }
    router.push("/atur-pin");
  };

  const onChangeCode = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, OTP_LENGTH);
    setCode(digits);
    setError(false);
    if (digits.length === OTP_LENGTH) submit(digits);
  };

  const resend = async () => {
    if (secondsLeft > 0 || resending) return;
    setResending(true);
    await requestOtp(phone);
    setResending(false);
    setSecondsLeft(RESEND_SECONDS);
    setCode("");
    setError(false);
  };

  const timerLabel = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />

      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          style={styles.back}
        >
          <MaterialCommunityIcons name="chevron-left" size={26} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.topTitle}>Verifikasi</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.title}>Masukkan Kode OTP</Text>

          <View style={styles.sentRow}>
            <MaterialCommunityIcons name="check-circle" size={16} color={colors.primary} />
            <Text style={styles.sentText}>
              Kode 6 digit telah terkirim via SMS ke:{"\n"}
              <Text style={styles.sentPhone}>+62 {formatPhone(phone)}</Text>
            </Text>
            <Pressable onPress={() => router.back()} hitSlop={8} accessibilityRole="button">
              <Text style={styles.changeText}>Ubah</Text>
            </Pressable>
          </View>

          <Pressable
            style={styles.otpRow}
            onPress={() => inputRef.current?.focus()}
            accessibilityRole="button"
          >
            {Array.from({ length: OTP_LENGTH }).map((_, index) => {
              const filled = index < code.length;
              const active = index === code.length;
              return (
                <View
                  key={index}
                  style={[styles.otpBox, filled && styles.otpBoxFilled, error && styles.otpBoxError, active && styles.otpBoxActive]}
                >
                  <Text style={styles.otpDigit}>{code[index] ?? ""}</Text>
                </View>
              );
            })}
          </Pressable>
          <TextInput
            ref={inputRef}
            value={code}
            onChangeText={onChangeCode}
            keyboardType="number-pad"
            maxLength={OTP_LENGTH}
            style={styles.hiddenInput}
            autoFocus
          />

          <Text style={styles.status}>
            {error ? "Kode OTP salah, coba lagi." : checking ? "Memeriksa kode..." : " "}
          </Text>

          <View style={styles.resendRow}>
            {secondsLeft > 0 ? (
              <Text style={styles.resendMuted}>
                Kirim ulang kode dalam <Text style={styles.resendTimer}>{timerLabel}</Text> detik
              </Text>
            ) : (
              <Pressable onPress={resend} accessibilityRole="button" disabled={resending}>
                <Text style={styles.resendLink}>{resending ? "Mengirim ulang..." : "Kirim ulang via SMS"}</Text>
              </Pressable>
            )}
          </View>
        </View>

        <View style={styles.warnBox}>
          <Text style={styles.warnTitle}>Jaga Kerahasiaan Akun:</Text>
          <Text style={styles.warnText}>
            Jangan berikan 6 digit OTP kepada siapapun, termasuk staf loket timbangan atau koordinator armada
            pangkalan.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  topBar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingVertical: 10 },
  back: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  topTitle: { flex: 1, textAlign: "center", marginRight: 36, fontFamily: fonts.bold, fontSize: 13, color: colors.textPrimary },

  content: { paddingHorizontal: 20, paddingTop: 12, gap: 16 },
  card: { backgroundColor: colors.white, borderRadius: 16, padding: 18, gap: 16 },
  title: { fontFamily: fonts.bold, fontSize: 15, color: colors.textPrimary },

  sentRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  sentText: { flex: 1, fontFamily: fonts.regular, fontSize: 10.5, color: colors.textSecondary, lineHeight: 15 },
  sentPhone: { fontFamily: fonts.semiBold, color: colors.textPrimary },
  changeText: { fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.primaryDark },

  otpRow: { flexDirection: "row", justifyContent: "space-between" },
  otpBox: {
    width: 44,
    height: 52,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#d1d5db",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  otpBoxActive: { borderColor: colors.primaryDark },
  otpBoxFilled: { borderColor: colors.primaryDark, backgroundColor: colors.white },
  otpBoxError: { borderColor: colors.danger },
  otpDigit: { fontFamily: fonts.bold, fontSize: 18, color: colors.textPrimary },
  hiddenInput: { position: "absolute", opacity: 0, height: 1, width: 1 },

  status: { textAlign: "center", fontFamily: fonts.regular, fontSize: 10, color: colors.danger, marginTop: -6 },

  resendRow: { alignItems: "center" },
  resendMuted: { fontFamily: fonts.regular, fontSize: 10.5, color: colors.textSecondary },
  resendTimer: { fontFamily: fonts.semiBold, color: colors.textPrimary },
  resendLink: { fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.primaryDark },

  warnBox: { backgroundColor: "#fef3c7", borderRadius: 12, padding: 14, gap: 4 },
  warnTitle: { fontFamily: fonts.bold, fontSize: 10.5, color: colors.warningText },
  warnText: { fontFamily: fonts.regular, fontSize: 10, color: colors.warningText, lineHeight: 15 },
});
