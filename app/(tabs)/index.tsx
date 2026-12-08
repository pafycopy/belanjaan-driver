import { useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import IncomingOrderModal from "../../components/IncomingOrderModal";
import OrdersEmptyState from "../../components/OrdersEmptyState";
import StartShiftBar from "../../components/StartShiftBar";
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
  const setActiveOrders = useActiveOrderStore((s) => s.setOrders);

  // TODO(sementara): ganti dengan order yang masuk lewat socket/realtime dari
  // backend. Dipicu manual lewat tombol DEV di bawah untuk kebutuhan testing UI.
  // Satu batch bisa berisi lebih dari 1 order (double order).
  const [incomingOrders, setIncomingOrders] = useState<IncomingOrder[] | null>(null);

  const handlePress = () => {
    if (mode === "gps-problem") {
      Linking.openSettings();
      return;
    }
    setOnline(true);
  };

  const handleAccept = (orders: IncomingOrder[]) => {
    setIncomingOrders(null);
    setActiveOrders(orders);
    router.push(`/order/${orders[0].id}`);
  };

  const handleRejectOrExpire = (_orders: IncomingOrder[]) => {
    setIncomingOrders(null);
    // TODO: beri tahu backend bahwa pesanan ditolak/dilewati driver ini
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Nanti: kalau ada order, tampilkan daftar order di sini */}
        <OrdersEmptyState mode={mode} />

        {mode === "standby" && !incomingOrders ? (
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
