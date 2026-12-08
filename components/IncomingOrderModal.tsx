import { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../constants/colors";
import { formatRupiah } from "../constants/income";
import { fonts } from "../constants/typography";
import { IncomingOrder } from "../types/order";

type Props = {
  /** Biasanya 1 order. Kalau driver dapat double order, isi lebih dari 1 —
   * daftarnya otomatis bisa discroll di dalam popup. */
  orders: IncomingOrder[] | null;
  onAccept: (orders: IncomingOrder[]) => void;
  onReject: (orders: IncomingOrder[]) => void;
  /** Dipanggil saat waktu habis tanpa driver menekan Terima/Tolak */
  onExpire: (orders: IncomingOrder[]) => void;
};

export default function IncomingOrderModal({ orders, onAccept, onReject, onExpire }: Props) {
  const hasOrders = !!orders && orders.length > 0;
  // Semua order dalam satu batch berbagi satu hitungan mundur yang sama.
  const windowSeconds = orders?.[0]?.responseWindowSeconds ?? 0;
  const [secondsLeft, setSecondsLeft] = useState(windowSeconds);

  // Satu efek saja: begitu `orders` berubah (popup baru muncul), reset detik
  // lalu jalankan interval-nya. Dipisah jadi 2 efek sebelumnya menyebabkan
  // popup langsung "expire" seketika muncul, karena efek pengecekan habis
  // waktu sempat jalan duluan dengan nilai detik yang belum direset.
  useEffect(() => {
    if (!hasOrders) return;

    setSecondsLeft(windowSeconds);

    const interval = setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          clearInterval(interval);
          onExpire(orders!);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  if (!hasOrders) return null;

  const isBatch = orders!.length > 1;
  // Double/triple order: gabung jadi "#BP-1 - #BP-2 - #BP-3" dan satu total biaya.
  const combinedId = orders!.map((order) => `#${order.id}`).join(" - ");
  const combinedFare = orders!.reduce((sum, order) => sum + order.fare, 0);

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.liveDot} />
            <Text style={styles.headerLabel}>
              Pesanan Masuk{isBatch ? ` (${orders!.length})` : ""}
            </Text>
          </View>

          <View style={styles.idRow}>
            <Text style={styles.orderId}>{combinedId}</Text>
            {!isBatch ? (
              <View style={styles.sequencePill}>
                <Text style={styles.sequenceText}>Pesanan {orders![0].sequence}</Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.fareLabel}>Biaya pengantaran</Text>
          <Text style={styles.fareValue}>{formatRupiah(combinedFare)}</Text>

          <ScrollView
            style={styles.ordersScroll}
            contentContainerStyle={styles.ordersScrollContent}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {orders!.map((order, index) => (
              <View
                key={order.id}
                style={[styles.orderBlock, index > 0 && styles.orderBlockSpacing]}
              >
                {isBatch ? (
                  <View style={styles.sequencePillInline}>
                    <Text style={styles.sequenceText}>Pesanan {order.sequence}</Text>
                  </View>
                ) : null}

                {/* Satu order = satu kartu abu-abu, titik ambil & tujuan antar digabung di dalamnya */}
                <View style={styles.stopBox}>
                  <View style={styles.stopRow}>
                    <View style={[styles.stopIcon, styles.pickupIcon]}>
                      <MaterialCommunityIcons
                        name="storefront-outline"
                        size={16}
                        color={colors.primaryDark}
                      />
                    </View>
                    <View style={styles.stopCopy}>
                      <Text style={styles.stopLabel}>TITIK AMBIL</Text>
                      <Text style={styles.stopName}>{order.pickup.name}</Text>
                      <Text style={styles.stopAddress}>{order.pickup.address}</Text>
                    </View>
                  </View>

                  <View style={styles.stopDivider} />

                  <View style={styles.stopRow}>
                    <View style={[styles.stopIcon, styles.dropoffIcon]}>
                      <MaterialCommunityIcons name="home-outline" size={16} color={colors.primaryDark} />
                    </View>
                    <View style={styles.stopCopy}>
                      <Text style={styles.stopLabel}>TUJUAN ANTAR</Text>
                      <Text style={styles.stopName}>{order.dropoff.name}</Text>
                      <Text style={styles.stopAddress}>{order.dropoff.address}</Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>

          <Text style={styles.countdown}>Hitungan mundur dalam {secondsLeft} detik...</Text>

          <View style={styles.actionsRow}>
            <Pressable
              style={[styles.actionButton, styles.rejectButton]}
              onPress={() => onReject(orders!)}
              accessibilityRole="button"
              accessibilityLabel="Tolak pesanan"
            >
              <MaterialCommunityIcons name="close" size={16} color={colors.danger} />
              <Text style={styles.rejectText}>Tolak</Text>
            </Pressable>

            <Pressable
              style={[styles.actionButton, styles.acceptButton]}
              onPress={() => onAccept(orders!)}
              accessibilityRole="button"
              accessibilityLabel="Terima pesanan"
            >
              <MaterialCommunityIcons name="check-circle" size={16} color={colors.white} />
              <Text style={styles.acceptText}>Terima</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const MAX_ORDERS_VISIBLE_HEIGHT = 330;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(17,24,39,0.55)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
    overflow: "hidden",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.primary,
    marginHorizontal: -16,
    marginTop: -14,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 12,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.white },
  headerLabel: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.white },
  ordersScroll: { maxHeight: MAX_ORDERS_VISIBLE_HEIGHT },
  ordersScrollContent: { paddingBottom: 2 },
  orderBlock: {},
  orderBlockSpacing: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  idRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" },
  orderId: { fontFamily: fonts.bold, fontSize: 16, color: colors.textPrimary },
  sequencePill: {
    backgroundColor: colors.incomeTint,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  sequencePillInline: {
    alignSelf: "flex-start",
    backgroundColor: colors.incomeTint,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginBottom: 8,
  },
  sequenceText: { fontFamily: fonts.medium, fontSize: 10.5, color: colors.textSecondary },
  fareLabel: { fontFamily: fonts.regular, fontSize: 11, color: colors.textMuted },
  fareValue: { fontFamily: fonts.extraBold, fontSize: 24, color: colors.primaryDark, marginBottom: 12 },
  // Satu kartu abu-abu yang membungkus titik ambil + tujuan antar sekaligus
  stopBox: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 10,
    gap: 10,
    marginBottom: 4,
  },
  stopRow: { flexDirection: "row", gap: 10 },
  stopDivider: { height: 1, backgroundColor: colors.divider },
  stopIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  pickupIcon: {},
  dropoffIcon: {},
  stopCopy: { flex: 1, gap: 1 },
  stopLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 10,
    color: colors.primaryDark,
    letterSpacing: 0.4,
  },
  stopName: { fontFamily: fonts.semiBold, fontSize: 12.5, color: colors.textPrimary },
  stopAddress: { fontFamily: fonts.regular, fontSize: 11, color: colors.textSecondary },
  countdown: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
    color: colors.danger,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 12,
  },
  actionsRow: { flexDirection: "row", gap: 10 },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 14,
    paddingVertical: 13,
  },
  rejectButton: { backgroundColor: "#fee2e2" },
  rejectText: { fontFamily: fonts.semiBold, fontSize: 13.5, color: colors.danger },
  acceptButton: { backgroundColor: colors.primary },
  acceptText: { fontFamily: fonts.semiBold, fontSize: 13.5, color: colors.white },
});
