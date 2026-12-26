import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "../../constants/colors";
import { formatOrderTotal } from "../../constants/orderHistory";
import { fonts } from "../../constants/typography";
import { useTodayOrderHistory } from "../../store/incomeStore";

export default function OrderHistoryScreen() {
  const router = useRouter();
  const orders = useTodayOrderHistory();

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
        <Text style={styles.headerTitle}>Riwayat Pesanan</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Riwayat Pesanan</Text>
        {orders.length === 0 ? (
          <Text style={styles.empty}>Belum ada pesanan yang selesai hari ini.</Text>
        ) : null}
        {orders.map((order) => (
          <View key={order.id} style={styles.orderCard}>
            <View style={styles.orderInfo}>
              <Text style={styles.orderCode}>{order.orderCode}</Text>
              <Text style={styles.customerName} numberOfLines={1}>{order.customerName}</Text>
            </View>
            <View style={styles.paymentInfo}>
              <Text style={styles.total}>{formatOrderTotal(order.total)}</Text>
              <View style={styles.timeRow}>
                <MaterialCommunityIcons name="clock-outline" size={12} color={colors.textMuted} />
                <Text style={styles.time}>{order.completedAt}</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    minHeight: 82,
    paddingTop: 32,
    paddingBottom: 4,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
  },
  backButton: { width: 32, alignItems: "flex-start", justifyContent: "center" },
  headerTitle: { color: colors.white, fontFamily: fonts.medium, fontSize: 14 },
  headerSpacer: { width: 32 },
  content: { paddingHorizontal: 12, paddingTop: 14, paddingBottom: 20, gap: 10 },
  sectionTitle: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 15, marginBottom: 2 },
  empty: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 12, textAlign: "center", paddingVertical: 32 },
  orderCard: {
    minHeight: 64,
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  orderInfo: { flex: 1, minWidth: 0, gap: 1 },
  orderCode: { color: colors.primaryDark, fontFamily: fonts.bold, fontSize: 10 },
  customerName: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 12 },
  paymentInfo: { alignItems: "flex-end", gap: 0 },
  total: { color: colors.primaryDark, fontFamily: fonts.medium, fontSize: 15 },
  timeRow: { flexDirection: "row", alignItems: "center", gap: 2 },
  time: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 9 },
});
