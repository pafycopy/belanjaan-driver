import { useRef, useState } from "react";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import PinDots from "../../components/auth/PinDots";
import PinKeypad from "../../components/auth/PinKeypad";
import PinGuideCard, { LastStepBadge } from "../../components/auth/PinGuideCard";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import { ACCOUNT_PIN_LENGTH, saveAccountPin } from "../../services/pin";
import { useAuthStore } from "../../store/authStore";
import { useLoginFlowStore } from "../../store/loginFlowStore";

export default function KonfirmasiPinScreen() {
  const router = useRouter();
  const pendingPin = useLoginFlowStore((state) => state.pendingPin);
  const resetFlow = useLoginFlowStore((state) => state.reset);
  const login = useAuthStore((state) => state.login);

  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const clearTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const submit = async (value: string) => {
    if (value !== pendingPin) {
      setError(true);
      clearTimer.current = setTimeout(() => {
        setPin("");
        setError(false);
      }, 700);
      return;
    }

    setSaving(true);
    const ok = await saveAccountPin(value);
    setSaving(false);

    if (!ok) {
      setError(true);
      setPin("");
      return;
    }

    resetFlow();
    login();
    router.replace("/");
  };

  const press = (key: string) => {
    if (key === "" || saving || error) return;
    if (key === "del") {
      setPin((current) => current.slice(0, -1));
      return;
    }
    if (pin.length >= ACCOUNT_PIN_LENGTH) return;
    const next = pin + key;
    setPin(next);
    if (next.length === ACCOUNT_PIN_LENGTH) submit(next);
  };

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
        <Text style={styles.topTitle}>Atur PIN Keamanan</Text>
      </View>

      <View style={styles.content}>
        <LastStepBadge />

        <View style={styles.heading}>
          <Text style={styles.title}>Masukkan Ulang PIN Anda</Text>
          <Text style={styles.subtitle}>
            Ketik ulang 6 digit yang baru saja Anda buat untuk memastikan kombinasi sudah sesuai.
          </Text>
        </View>

        <PinDots length={ACCOUNT_PIN_LENGTH} filled={pin.length} error={error} />
        <Text style={styles.status}>{saving ? "Menyimpan PIN..." : " "}</Text>

        <PinGuideCard />
      </View>

      <PinKeypad onKeyPress={press} disabled={saving} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  topBar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingVertical: 10 },
  back: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  topTitle: { flex: 1, textAlign: "center", marginRight: 36, fontFamily: fonts.bold, fontSize: 13, color: colors.textPrimary },

  content: { flex: 1, paddingHorizontal: 20, paddingTop: 16, gap: 18 },
  heading: { alignItems: "center", gap: 6 },
  title: { fontFamily: fonts.bold, fontSize: 16, color: colors.textPrimary, textAlign: "center" },
  subtitle: { fontFamily: fonts.regular, fontSize: 10.5, color: colors.textSecondary, textAlign: "center", paddingHorizontal: 8, lineHeight: 15 },
  status: { textAlign: "center", fontFamily: fonts.regular, fontSize: 10, color: colors.textMuted, marginTop: -8 },
});
