import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import SimpleHeader from "../../components/common/SimpleHeader";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import { OTP_LENGTH, requestOtp, verifyOtp } from "../../services/otp";

const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export default function RecoverAccountScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const address = email.trim().toLowerCase();
  const ready = sent ? code.length === OTP_LENGTH : validEmail(address);

  const sendCode = async () => {
    await requestOtp(address);
    setCode("");
    setSent(true);
  };

  // Jalankan proses jaringan: tombol dikunci selama menunggu, kegagalan diberi tahu
  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    try {
      await task();
    } catch {
      Alert.alert("Gagal", "Periksa koneksimu, lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  const submit = () =>
    run(async () => {
      if (!sent) return sendCode();
      if (await verifyOtp(address, code)) router.push("/atur-pin");
      else Alert.alert("Kode Salah", "Periksa kembali kode di emailmu.");
    });

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="light" />
      <SimpleHeader title="Pulihkan Akun" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <Text style={styles.title}>Email Terdaftar</Text>
            <TextInput value={email} onChangeText={setEmail} editable={!sent && !busy} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" placeholder="nama@email.com" placeholderTextColor={colors.disabled} style={styles.input} />
            {sent ? (
              <View style={styles.field}>
                <Text style={styles.text}>Kode {OTP_LENGTH} digit dikirim ke email di atas. Cek juga folder spam.</Text>
                <TextInput value={code} onChangeText={(v) => setCode(v.replace(/\D/g, ""))} maxLength={OTP_LENGTH} keyboardType="number-pad" placeholder="Kode verifikasi" placeholderTextColor={colors.disabled} style={styles.input} />
                <View style={styles.links}>
                  <Pressable onPress={() => setSent(false)} disabled={busy} hitSlop={8}>
                    <Text style={styles.link}>Ubah email</Text>
                  </Pressable>
                  <Pressable onPress={() => run(sendCode)} disabled={busy} hitSlop={8}>
                    <Text style={styles.link}>Kirim ulang kode</Text>
                  </Pressable>
                </View>
              </View>
            ) : null}
          </View>
          <Pressable onPress={submit} disabled={!ready || busy} style={[styles.button, (!ready || busy) && styles.disabled]} accessibilityRole="button">
            <Text style={styles.buttonText}>{busy ? "Memproses..." : sent ? "Verifikasi" : "Kirim Kode ke Email"}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: 12, gap: 10 },
  card: { backgroundColor: colors.white, borderRadius: 12, padding: 12, gap: 6 },
  field: { gap: 6 },
  title: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.textPrimary },
  text: { fontFamily: fonts.regular, fontSize: 10.5, color: colors.textSecondary },
  input: { backgroundColor: colors.incomeTint, borderRadius: 10, padding: 12, fontFamily: fonts.regular, fontSize: 12, color: colors.textPrimary },
  links: { flexDirection: "row", justifyContent: "space-between" },
  link: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.primaryDark },
  button: { backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  disabled: { backgroundColor: colors.disabled },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
});
