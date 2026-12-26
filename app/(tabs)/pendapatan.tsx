import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import IncomeHistory from "../../components/pendapatan/IncomeHistory";
import IncomeSummaryCard from "../../components/pendapatan/IncomeSummaryCard";
import { colors } from "../../constants/colors";
import type { IncomePeriod } from "../../constants/income";

export default function PendapatanScreen() {
  const [period, setPeriod] = useState<IncomePeriod>("daily");

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <IncomeSummaryCard />
      <View style={styles.historySection}>
        <IncomeHistory period={period} onPeriodChange={setPeriod} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 8, paddingTop: 8, paddingBottom: 18 },
  historySection: { marginTop: 9 },
});
