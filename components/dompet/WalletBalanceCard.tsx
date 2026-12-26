import { useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../../constants/colors";
import { formatRp } from "../../constants/wallet";
import { useWalletOwner } from "../../hooks/useWalletOwner";
import { useWalletBalance } from "../../store/walletStore";
import { fonts } from "../../constants/typography";

type Props = {
  onTopUp: () => void;
  onTransfer: () => void;
};

export default function WalletBalanceCard({ onTopUp, onTransfer }: Props) {
  const [hidden, setHidden] = useState(false);
  const balance = useWalletBalance();
  const { mainAccount } = useWalletOwner();

  return (
    <View style={styles.card}>
      <View style={styles.actions}>
        <Pressable
          style={[styles.action, styles.actionPrimary]}
          onPress={onTopUp}
          accessibilityRole="button"
          accessibilityLabel="Isi saldo"
        >
          <MaterialCommunityIcons name="credit-card-plus-outline" size={16} color={colors.primaryDark} />
          <Text style={styles.actionPrimaryText}>Isi Saldo</Text>
        </Pressable>
        <Pressable
          style={[styles.action, styles.actionSecondary]}
          onPress={onTransfer}
          accessibilityRole="button"
          accessibilityLabel="Transfer saldo"
        >
          <MaterialCommunityIcons name="plus-circle-outline" size={16} color={colors.white} />
          <Text style={styles.actionSecondaryText}>Transfer</Text>
        </Pressable>
      </View>

      <View style={styles.balanceRow}>
        <Text style={styles.balance}>{hidden ? "Rp ••••••" : formatRp(balance)}</Text>
        <Pressable
          onPress={() => setHidden((value) => !value)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={hidden ? "Tampilkan saldo" : "Sembunyikan saldo"}
        >
          <MaterialCommunityIcons
            name={hidden ? "eye-off-outline" : "eye-outline"}
            size={20}
            color="rgba(255,255,255,0.8)"
          />
        </Pressable>
      </View>

      <View style={styles.accountPill}>
        <MaterialCommunityIcons name="bank-outline" size={14} color="rgba(255,255,255,0.85)" />
        <Text style={styles.accountText} numberOfLines={1}>
          Rekening Utama: {mainAccount}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.primaryDark, borderRadius: 16, padding: 12, gap: 12 },
  actions: { flexDirection: "row", gap: 8 },
  action: { flex: 1, borderRadius: 12, paddingVertical: 10, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  actionPrimary: { backgroundColor: colors.white },
  actionSecondary: { backgroundColor: "rgba(255,255,255,0.18)" },
  actionPrimaryText: { color: colors.primaryDark, fontFamily: fonts.semiBold, fontSize: 12 },
  actionSecondaryText: { color: colors.white, fontFamily: fonts.semiBold, fontSize: 12 },
  balanceRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  balance: { color: colors.white, fontFamily: fonts.bold, fontSize: 28, lineHeight: 38 },
  accountPill: { backgroundColor: "rgba(0,0,0,0.18)", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7, flexDirection: "row", alignItems: "center", gap: 6 },
  accountText: { color: colors.white, fontFamily: fonts.regular, fontSize: 10, flexShrink: 1 },
});
