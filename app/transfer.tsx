import { useRef, useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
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
import { colors } from "../constants/colors";
import {
  ACCOUNT_NUMBER_MAX_LENGTH,
  ACCOUNT_NUMBER_MIN_LENGTH,
  BANKS,
  MIN_TRANSFER,
  TRANSFER_QUICK_AMOUNTS,
  formatAccountNumber,
  formatRp,
  formatShortRp,
  onlyDigits,
} from "../constants/wallet";
import { fonts } from "../constants/typography";
import { lookupAccountName } from "../services/bank";
import { useWalletStore } from "../store/walletStore";

type LookupState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "verified"; ownerName: string }
  | { status: "notFound" };

export default function TransferScreen() {
  const router = useRouter();
  const [bankId, setBankId] = useState(BANKS[0].id);
  const [accountNumber, setAccountNumber] = useState("");
  const [lookup, setLookup] = useState<LookupState>({ status: "idle" });
  const [amountText, setAmountText] = useState("");
  const [note, setNote] = useState("");
  const balance = useWalletStore((state) => state.balance);
  const lookupId = useRef(0); // untuk mengabaikan hasil cek yang sudah usang

  const amount = Number(amountText) || 0;
  const canCheck =
    accountNumber.length >= ACCOUNT_NUMBER_MIN_LENGTH && lookup.status !== "checking";
  const amountTooSmall = amount > 0 && amount < MIN_TRANSFER;
  const amountTooBig = amount > balance;
  const canSubmit =
    lookup.status === "verified" && amount >= MIN_TRANSFER && !amountTooBig;

  // Nomor atau bank berubah: hasil verifikasi lama tidak berlaku lagi,
  // jadi nama pemilik rekening disembunyikan kembali.
  const resetLookup = () => {
    lookupId.current += 1;
    setLookup({ status: "idle" });
  };

  const changeBank = (id: string) => {
    setBankId(id);
    resetLookup();
  };

  const changeAccountNumber = (text: string) => {
    setAccountNumber(onlyDigits(text).slice(0, ACCOUNT_NUMBER_MAX_LENGTH));
    resetLookup();
  };

  const paste = async () => {
    const text = await Clipboard.getStringAsync();
    changeAccountNumber(text);
  };

  const checkAccount = async () => {
    const current = ++lookupId.current;
    setLookup({ status: "checking" });
    try {
      const ownerName = await lookupAccountName(bankId, accountNumber);
      if (current !== lookupId.current) return;
      setLookup(ownerName ? { status: "verified", ownerName } : { status: "notFound" });
    } catch {
      if (current !== lookupId.current) return;
      setLookup({ status: "notFound" });
    }
  };

  const submit = () => {
    if (!canSubmit || lookup.status !== "verified") return;
    router.push({
      pathname: "/konfirmasi-transfer",
      params: { amount: String(amount), bankId, accountNumber, ownerName: lookup.ownerName, note },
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
        <Text style={styles.headerTitle}>Transfer</Text>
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
          <View style={styles.banner}>
            <MaterialCommunityIcons name="lightning-bolt" size={15} color={colors.warning} />
            <Text style={styles.bannerText}>Layanan Transfer Aktif 24 Jam</Text>
            <View style={styles.bannerBadge}>
              <Text style={styles.bannerBadgeText}>Realtime</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Pilih Bank Tujuan</Text>
          <View style={styles.banks}>
            {BANKS.map((bank) => {
              const selected = bank.id === bankId;
              return (
                <Pressable
                  key={bank.id}
                  style={[styles.bank, selected && styles.bankSelected]}
                  onPress={() => changeBank(bank.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={bank.label}
                >
                  {selected && (
                    <View style={styles.bankCheck}>
                      <MaterialCommunityIcons name="check" size={10} color={colors.white} />
                    </View>
                  )}
                  <Text style={[styles.bankName, { color: bank.color }]}>{bank.name}</Text>
                  <Text style={styles.bankLabel}>{bank.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.form}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Nomor Rekening Tujuan</Text>
              {lookup.status === "verified" && (
                <View style={styles.verifiedBadge}>
                  <MaterialCommunityIcons name="check-circle" size={12} color={colors.primary} />
                  <Text style={styles.verifiedText}>Terverifikasi</Text>
                </View>
              )}
            </View>

            <View style={styles.accountRow}>
              <TextInput
                style={styles.accountInput}
                value={accountNumber}
                onChangeText={changeAccountNumber}
                placeholder="Masukkan nomor rekening"
                placeholderTextColor={colors.disabled}
                keyboardType="number-pad"
                maxLength={ACCOUNT_NUMBER_MAX_LENGTH}
              />
              <Pressable onPress={paste} hitSlop={6} accessibilityRole="button">
                <Text style={styles.pasteText}>Tempel</Text>
              </Pressable>
              <Pressable
                style={[styles.checkButton, !canCheck && styles.checkButtonDisabled]}
                onPress={checkAccount}
                disabled={!canCheck}
                accessibilityRole="button"
                accessibilityLabel="Cek rekening"
              >
                <Text style={styles.checkText}>
                  {lookup.status === "checking" ? "..." : "Cek"}
                </Text>
              </Pressable>
            </View>

            {lookup.status === "notFound" && (
              <Text style={styles.error}>
                Rekening tidak ditemukan. Periksa nomor rekening dan bank tujuan.
              </Text>
            )}

            {/* Nama pemilik hanya muncul setelah nomor rekening dicek dan valid */}
            {lookup.status === "verified" && (
              <View style={styles.ownerBox}>
                <View style={styles.ownerRow}>
                  <Text style={styles.ownerLabel}>Nama Pemilik:</Text>
                  <Text style={styles.ownerValue}>{lookup.ownerName}</Text>
                </View>
                <View style={styles.ownerRow}>
                  <Text style={styles.ownerLabel}>Nomor Rekening:</Text>
                  <Text style={styles.ownerNumber}>{formatAccountNumber(accountNumber)}</Text>
                </View>
              </View>
            )}

            <View style={styles.labelRow}>
              <Text style={styles.label}>Nominal Transfer</Text>
              <Text style={styles.minText}>Min. {formatRp(MIN_TRANSFER)}</Text>
            </View>
            <View style={[styles.amountBox, (amountTooSmall || amountTooBig) && styles.amountBoxError]}>
              <Text style={styles.amountPrefix}>Rp</Text>
              <TextInput
                style={styles.amountInput}
                value={amount > 0 ? amount.toLocaleString("id-ID") : ""}
                onChangeText={(text) => setAmountText(onlyDigits(text).slice(0, 9))}
                placeholder="0"
                placeholderTextColor={colors.disabled}
                keyboardType="number-pad"
              />
            </View>
            {amountTooSmall && <Text style={styles.error}>Minimal transfer {formatRp(MIN_TRANSFER)}</Text>}
            {amountTooBig && (
              <Text style={styles.error}>Saldo tidak cukup. Saldo Anda {formatRp(balance)}</Text>
            )}

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickRow} keyboardShouldPersistTaps="handled">
              {TRANSFER_QUICK_AMOUNTS.map((value) => {
                const active = value === amount;
                return (
                  <Pressable
                    key={value}
                    style={[styles.quick, active && styles.quickActive]}
                    onPress={() => setAmountText(String(value))}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                  >
                    <Text style={[styles.quickText, active && styles.quickTextActive]}>
                      {formatShortRp(value)}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Text style={styles.label}>Catatan / Berita (Opsional)</Text>
            <TextInput
              style={styles.noteInput}
              value={note}
              onChangeText={setNote}
              placeholder="Contoh: Bagi hasil dagang / Kirim orang warung"
              placeholderTextColor={colors.disabled}
              maxLength={60}
            />

            <View style={styles.infoBox}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Biaya Layanan</Text>
                <Text style={styles.infoFree}>GRATIS</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Waktu Penerimaan</Text>
                <Text style={styles.infoValue}>Instan (1–3 Detik)</Text>
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            style={[styles.submit, !canSubmit && styles.submitDisabled]}
            onPress={submit}
            disabled={!canSubmit}
            accessibilityRole="button"
          >
            <Text style={styles.submitText}>Lanjut Transfer Saldo</Text>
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
  content: { padding: 12, gap: 10 },
  banner: { backgroundColor: colors.warningBg, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8, flexDirection: "row", alignItems: "center", gap: 6 },
  bannerText: { flex: 1, color: colors.warningText, fontFamily: fonts.medium, fontSize: 11 },
  bannerBadge: { backgroundColor: colors.warningText, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  bannerBadgeText: { color: colors.white, fontFamily: fonts.semiBold, fontSize: 9 },
  sectionTitle: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 14 },
  banks: { flexDirection: "row", gap: 8 },
  bank: { flex: 1, backgroundColor: colors.white, borderRadius: 10, borderWidth: 1.5, borderColor: "transparent", paddingVertical: 12, alignItems: "center", gap: 2 },
  bankSelected: { borderColor: colors.primary },
  bankCheck: { position: "absolute", top: -6, left: -6, width: 16, height: 16, borderRadius: 8, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  bankName: { fontFamily: fonts.extraBold, fontSize: 13 },
  bankLabel: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 9 },
  form: { backgroundColor: colors.white, borderRadius: 14, padding: 12, gap: 8 },
  labelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 2 },
  label: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 11 },
  minText: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 10 },
  verifiedBadge: { backgroundColor: colors.successBg, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, flexDirection: "row", alignItems: "center", gap: 3 },
  verifiedText: { color: colors.successText, fontFamily: fonts.medium, fontSize: 9 },
  accountRow: { backgroundColor: colors.incomeTint, borderRadius: 10, paddingLeft: 12, paddingRight: 6, flexDirection: "row", alignItems: "center", gap: 10 },
  accountInput: { flex: 1, paddingVertical: 10, color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 13 },
  pasteText: { color: colors.primaryDark, fontFamily: fonts.medium, fontSize: 11 },
  checkButton: { backgroundColor: colors.primaryDark, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  checkButtonDisabled: { backgroundColor: colors.disabled },
  checkText: { color: colors.white, fontFamily: fonts.semiBold, fontSize: 11 },
  error: { color: colors.danger, fontFamily: fonts.regular, fontSize: 10 },
  ownerBox: { backgroundColor: colors.incomeTint, borderRadius: 10, padding: 10, gap: 4 },
  ownerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  ownerLabel: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 11 },
  ownerValue: { color: colors.textPrimary, fontFamily: fonts.bold, fontSize: 12 },
  ownerNumber: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 11 },
  amountBox: { backgroundColor: colors.incomeTint, borderRadius: 10, borderWidth: 1, borderColor: "transparent", paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 8 },
  amountBoxError: { borderColor: colors.danger },
  amountPrefix: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 16 },
  amountInput: { flex: 1, paddingVertical: 8, color: colors.textPrimary, fontFamily: fonts.bold, fontSize: 18 },
  quickRow: { gap: 8, paddingRight: 4 },
  quick: { backgroundColor: colors.incomeTint, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  quickActive: { backgroundColor: colors.primaryDark },
  quickText: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 11 },
  quickTextActive: { color: colors.white },
  noteInput: { backgroundColor: colors.incomeTint, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: colors.textPrimary, fontFamily: fonts.regular, fontSize: 11 },
  infoBox: { backgroundColor: colors.incomeTint, borderRadius: 10, padding: 10, gap: 4 },
  infoRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  infoLabel: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 11 },
  infoFree: { color: colors.primary, fontFamily: fonts.bold, fontSize: 11 },
  infoValue: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 11 },
  footer: { padding: 12, backgroundColor: colors.background },
  submit: { backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  submitDisabled: { backgroundColor: colors.disabled },
  submitText: { color: colors.white, fontFamily: fonts.semiBold, fontSize: 13 },
});
