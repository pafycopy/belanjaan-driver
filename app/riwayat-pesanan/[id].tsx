import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import IncomeDetailSummaryCard from "../../components/IncomeDetailSummaryCard";
import { colors } from "../../constants/colors";
import { ORDER_HISTORY, formatOrderTotal } from "../../constants/orderHistory";
import { fonts } from "../../constants/typography";

export default function OrderIncomeDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const selectedOrder = ORDER_HISTORY.find((order) => order.id === id);

  const openOrder = (orderId: string) => {
    // Push route baru agar setiap lapisan tetap tersimpan di navigation stack.
    router.push({ pathname: "/riwayat-pesanan/[id]", params: { id: orderId } });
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
        <Text style={styles.headerTitle}>Rincian Pendapatan</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <IncomeDetailSummaryCard />

        {selectedOrder ? (
          <View style={styles.selectedCard}>
            <View style={styles.selectedCopy}>
              <Text style={styles.selectedLabel}>Pesanan yang dipilih</Text>
              <Text style={styles.selectedCode}>{selectedOrder.orderCode}</Text>
              <Text style={styles.selectedCustomer}>{selectedOrder.customerName}</Text>
            </View>
            <View style={styles.selectedPayment}>
              <Text style={styles.selectedTotal}>{formatOrderTotal(selectedOrder.total)}</Text>
              <View style={styles.timeRow}>
                <MaterialCommunityIcons name="clock-outline" size={12} color={colors.textMuted} />
                <Text style={styles.time}>{selectedOrder.completedAt}</Text>
              </View>
            </View>
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>Riwayat Pesanan</Text>
        {ORDER_HISTORY.map((order) => (
          <Pressable
            key={order.id}
            onPress={() => openOrder(order.id)}
            style={({ pressed }) => [
              styles.orderCard,
              order.id === id && styles.currentOrderCard,
              pressed && styles.orderCardPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Buka detail pesanan ${order.orderCode}, ${order.customerName}`}
          >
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
            <MaterialCommunityIcons name="chevron-right" size={18} color={colors.textMuted} />
          </Pressable>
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
  content: { paddingHorizontal: 12, paddingTop: 12, paddingBottom: 22, gap: 10 },
  selectedCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  selectedCopy: { flex: 1, gap: 2 },
  selectedLabel: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 10 },
  selectedCode: { color: colors.primaryDark, fontFamily: fonts.bold, fontSize: 12 },
  selectedCustomer: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 12 },
  selectedPayment: { alignItems: "flex-end" },
  selectedTotal: { color: colors.primaryDark, fontFamily: fonts.semiBold, fontSize: 16 },
  sectionTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.medium,
    fontSize: 15,
    marginTop: 2,
    marginBottom: 0,
  },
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
  currentOrderCard: { borderWidth: 1, borderColor: colors.primary },
  orderCardPressed: { opacity: 0.75 },
  orderInfo: { flex: 1, minWidth: 0, gap: 1 },
  orderCode: { color: colors.primaryDark, fontFamily: fonts.bold, fontSize: 10 },
  customerName: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 12 },
  paymentInfo: { alignItems: "flex-end" },
  total: { color: colors.primaryDark, fontFamily: fonts.medium, fontSize: 15 },
  timeRow: { flexDirection: "row", alignItems: "center", gap: 2 },
  time: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 9 },
});
