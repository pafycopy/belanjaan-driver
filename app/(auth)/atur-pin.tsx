import { useState } from "react";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import PinDots from "../../components/auth/PinDots";
import PinKeypad from "../../components/auth/PinKeypad";
import PinGuideCard, { LastStepBadge } from "../../components/auth/PinGuideCard";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import { ACCOUNT_PIN_LENGTH } from "../../services/pin";
import { useLoginFlowStore } from "../../store/loginFlowStore";

export default function AturPinScreen() {
  const router = useRouter();
  const setPendingPin = useLoginFlowStore((state) => state.setPendingPin);
  const [pin, setPin] = useState("");

  const press = (key: string) => {
    if (key === "") return;
    if (key === "del") {
      setPin((current) => current.slice(0, -1));
      return;
    }
    if (pin.length >= ACCOUNT_PIN_LENGTH) return;
    const next = pin + key;
    setPin(next);
    if (next.length === ACCOUNT_PIN_LENGTH) {
      setPendingPin(next);
      router.push("/konfirmasi-pin");
    }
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
          <Text style={styles.title}>Buat PIN Keamanan Akun</Text>
          <Text style={styles.subtitle}>PIN 6 digit ini akan digunakan untuk mengakses aplikasi dan transaksi.</Text>
        </View>

        <PinDots length={ACCOUNT_PIN_LENGTH} filled={pin.length} />

        <PinGuideCard />
      </View>

      <PinKeypad onKeyPress={press} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  topBar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingVertical: 10 },
  back: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  topTitle: { flex: 1, textAlign: "center", marginRight: 36, fontFamily: fonts.bold, fontSize: 13, color: colors.textPrimary },

  content: { flex: 1, paddingHorizontal: 20, paddingTop: 16, gap: 22 },
  heading: { alignItems: "center", gap: 6 },
  title: { fontFamily: fonts.bold, fontSize: 16, color: colors.textPrimary, textAlign: "center" },
  subtitle: { fontFamily: fonts.regular, fontSize: 10.5, color: colors.textSecondary, textAlign: "center", paddingHorizontal: 8, lineHeight: 15 },
});
