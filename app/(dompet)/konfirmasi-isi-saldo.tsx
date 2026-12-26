import { useMemo, useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import CopyChip from "../../components/common/CopyChip";
import AmountCard from "../../components/dompet/AmountCard";
import { colors } from "../../constants/colors";
import {
  MOCK_VA_NUMBER,
  PAYMENT_METHOD_LABEL,
  formatRp,
  makeMockTransactionId,
} from "../../constants/wallet";
import { fonts } from "../../constants/typography";
import { useWalletOwner } from "../../hooks/useWalletOwner";
import { getWalletBalance, useWalletStore } from "../../store/walletStore";

export default function TopUpConfirmationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ amount?: string; method?: string }>();
  const amount = Number(params.amount) || 0;
  const method = params.method === "qris" ? "qris" : "bca";
  const isVa = method === "bca";
  const [checking, setChecking] = useState(false);
  // Saldo dicatat saat layar dibuka supaya tidak ikut berubah saat top up dicatat
  const [balance] = useState(() => getWalletBalance());
  const { ownerName } = useWalletOwner();
  const txId = useMemo(() => makeMockTransactionId(method, new Date()), [method]);

  const updateStatus = async () => {
    if (checking) return;
    setChecking(true);
    // Nanti: cek status pembayaran ke API. Kalau belum dibayar, tetap di halaman ini.
    await new Promise((resolve) => setTimeout(resolve, 900));
    setChecking(false);
    useWalletStore.getState().recordTopUp({ id: txId, amount });
    router.replace({
      pathname: "/isi-saldo-berhasil",
      params: { amount: String(amount), method, txId },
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
        <Text style={styles.headerTitle}>Konfirmasi Isi Saldo</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AmountCard label="TOTAL NOMINAL TOP UP" amount={amount} />

        <View style={styles.detailCard}>
          <Text style={styles.detailTitle}>Rincian Pembayaran</Text>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Metode Bayar</Text>
            <Text style={styles.rowValue}>{PAYMENT_METHOD_LABEL[method]}</Text>
          </View>

          {isVa ? (
            <View style={styles.row}>
              <View>
                <Text style={styles.rowLabel}>Nomor Rekening VA</Text>
                <Text style={styles.vaNumber}>{MOCK_VA_NUMBER}</Text>
              </View>
              <CopyChip value={MOCK_VA_NUMBER.replace(/\s/g, "")} />
            </View>
          ) : (
            <View style={styles.row}>
              <View>
                <Text style={styles.rowLabel}>Kode QRIS</Text>
                <Text style={styles.qrisNote}>Kode QR tampil di sini setelah terhubung ke API</Text>
              </View>
              <MaterialCommunityIcons name="qrcode" size={44} color={colors.textMuted} />
            </View>
          )}

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Tujuan Saldo</Text>
            <Text style={styles.rowValue}>{ownerName}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Saldo Saat Ini</Text>
            <Text style={styles.rowValueSmall}>{formatRp(balance)}</Text>
          </View>

          <View style={styles.resultRow}>
            <View style={styles.resultLabelRow}>
              <MaterialCommunityIcons name="trending-up" size={15} color={colors.primary} />
              <Text style={styles.resultLabel}>Saldo Setelah Top Up</Text>
            </View>
            <Text style={styles.resultValue}>{formatRp(balance + amount)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[styles.primaryButton, checking && styles.primaryButtonBusy]}
          onPress={updateStatus}
          disabled={checking}
          accessibilityRole="button"
        >
          <Text style={styles.primaryText}>{checking ? "Memeriksa pembayaran..." : "Update Status"}</Text>
        </Pressable>
        <Pressable
          style={styles.secondaryButton}
          onPress={() => router.back()}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryText}>Ubah Nominal atau Metode Pembayaran</Text>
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
  detailCard: { backgroundColor: colors.white, borderRadius: 14, padding: 14, gap: 14 },
  detailTitle: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 13 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  rowLabel: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 11 },
  rowValue: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 12 },
  rowValueSmall: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 11 },
  vaNumber: { color: colors.textPrimary, fontFamily: fonts.bold, fontSize: 14, letterSpacing: 1.5, marginTop: 2 },
  qrisNote: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 10, marginTop: 2, maxWidth: 190 },
  resultRow: { backgroundColor: colors.successBg, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  resultLabelRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  resultLabel: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 11 },
  resultValue: { color: colors.primaryDark, fontFamily: fonts.bold, fontSize: 14 },
  footer: { padding: 12, gap: 8, backgroundColor: colors.background },
  primaryButton: { backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  primaryButtonBusy: { opacity: 0.7 },
  primaryText: { color: colors.white, fontFamily: fonts.semiBold, fontSize: 13 },
  secondaryButton: { borderRadius: 12, borderWidth: 1, borderColor: colors.disabled, paddingVertical: 12, alignItems: "center" },
  secondaryText: { color: colors.textSecondary, fontFamily: fonts.medium, fontSize: 11 },
});
