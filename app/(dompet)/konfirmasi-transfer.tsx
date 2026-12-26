import { useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import AmountCard from "../../components/dompet/AmountCard";
import BankMark from "../../components/dompet/BankMark";
import { colors } from "../../constants/colors";
import {
  BANKS,
  formatAccountNumberSpaced,
  formatRp,
  makeMockTransferId,
} from "../../constants/wallet";
import { fonts } from "../../constants/typography";
import { getWalletBalance } from "../../store/walletStore";

export default function TransferConfirmationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    amount?: string;
    bankId?: string;
    accountNumber?: string;
    ownerName?: string;
    note?: string;
  }>();
  const amount = Number(params.amount) || 0;
  const bank = BANKS.find((item) => item.id === params.bankId) ?? BANKS[0];
  const accountNumber = params.accountNumber ?? "";
  const ownerName = params.ownerName ?? "-";
  const note = (params.note ?? "").trim();
  const [balance] = useState(() => getWalletBalance());

  const confirm = () => {
    router.push({
      pathname: "/pin-transfer",
      params: {
        amount: String(amount),
        bankId: bank.id,
        accountNumber,
        ownerName,
        note,
        txId: makeMockTransferId(bank.id, new Date()),
      },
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
        <Text style={styles.headerTitle}>Konfirmasi Transfer</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.shield}>
            <MaterialCommunityIcons name="shield-check" size={24} color={colors.white} />
          </View>
          <Text style={styles.title}>Konfirmasi Transfer Saldo</Text>
          <View style={styles.pinRow}>
            <MaterialCommunityIcons name="lock" size={11} color={colors.primaryDark} />
            <Text style={styles.pinText}>Dilindungi PIN</Text>
          </View>
        </View>

        <AmountCard label="TOTAL NOMINAL TRANSFER" amount={amount} />

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Rincian Pengiriman</Text>

          <View style={styles.recipient}>
            <BankMark bank={bank} />
            <View style={styles.recipientCopy}>
              <Text style={styles.recipientName}>{ownerName}</Text>
              <Text style={styles.recipientNumber}>{formatAccountNumberSpaced(accountNumber)}</Text>
              <Text style={styles.recipientBank}>{bank.fullName}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Sumber Dana</Text>
            <View style={styles.rowRight}>
              <Text style={styles.rowValue}>Saldo Anda</Text>
              <Text style={styles.rowSub}>Sisa saldo {formatRp(balance - amount)} setelah kirim</Text>
            </View>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Waktu Pengiriman</Text>
            <Text style={styles.rowValueGreen}>Realtime Instan (1–3 Detik)</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Catatan Khusus</Text>
            <Text style={styles.rowValueMuted} numberOfLines={2}>{note || "-"}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Biaya Transfer</Text>
            <View style={styles.freeBadge}>
              <Text style={styles.freeText}>GRATIS</Text>
            </View>
          </View>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Saldo</Text>
            <Text style={styles.totalValue}>{formatRp(amount)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={styles.primaryButton} onPress={confirm} accessibilityRole="button">
          <Text style={styles.primaryText}>Konfirmasi</Text>
        </Pressable>
        <Pressable
          style={styles.secondaryButton}
          onPress={() => router.back()}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryText}>Periksa Kembali Data Transfer</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { minHeight: 82, paddingTop: 32, paddingBottom: 4, backgroundColor: colors.primary, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12 },
  backButton: { width: 32, alignItems: "flex-start", justifyContent: "center" },
  headerTitle: { color: colors.white, fontFamily: fonts.medium, fontSize: 14 },
  headerSpacer: { width: 32 },
  content: { padding: 12, gap: 12 },
  hero: { alignItems: "center", gap: 4, marginVertical: 4 },
  shield: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center", marginBottom: 2 },
  title: { color: colors.textPrimary, fontFamily: fonts.bold, fontSize: 14 },
  pinRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  pinText: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 10 },
  card: { backgroundColor: colors.white, borderRadius: 14, padding: 14, gap: 12 },
  cardTitle: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 13 },
  recipient: { borderWidth: 1, borderColor: colors.divider, borderRadius: 10, padding: 10, flexDirection: "row", alignItems: "center", gap: 10 },
  recipientCopy: { flex: 1 },
  recipientName: { color: colors.textPrimary, fontFamily: fonts.bold, fontSize: 13 },
  recipientNumber: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 11, letterSpacing: 1 },
  recipientBank: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 10 },
  row: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10 },
  rowRight: { alignItems: "flex-end", flexShrink: 1 },
  rowLabel: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 11 },
  rowValue: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 11 },
  rowSub: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 9 },
  rowValueGreen: { color: colors.primary, fontFamily: fonts.semiBold, fontSize: 11 },
  rowValueMuted: { color: colors.textSecondary, fontFamily: fonts.medium, fontSize: 11, flexShrink: 1, textAlign: "right" },
  freeBadge: { backgroundColor: colors.successBg, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  freeText: { color: colors.successText, fontFamily: fonts.bold, fontSize: 9 },
  totalRow: { backgroundColor: colors.incomeTint, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  totalLabel: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 12 },
  totalValue: { color: colors.primaryDark, fontFamily: fonts.bold, fontSize: 16 },
  footer: { padding: 12, gap: 8, backgroundColor: colors.background },
  primaryButton: { backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  primaryText: { color: colors.white, fontFamily: fonts.semiBold, fontSize: 13 },
  secondaryButton: { borderRadius: 12, borderWidth: 1, borderColor: colors.disabled, paddingVertical: 12, alignItems: "center" },
  secondaryText: { color: colors.textSecondary, fontFamily: fonts.medium, fontSize: 11 },
});
