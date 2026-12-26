import { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { formatRupiah } from "../../constants/income";
import { fonts } from "../../constants/typography";
import { IncomingOrder } from "../../types/order";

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

  // Satu efek saja: begitu `orders` berubah (popup baru muncul), hitung batas
  // waktunya lalu jalankan interval. Penting: onExpire (yang mengubah state
  // layar induk) dipanggil DI LUAR fungsi updater setState. Kalau dipanggil di
  // dalam updater, React menganggapnya mengubah komponen lain saat render
  // dan melempar error.
  useEffect(() => {
    if (!hasOrders) return;

    const deadline = Date.now() + windowSeconds * 1000;
    setSecondsLeft(windowSeconds);

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.round((deadline - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        onExpire(orders!);
      }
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
          {/* Header hijau: label, ID pesanan, dan biaya pengantaran */}
          <View style={styles.header}>
            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.livePillText}>
                Pesanan Masuk{isBatch ? ` (${orders!.length})` : ""}
              </Text>
            </View>

            <View style={styles.idRow}>
              <Text style={styles.orderId} numberOfLines={1} adjustsFontSizeToFit>
                {combinedId}
              </Text>
              {!isBatch ? (
                <View style={styles.sequencePillHeader}>
                  <Text style={styles.sequenceTextHeader}>Pesanan {orders![0].sequence}</Text>
                </View>
              ) : null}
            </View>

            <View style={styles.fareBox}>
              <Text style={styles.fareLabel}>Biaya pengantaran</Text>
              <Text style={styles.fareValue}>{formatRupiah(combinedFare)}</Text>
            </View>
          </View>

          <View style={styles.body}>
            <ScrollView
              style={styles.ordersScroll}
              contentContainerStyle={styles.ordersScrollContent}
              showsVerticalScrollIndicator={isBatch}
              persistentScrollbar={isBatch}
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

                  {/* Titik ambil dan tujuan antar dihubungkan garis vertikal */}
                  <View style={styles.stopBox}>
                    <View style={styles.stopRow}>
                      <View style={styles.rail}>
                        <View style={styles.stopIcon}>
                          <MaterialCommunityIcons name="storefront-outline" size={16} color={colors.white} />
                        </View>
                        <View style={styles.railLine} />
                      </View>
                      <View style={[styles.stopCopy, styles.stopCopyFirst]}>
                        <Text style={[styles.stopLabel, styles.pickupLabel]}>TITIK AMBIL</Text>
                        <Text style={styles.stopName}>{order.pickup.name}</Text>
                        <Text style={styles.stopAddress}>{order.pickup.address}</Text>
                      </View>
                    </View>

                    <View style={styles.stopRow}>
                      <View style={styles.rail}>
                        <View style={styles.stopIcon}>
                          <MaterialCommunityIcons name="home-outline" size={16} color={colors.white} />
                        </View>
                      </View>
                      <View style={styles.stopCopy}>
                        <Text style={[styles.stopLabel, styles.dropoffLabel]}>TUJUAN ANTAR</Text>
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
                <MaterialCommunityIcons name="close" size={17} color={colors.danger} />
                <Text style={styles.rejectText}>Tolak</Text>
              </Pressable>

              <Pressable
                style={[styles.actionButton, styles.acceptButton]}
                onPress={() => onAccept(orders!)}
                accessibilityRole="button"
                accessibilityLabel="Terima pesanan"
              >
                <MaterialCommunityIcons name="check-circle" size={17} color={colors.white} />
                <Text style={styles.acceptText}>Terima</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// Tinggi area daftar pesanan dibuat tetap (sama untuk 1 order maupun double order),
// jadi ukuran popup tidak berubah dan order tambahan cukup di-scroll.
const ORDERS_AREA_HEIGHT = 150;
const DROPOFF_LABEL_COLOR = "#b45309"; // oranye-cokelat untuk label "TUJUAN ANTAR"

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
    borderRadius: 22,
    overflow: "hidden",
  },
  header: {
    backgroundColor: colors.primaryDark,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
  },
  livePill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.primaryDark },
  livePillText: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.textPrimary },
  idRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 10, flexWrap: "wrap" },
  orderId: { fontFamily: fonts.bold, fontSize: 22, color: colors.white, flexShrink: 1 },
  sequencePillHeader: {
    backgroundColor: "rgba(255,255,255,0.22)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  sequenceTextHeader: { fontFamily: fonts.medium, fontSize: 10.5, color: colors.white },
  fareBox: {
    marginTop: 12,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  fareLabel: { fontFamily: fonts.regular, fontSize: 11, color: "rgba(255,255,255,0.85)" },
  fareValue: { fontFamily: fonts.extraBold, fontSize: 26, lineHeight: 36, color: colors.white },
  body: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 16 },
  ordersScroll: { height: ORDERS_AREA_HEIGHT },
  ordersScrollContent: { paddingBottom: 2 },
  orderBlock: {},
  orderBlockSpacing: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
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
  stopBox: {
    backgroundColor: colors.incomeTint,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  stopRow: { flexDirection: "row", gap: 10 },
  rail: { alignItems: "center", width: 32 },
  railLine: { flex: 1, width: 2, backgroundColor: "#c7cbd6", marginVertical: 4, borderRadius: 1 },
  stopIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primaryDark,
  },
  stopCopy: { flex: 1, gap: 1, justifyContent: "center" },
  stopCopyFirst: { paddingBottom: 14 },
  stopLabel: { fontFamily: fonts.semiBold, fontSize: 10, letterSpacing: 0.5 },
  pickupLabel: { color: colors.primaryDark },
  dropoffLabel: { color: DROPOFF_LABEL_COLOR },
  stopName: { fontFamily: fonts.semiBold, fontSize: 12.5, color: colors.textPrimary },
  stopAddress: { fontFamily: fonts.regular, fontSize: 11, color: colors.textSecondary },
  countdown: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
    color: colors.danger,
    textAlign: "center",
    marginTop: 12,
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
    paddingVertical: 14,
  },
  rejectButton: { backgroundColor: "#fee2e2" },
  rejectText: { fontFamily: fonts.semiBold, fontSize: 13.5, color: colors.danger },
  acceptButton: { backgroundColor: colors.primaryDark },
  acceptText: { fontFamily: fonts.semiBold, fontSize: 13.5, color: colors.white },
});
