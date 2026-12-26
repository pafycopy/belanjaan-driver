import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import AmountCard from "./AmountCard";
import BankMark from "./BankMark";
import { colors } from "../../constants/colors";
import { formatAccountNumberSpaced, formatRp, type Bank } from "../../constants/wallet";
import { fonts } from "../../constants/typography";

type Props = {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  bank: Bank;
  ownerName: string;
  accountNumber: string;
  amount: number;
  note: string;
  balance: number;
};

export default function TransferConfirmSheet({
  visible,
  onClose,
  onConfirm,
  bank,
  ownerName,
  accountNumber,
  amount,
  note,
  balance,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Tutup" />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Pressable
            style={styles.closeButton}
            onPress={onClose}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Tutup"
          >
            <MaterialCommunityIcons name="close" size={16} color={colors.textPrimary} />
          </Pressable>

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
                <Text style={styles.rowValueMuted} numberOfLines={2}>{note.trim() || "-"}</Text>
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
            <Pressable style={styles.primaryButton} onPress={onConfirm} accessibilityRole="button">
              <Text style={styles.primaryText}>Konfirmasi</Text>
            </Pressable>
            <Pressable style={styles.secondaryButton} onPress={onClose} accessibilityRole="button">
              <Text style={styles.secondaryText}>Periksa Kembali Data Transfer</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  backdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.45)" },
  sheet: { maxHeight: "92%", backgroundColor: colors.background, borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingTop: 8 },
  handle: { alignSelf: "center", width: 36, height: 4, borderRadius: 2, backgroundColor: colors.disabled },
  closeButton: { position: "absolute", top: 14, right: 14, width: 28, height: 28, borderRadius: 14, backgroundColor: colors.white, alignItems: "center", justifyContent: "center", zIndex: 2 },
  content: { padding: 14, paddingTop: 12, gap: 12 },
  hero: { alignItems: "center", gap: 4 },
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
  footer: { padding: 14, paddingTop: 6, gap: 8 },
  primaryButton: { backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  primaryText: { color: colors.white, fontFamily: fonts.semiBold, fontSize: 13 },
  secondaryButton: { borderRadius: 12, borderWidth: 1, borderColor: colors.disabled, paddingVertical: 12, alignItems: "center" },
  secondaryText: { color: colors.textSecondary, fontFamily: fonts.medium, fontSize: 11 },
});
