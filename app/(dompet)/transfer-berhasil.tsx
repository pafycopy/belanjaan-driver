import { useMemo } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import AmountCard from "../../components/dompet/AmountCard";
import BankMark from "../../components/dompet/BankMark";
import CopyChip from "../../components/common/CopyChip";
import { colors } from "../../constants/colors";
import { BANKS, formatAccountNumber, formatDateTimeId } from "../../constants/wallet";
import { fonts } from "../../constants/typography";

export default function TransferSuccessScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    amount?: string;
    bankId?: string;
    accountNumber?: string;
    ownerName?: string;
    note?: string;
    txId?: string;
  }>();
  const amount = Number(params.amount) || 0;
  const bank = BANKS.find((item) => item.id === params.bankId) ?? BANKS[0];
  const accountNumber = params.accountNumber ?? "";
  const note = (params.note ?? "").trim();
  const txId = params.txId ?? "-";
  const paidAt = useMemo(() => formatDateTimeId(new Date()), []);

  // Kembali ke tab Dompet, bukan ke halaman PIN atau transfer
  const done = () => router.dismissAll();

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.checkCircle}>
            <MaterialCommunityIcons name="check" size={38} color={colors.white} />
          </View>
          <Text style={styles.title}>Transfer Berhasil!</Text>
          <View style={styles.timeRow}>
            <MaterialCommunityIcons name="clock-outline" size={12} color={colors.primary} />
            <Text style={styles.time}>{paidAt}</Text>
          </View>
        </View>

        <AmountCard label="TOTAL TERKIRIM" amount={amount} />

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.sectionLabel}>REKENING TUJUAN</Text>
            <View style={styles.bankChip}>
              <Text style={styles.bankChipText}>{bank.fullName}</Text>
            </View>
          </View>
          <View style={styles.recipient}>
            <BankMark bank={bank} />
            <View style={styles.recipientCopy}>
              <View style={styles.nameRow}>
                <Text style={styles.recipientName}>{params.ownerName ?? "-"}</Text>
                <MaterialCommunityIcons name="shield-check" size={13} color={colors.primary} />
              </View>
              <Text style={styles.recipientNumber}>{formatAccountNumber(accountNumber)}</Text>
            </View>
            <CopyChip value={accountNumber} />
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.detailTitle}>Rincian Transaksi Digital</Text>
            <View style={styles.successBadge}>
              <Text style={styles.successBadgeText}>Berhasil</Text>
            </View>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>ID Referensi</Text>
            <View style={styles.rowInline}>
              <Text style={styles.rowValueBold} numberOfLines={1}>#{txId}</Text>
              <CopyChip value={txId} variant="pill" label="" />
            </View>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Catatan / Berita</Text>
            <Text style={styles.rowValue} numberOfLines={2}>{note || "-"}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Biaya Transfer</Text>
            <View style={styles.freeBadge}>
              <Text style={styles.freeText}>GRATIS</Text>
            </View>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Kecepatan Transaksi</Text>
            <Text style={styles.rowValueGreen}>Realtime (1–3 Detik)</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Jalur Transaksi</Text>
            <Text style={styles.rowValue}>BI-FAST</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={styles.primaryButton} onPress={done} accessibilityRole="button">
          <Text style={styles.primaryText}>Kembali ke Beranda</Text>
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
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  sectionLabel: { color: colors.textSecondary, fontFamily: fonts.semiBold, fontSize: 9, letterSpacing: 0.5 },
  bankChip: { backgroundColor: colors.neutralBg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  bankChipText: { color: colors.neutralText, fontFamily: fonts.medium, fontSize: 9 },
  recipient: { flexDirection: "row", alignItems: "center", gap: 10 },
  recipientCopy: { flex: 1 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  recipientName: { color: colors.textPrimary, fontFamily: fonts.bold, fontSize: 13, flexShrink: 1 },
  recipientNumber: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 11, letterSpacing: 0.5 },
  detailTitle: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 13 },
  successBadge: { backgroundColor: colors.successBg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  successBadgeText: { color: colors.successText, fontFamily: fonts.medium, fontSize: 9 },
  row: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10 },
  rowInline: { flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 1 },
  rowLabel: { color: colors.textSecondary, fontFamily: fonts.regular, fontSize: 11 },
  rowValue: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 11, textAlign: "right", flexShrink: 1 },
  rowValueBold: { color: colors.textPrimary, fontFamily: fonts.bold, fontSize: 11, flexShrink: 1 },
  rowValueGreen: { color: colors.primary, fontFamily: fonts.semiBold, fontSize: 11 },
  freeBadge: { backgroundColor: colors.successBg, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  freeText: { color: colors.successText, fontFamily: fonts.bold, fontSize: 9 },
  footer: { padding: 12, backgroundColor: colors.background },
  primaryButton: { backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  primaryText: { color: colors.white, fontFamily: fonts.semiBold, fontSize: 13 },
});
