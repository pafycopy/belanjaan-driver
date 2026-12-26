import { useState } from "react";
import { Alert, KeyboardAvoidingView, Linking, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import SimpleHeader from "../../components/common/SimpleHeader";
import { colors } from "../../constants/colors";
import { CS_WHATSAPP } from "../../constants/support";
import { fonts } from "../../constants/typography";

const TYPES = ["Lapor Bug", "Kirim Pesan"] as const;

export default function ReportScreen() {
  const [type, setType] = useState<(typeof TYPES)[number]>("Lapor Bug");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const ready = subject.trim().length > 0 && message.trim().length >= 10;

  // Belum ada backend: pesan dikirim lewat WhatsApp CS
  const send = () => {
    if (!CS_WHATSAPP) {
      Alert.alert("Belum Tersedia", "Nomor WhatsApp CS belum diatur.");
      return;
    }
    const text = `[${type}] ${subject.trim()}\n\n${message.trim()}`;
    Linking.openURL(`https://wa.me/${CS_WHATSAPP}?text=${encodeURIComponent(text)}`).catch(() =>
      Alert.alert("Gagal", "WhatsApp tidak bisa dibuka."),
    );
  };

  return (
    <SafeAreaView style={styles.screen}>
      <SimpleHeader title="Lapor Bug & Kirim Pesan" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.tabs}>
            {TYPES.map((item) => (
              <Pressable key={item} onPress={() => setType(item)} style={[styles.tab, type === item && styles.tabActive]} accessibilityRole="button" accessibilityState={{ selected: type === item }}>
                <Text style={[styles.tabText, type === item && styles.tabTextActive]}>{item}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.card}>
            <Text style={styles.label}>Judul</Text>
            <TextInput value={subject} onChangeText={setSubject} maxLength={80} style={styles.input} placeholderTextColor={colors.disabled}
              placeholder={type === "Lapor Bug" ? "Contoh: Foto bukti gagal diunggah" : "Contoh: Pertanyaan soal saldo"} />
            <Text style={styles.label}>Pesan</Text>
            <TextInput value={message} onChangeText={setMessage} maxLength={1000} multiline textAlignVertical="top" style={[styles.input, styles.area]} placeholderTextColor={colors.disabled}
              placeholder={type === "Lapor Bug" ? "Ceritakan apa yang terjadi dan di halaman mana" : "Tulis pesanmu"} />
            <Text style={styles.hint}>Minimal 10 karakter • {message.length}/1000</Text>
          </View>
          <Pressable onPress={send} disabled={!ready} style={[styles.button, !ready && styles.disabled]} accessibilityRole="button">
            <Text style={styles.buttonText}>Kirim lewat WhatsApp</Text>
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
  tabs: { flexDirection: "row", backgroundColor: colors.white, borderRadius: 12, padding: 4 },
  tab: { flex: 1, alignItems: "center", paddingVertical: 9, borderRadius: 9 },
  tabActive: { backgroundColor: colors.primaryDark },
  tabText: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.textSecondary },
  tabTextActive: { color: colors.white },
  card: { backgroundColor: colors.white, borderRadius: 12, padding: 12, gap: 8 },
  label: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.textPrimary },
  input: { backgroundColor: colors.incomeTint, borderRadius: 10, padding: 12, fontFamily: fonts.regular, fontSize: 12, color: colors.textPrimary },
  area: { minHeight: 140 },
  hint: { fontFamily: fonts.regular, fontSize: 10, color: colors.textMuted },
  button: { backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  disabled: { backgroundColor: colors.disabled },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
});
