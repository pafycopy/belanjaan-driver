import { useState } from "react";
import { FlatList, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import IncomingOrderCard from "../../components/pesanan/IncomingOrderCard";
import IncomingOrderModal from "../../components/pesanan/IncomingOrderModal";
import OrdersEmptyState from "../../components/pesanan/OrdersEmptyState";
import StartShiftBar from "../../components/pesanan/StartShiftBar";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import { MOCK_DOUBLE_ORDER, MOCK_INCOMING_ORDER } from "../../constants/mockOrders";
import { useActiveOrderStore } from "../../store/activeOrderStore";
import { selectDriverMode, useDriverStore } from "../../store/driverStore";
import { IncomingOrder } from "../../types/order";

export default function OrdersScreen() {
  const router = useRouter();
  const mode = useDriverStore(selectDriverMode);
  const setOnline = useDriverStore((s) => s.setOnline);
  // Fallback ke [] kalau store belum siap / state tidak terduga — mencegah
  // "Cannot read property 'id' of undefined" saat render pertama.
  const activeOrders = useActiveOrderStore((s) => s.orders) ?? [];
  const setActiveOrders = useActiveOrderStore((s) => s.setOrders);

  // TODO(sementara): ganti dengan order yang masuk lewat socket/realtime dari
  // backend. Dipicu manual lewat tombol DEV di bawah untuk kebutuhan testing UI.
  const [incomingOrders, setIncomingOrders] = useState<IncomingOrder[] | null>(null);

  const handlePress = () => {
    if (mode === "gps-problem") {
      Linking.openSettings();
      return;
    }
    setOnline(true);
  };

  const handleAccept = (orders: IncomingOrder[]) => {
    if (orders.length === 0) return;
    setIncomingOrders(null);
    setActiveOrders(orders);
    router.push(`/order/${orders[0].id}`);
  };

  const handleRejectOrExpire = (_orders: IncomingOrder[]) => {
    setIncomingOrders(null);
    // TODO: beri tahu backend bahwa pesanan ditolak/dilewati driver ini
  };

  // Pesanan yang sudah diterima (lewat popup di atas) tampil sebagai kartu di sini,
  // supaya driver bisa kembali ke halaman Pesanan Masuk kapan saja dengan tap kartu.
  // Buang entri kosong/tak terduga sebelum dirender — sumber paling umum dari
  // "Cannot read property 'id' of undefined" di FlatList.
  const validActiveOrders = activeOrders.filter((order): order is IncomingOrder => !!order?.id);
  const hasActiveOrders = validActiveOrders.length > 0;
  const goToActiveOrder = () => {
    if (!validActiveOrders[0]) return;
    router.push(`/order/${validActiveOrders[0].id}`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {hasActiveOrders ? (
          <FlatList
            data={validActiveOrders}
            keyExtractor={(order) => order.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <IncomingOrderCard order={item} label="Pesanan Diterima" onPress={goToActiveOrder} />
            )}
          />
        ) : (
          <OrdersEmptyState mode={mode} />
        )}

        {mode === "standby" && !incomingOrders && !hasActiveOrders ? (
          <View style={styles.devButtonGroup}>
            <Pressable
              style={styles.devButton}
              onPress={() => setIncomingOrders([MOCK_INCOMING_ORDER])}
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="flask-outline" size={16} color={colors.white} />
              <Text style={styles.devButtonText}>DEV: Pesanan Masuk</Text>
            </Pressable>

            <Pressable
              style={styles.devButton}
              onPress={() => setIncomingOrders(MOCK_DOUBLE_ORDER)}
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="flask-outline" size={16} color={colors.white} />
              <Text style={styles.devButtonText}>DEV: Double Order</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      {/* Bar ini hilang total begitu status ON (standby) — tidak ada status offline lagi */}
      {mode !== "standby" ? (
        <StartShiftBar mode={mode} onPress={handlePress} />
      ) : null}

      <IncomingOrderModal
        orders={incomingOrders}
        onAccept={handleAccept}
        onReject={handleRejectOrExpire}
        onExpire={handleRejectOrExpire}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1 },
  list: { padding: 14, gap: 12 },
  devButtonGroup: {
    position: "absolute",
    bottom: 20,
    alignSelf: "center",
    flexDirection: "row",
    gap: 8,
  },
  devButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.textPrimary,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 10,
    opacity: 0.85,
  },
  devButtonText: { fontFamily: fonts.medium, fontSize: 10.5, color: colors.white },
});
