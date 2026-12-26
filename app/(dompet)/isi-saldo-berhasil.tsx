import { useMemo } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Alert, Pressable, SafeAreaView, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import CopyChip from "../../components/common/CopyChip";
import AmountCard from "../../components/dompet/AmountCard";
import { colors } from "../../constants/colors";
import {
  MOCK_VA_NUMBER,
  PAYMENT_METHOD_LABEL,
  formatDateTimeId,
  formatRp,
  formatSignedRp,
} from "../../constants/wallet";
import { fonts } from "../../constants/typography";
import { useWalletOwner } from "../../hooks/useWalletOwner";
import { useWalletBalance } from "../../store/walletStore";

export default function TopUpSuccessScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ amount?: string; method?: string; txId?: string }>();
  const amount = Number(params.amount) || 0;
  const method = params.method === "qris" ? "qris" : "bca";
  const txId = params.txId ?? "-";
  const paidAt = useMemo(() => formatDateTimeId(new Date()), []);
  const { ownerName } = useWalletOwner();
  const balanceAfter = useWalletBalance(); // top up sudah dicatat di layar konfirmasi
  const balanceBefore = balanceAfter - amount;

  const shareReceipt = () => {
    Share.share({
      message: [
        "Bukti Top Up Saldo",
        `ID Transaksi: #${txId}`,
        `Nominal: ${formatRp(amount)}`,
        `Metode: ${PAYMENT_METHOD_LABEL[method]}`,
        `Penerima: ${ownerName}`,
        `Waktu: ${paidAt}`,
      ].join("\n"),
    });
  };

  const downloadReceipt = () => {
    // Nanti: buat PDF/gambar bukti lalu simpan ke perangkat
    Alert.alert("Segera hadir", "Unduh bukti belum tersedia.");
  };

  // Kembali ke tab Dompet, bukan ke halaman konfirmasi
  const done = () => router.dismissAll();

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.checkCircle}>
            <MaterialCommunityIcons name="check" size={38} color={colors.white} />
          </View>
          <Text style={styles.title}>Top Up Saldo Berhasil!</Text>
          <View style={styles.timeRow}>
            <MaterialCommunityIcons name="clock-outline" size={12} color={colors.primary} />
            <Text style={styles.time}>{paidAt}</Text>
          </View>
        </View>

        <AmountCard label="NOMINAL SALDO DITAMBAHKAN" amount={amount} />

        <View style={styles.card}>
          <View style={styles.walletHeader}>
            <View style={styles.walletTitleRow}>
              <View style={styles.walletIcon}>
                <MaterialCommunityIcons name="wallet-outline" size={16} color={colors.primaryDark} />
              </View>
              <Text style={styles.walletTitle}>Saldo Saya</Text>
            </View>
            <View style={styles.readyBadge}>
              <View style={styles.readyDot} />
              <Text style={styles.readyText}>Siap Pakai</Text>
            </View>
          </View>
          <View style={styles.balanceBox}>
            <View>
              <Text style={styles.rowLabel}>Saldo Kios Sekarang</Text>
              <Text style={styles.balanceNow}>{formatRp(balanceAfter)}</Text>
            </View>
            <View style={styles.balanceRight}>
              <Text style={styles.balanceOld}>{formatRp(balanceBefore)}</Text>
              <Text style={styles.balanceDiff}>{formatSignedRp(amount)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.detailHeader}>
            <Text style={styles.detailTitle}>Rincian Pembayaran</Text>
            <View style={styles.successBadge}>
              <Text style={styles.successBadgeText}>Berhasil</Text>
            </View>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>ID Transaksi</Text>
            <View style={styles.rowInline}>
              <Text style={styles.rowValueBold}>#{txId}</Text>
              <CopyChip value={txId} variant="pill" />
            </View>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Metode Bayar</Text>
            <View style={styles.rowRight}>
              <Text style={styles.rowValue}>{PAYMENT_METHOD_LABEL[method]}</Text>
              {method === "bca" && <Text style={styles.rowSub}>{MOCK_VA_NUMBER}</Text>}
            </View>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Waktu Verifikasi</Text>
            <Text style={styles.rowValue}>Realtime Instan (1–3 Detik)</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Penerima</Text>
            <Text style={styles.rowValue}>{ownerName}</Text>
          </View>

          <View style={styles.receiptActions}>
            <Pressable style={styles.receiptButton} onPress={downloadReceipt} accessibilityRole="button">
              <MaterialCommunityIcons name="download-outline" size={15} color={colors.primaryDark} />
              <Text style={styles.receiptText}>Unduh Bukti</Text>
            </Pressable>
            <Pressable style={styles.receiptButton} onPress={shareReceipt} accessibilityRole="button">
              <MaterialCommunityIcons name="share-variant-outline" size={15} color={colors.primaryDark} />
              <Text style={styles.receiptText}>Kirim Bukti</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={styles.primaryButton} onPress={done} accessibilityRole="button">
          <Text style={styles.primaryText}>Konfirmasi</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 12, paddingTop: 40, gap: 12 },
  hero: { alignItems: "center", gap: 6, marginBottom: 4 },
  checkCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  title: { color: colors.textPrimary, fontFamily: fonts.bold, fontSize: 17 },
  timeRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  time: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 10 },
  card: { backgroundColor: colors.white, borderRadius: 14, padding: 14, gap: 12 },
  walletHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  walletTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  walletIcon: { width: 28, height: 28, borderRadius: 8, backgroundColor: colors.successBg, alignItems: "center", justifyContent: "center" },
  walletTitle: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 12 },
  readyBadge: { backgroundColor: colors.successBg, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, flexDirection: "row", alignItems: "center", gap: 4 },
  readyDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.primary },
  readyText: { color: colors.successText, fontFamily: fonts.medium, fontSize: 9 },
  balanceBox: { backgroundColor: colors.incomeTint, borderRadius: 10, padding: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  balanceNow: { color: colors.textPrimary, fontFamily: fonts.bold, fontSize: 17 },
  balanceRight: { alignItems: "flex-end" },
  balanceOld: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 10, textDecorationLine: "line-through" },
  balanceDiff: { color: colors.primary, fontFamily: fonts.semiBold, fontSize: 11 },
  detailHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  detailTitle: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 13 },
  successBadge: { backgroundColor: colors.successBg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  successBadgeText: { color: colors.successText, fontFamily: fonts.medium, fontSize: 9 },
  row: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 8 },
  rowInline: { flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 1 },
  rowRight: { alignItems: "flex-end", flexShrink: 1 },
  rowLabel: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 11 },
  rowValue: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 11, textAlign: "right" },
  rowValueBold: { color: colors.textPrimary, fontFamily: fonts.bold, fontSize: 11, flexShrink: 1 },
  rowSub: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 10 },
  receiptActions: { flexDirection: "row", gap: 8, marginTop: 2 },
  receiptButton: { flex: 1, backgroundColor: colors.successBg, borderRadius: 10, paddingVertical: 10, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  receiptText: { color: colors.primaryDark, fontFamily: fonts.medium, fontSize: 11 },
  footer: { padding: 12, backgroundColor: colors.background },
  primaryButton: { backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  primaryText: { color: colors.white, fontFamily: fonts.semiBold, fontSize: 13 },
});
