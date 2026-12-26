import { useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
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
import { colors } from "../../constants/colors";
import {
  MIN_TOPUP,
  TOPUP_AMOUNTS,
  TOPUP_METHODS,
  formatRp,
  onlyDigits,
  type TopUpMethodId,
} from "../../constants/wallet";
import { fonts } from "../../constants/typography";

export default function TopUpScreen() {
  const router = useRouter();
  const [amountText, setAmountText] = useState("");
  const [method, setMethod] = useState<TopUpMethodId | null>(null);

  const amount = Number(amountText) || 0;
  const tooSmall = amount > 0 && amount < MIN_TOPUP;
  const canSubmit = amount >= MIN_TOPUP && method !== null;

  const submit = () => {
    if (!canSubmit || !method) return;
    // Nanti: kirim ke API top up dulu, lalu buka konfirmasi dengan data dari server
    router.push({
      pathname: "/konfirmasi-isi-saldo",
      params: { amount: String(amount), method },
    });
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          style={styles.backButton}
        >
          <MaterialCommunityIcons name="chevron-left" size={27} color={colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Isi Saldo</Text>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.cardTitleRow}>
              <MaterialCommunityIcons name="credit-card-plus-outline" size={17} color={colors.primaryDark} />
              <Text style={styles.cardTitle}>Isi Saldo (Top Up)</Text>
            </View>

            <Text style={styles.label}>Pilih Nominal Instan</Text>
            <View style={styles.chips}>
              {TOPUP_AMOUNTS.map((value) => {
                const active = value === amount;
                return (
                  <Pressable
                    key={value}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setAmountText(String(value))}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {formatRp(value)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.label}>Atur nominal sesuka Anda</Text>
            <View style={[styles.inputBox, tooSmall && styles.inputBoxError]}>
              <Text style={styles.inputPrefix}>Rp</Text>
              <TextInput
                style={styles.input}
                value={amount > 0 ? amount.toLocaleString("id-ID") : ""}
                onChangeText={(text) => setAmountText(onlyDigits(text).slice(0, 9))}
                placeholder="Masukkan nominal anda"
                placeholderTextColor={colors.disabled}
                keyboardType="number-pad"
              />
              {amountText !== "" && (
                <Pressable onPress={() => setAmountText("")} hitSlop={8} accessibilityLabel="Hapus nominal">
                  <MaterialCommunityIcons name="close-circle-outline" size={18} color={colors.textMuted} />
                </Pressable>
              )}
            </View>
            {tooSmall && <Text style={styles.error}>Minimal isi saldo {formatRp(MIN_TOPUP)}</Text>}

            <Text style={styles.label}>Metode Pembayaran</Text>
            <View style={styles.methods}>
              {TOPUP_METHODS.map((item) => {
                const active = method === item.id;
                return (
                  <Pressable
                    key={item.id}
                    style={[styles.method, active && styles.methodActive]}
                    onPress={() => setMethod(item.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                  >
                    <View style={styles.methodCopy}>
                      <Text style={styles.methodTitle}>{item.label}</Text>
                      {"subtitle" in item && <Text style={styles.methodSubtitle}>{item.subtitle}</Text>}
                    </View>
                    <View style={[styles.radio, active && styles.radioActive]}>
                      {active && <View style={styles.radioDot} />}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            style={[styles.submit, !canSubmit && styles.submitDisabled]}
            disabled={!canSubmit}
            onPress={submit}
            accessibilityRole="button"
          >
            <Text style={styles.submitText}>Isi Saldo</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  header: { minHeight: 82, paddingTop: 32, paddingBottom: 4, backgroundColor: colors.primary, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12 },
  backButton: { width: 32, alignItems: "flex-start", justifyContent: "center" },
  headerTitle: { color: colors.white, fontFamily: fonts.medium, fontSize: 14 },
  headerSpacer: { width: 32 },
  content: { padding: 12 },
  card: { backgroundColor: colors.white, borderRadius: 14, padding: 14, gap: 8 },
  cardTitleRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 2 },
  cardTitle: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 14 },
  label: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 11, marginTop: 6 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { backgroundColor: colors.neutralBg, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, minWidth: 92, alignItems: "center" },
  chipActive: { backgroundColor: colors.primaryDark },
  chipText: { color: colors.neutralText, fontFamily: fonts.medium, fontSize: 11 },
  chipTextActive: { color: colors.white },
  inputBox: { backgroundColor: colors.incomeTint, borderRadius: 10, borderWidth: 1, borderColor: "transparent", paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 8 },
  inputBoxError: { borderColor: colors.danger },
  inputPrefix: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 13 },
  input: { flex: 1, paddingVertical: 10, color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 12 },
  error: { color: colors.danger, fontFamily: fonts.regular, fontSize: 10 },
  methods: { gap: 8 },
  method: { borderRadius: 10, borderWidth: 1, borderColor: colors.divider, backgroundColor: colors.incomeTint, paddingHorizontal: 12, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 10 },
  methodActive: { borderColor: colors.primaryDark },
  methodCopy: { flex: 1 },
  methodTitle: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 12 },
  methodSubtitle: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 10 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: colors.disabled, alignItems: "center", justifyContent: "center" },
  radioActive: { borderColor: colors.primaryDark },
  radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primaryDark },
  footer: { padding: 12, backgroundColor: colors.background },
  submit: { backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  submitDisabled: { backgroundColor: colors.disabled },
  submitText: { color: colors.white, fontFamily: fonts.semiBold, fontSize: 13 },
});
