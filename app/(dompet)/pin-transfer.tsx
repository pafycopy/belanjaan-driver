import { useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Alert, Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { colors } from "../../constants/colors";
import { BANKS } from "../../constants/wallet";
import { fonts } from "../../constants/typography";
import { ACCOUNT_PIN_LENGTH, verifyPin } from "../../services/pin";
import { useWalletStore } from "../../store/walletStore";

const PIN_LENGTH = ACCOUNT_PIN_LENGTH; // PIN yang sama dengan PIN keamanan akun (6 digit)
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"] as const;

export default function PinTransferScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    amount?: string;
    bankId?: string;
    accountNumber?: string;
    ownerName?: string;
    note?: string;
    txId?: string;
  }>();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const amount = Number(params.amount) || 0;
  const bank = BANKS.find((item) => item.id === params.bankId) ?? BANKS[0];

  const submitPin = async (value: string) => {
    setBusy(true);
    const valid = await verifyPin(value);
    if (!valid) {
      setBusy(false);
      setPin("");
      setError(true);
      return;
    }

    // Saldo baru dikurangi setelah PIN benar. Id yang sama tidak akan tercatat dua kali.
    const ok = useWalletStore.getState().recordTransfer({
      id: params.txId ?? `TRF-${Date.now()}`,
      amount,
      recipient: params.ownerName ?? "-",
    });
    setBusy(false);

    if (!ok) {
      Alert.alert("Transfer gagal", "Saldo Anda tidak cukup.", [
        { text: "OK", onPress: () => router.back() },
      ]);
      return;
    }

    router.replace({
      pathname: "/transfer-berhasil",
      params: { ...params },
    });
  };

  const press = (key: (typeof KEYS)[number]) => {
    if (busy || key === "") return;
    setError(false);
    if (key === "del") {
      setPin((current) => current.slice(0, -1));
      return;
    }
    if (pin.length >= PIN_LENGTH) return;
    const next = pin + key;
    setPin(next);
    if (next.length === PIN_LENGTH) submitPin(next);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <Pressable
        style={styles.back}
        onPress={() => router.back()}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Kembali"
      >
        <MaterialCommunityIcons name="chevron-left" size={28} color={colors.textPrimary} />
      </Pressable>

      <View style={styles.top}>
        <Text style={styles.title}>Masukkan PIN</Text>
        <Text style={styles.subtitle}>Transfer ke {bank.name}</Text>
        <View style={styles.dots}>
          {Array.from({ length: PIN_LENGTH }).map((_, index) => (
            <View
              key={index}
              style={[styles.dot, index < pin.length && styles.dotFilled, error && styles.dotError]}
            />
          ))}
        </View>
        <Text style={styles.error}>{error ? "PIN salah, coba lagi" : busy ? "Memeriksa PIN..." : " "}</Text>
      </View>

      <View style={styles.pad}>
        {KEYS.map((key, index) => (
          <Pressable
            key={index}
            style={({ pressed }) => [styles.key, pressed && key !== "" && styles.keyPressed]}
            onPress={() => press(key)}
            disabled={key === ""}
            accessibilityRole={key === "" ? undefined : "button"}
            accessibilityLabel={key === "del" ? "Hapus" : key || undefined}
          >
            {key === "del" ? (
              <MaterialCommunityIcons name="backspace" size={22} color={colors.textPrimary} />
            ) : (
              <Text style={styles.keyText}>{key}</Text>
            )}
          </Pressable>
        ))}
      </View>

      <Pressable
        onPress={() => Alert.alert("Segera hadir", "Atur ulang PIN belum tersedia.")}
        style={styles.forgot}
        accessibilityRole="button"
      >
        <Text style={styles.forgotText}>Lupa Kode PIN Anda?</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 24 },
  back: { position: "absolute", top: 36, left: 12, zIndex: 2 },
  top: { alignItems: "center", marginTop: 90, gap: 6 },
  title: { color: colors.textPrimary, fontFamily: fonts.bold, fontSize: 15 },
  subtitle: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 11 },
  dots: { flexDirection: "row", gap: 16, marginTop: 14 },
  dot: { width: 11, height: 11, borderRadius: 6, borderWidth: 1.5, borderColor: colors.primaryDark },
  dotFilled: { backgroundColor: colors.primaryDark },
  dotError: { borderColor: colors.danger },
  error: { color: colors.danger, fontFamily: fonts.regular, fontSize: 10, marginTop: 6 },
  pad: { flexDirection: "row", flexWrap: "wrap", marginTop: 28 },
  key: { width: "33.333%", height: 64, alignItems: "center", justifyContent: "center" },
  keyPressed: { backgroundColor: "rgba(0,0,0,0.05)", borderRadius: 32 },
  keyText: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 24 },
  forgot: { alignSelf: "center", marginTop: 22, padding: 8 },
  forgotText: { color: colors.textSecondary, fontFamily: fonts.medium, fontSize: 11 },
});
