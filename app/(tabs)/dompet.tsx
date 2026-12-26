import { useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import WalletBalanceCard from "../../components/dompet/WalletBalanceCard";
import WalletTransactionList from "../../components/dompet/WalletTransactionList";
import { colors } from "../../constants/colors";
import type { TransactionFilter } from "../../constants/wallet";

export default function DompetScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<TransactionFilter>("all");

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <WalletBalanceCard
        onTopUp={() => router.push("/isi-saldo")}
        onTransfer={() => router.push("/transfer")}
      />
      <WalletTransactionList filter={filter} onFilterChange={setFilter} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 8, paddingTop: 8, paddingBottom: 18, gap: 10 },
});
