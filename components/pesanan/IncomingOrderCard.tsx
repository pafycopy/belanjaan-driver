import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import type { IncomingOrder } from "../../types/order";

type Props = {
  order: IncomingOrder;
  onPress: () => void;
  /** Teks label di pill hijau — beda untuk pesanan yang sudah diterima vs lainnya. */
  label?: string;
};

const DROPOFF_AREA_COLOR = "#b45309"; // oranye-cokelat, sama seperti label "TUJUAN ANTAR" di tempat lain

function formatDistance(km?: number) {
  if (km == null) return "Jarak belum tersedia";
  return `Jarak - ${km.toFixed(1).replace(".", ",")} km`;
}

// Kartu pesanan yang sudah diterima driver, tampil di halaman Pesanan supaya driver
// bisa kembali ke halaman Pesanan Masuk kapan saja dengan tap kartu ini.
export default function IncomingOrderCard({ order, onPress, label = "Pesanan Diterima" }: Props) {
  return (
    <Pressable style={({ pressed }) => [styles.card, pressed && styles.cardPressed]} onPress={onPress} accessibilityRole="button">
      <View style={styles.headerRow}>
        <View style={styles.labelPill}>
          <View style={styles.labelDot} />
          <Text style={styles.labelText}>{label}</Text>
        </View>
        <Text style={styles.headerId} numberOfLines={1} adjustsFontSizeToFit>
          #{order.id}
        </Text>
        <View style={styles.sequencePill}>
          <Text style={styles.sequenceText}>Pesanan {order.sequence}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.body}>
        <Text style={styles.pickupName} numberOfLines={1}>
          {order.pickup.name}
        </Text>
        <MaterialCommunityIcons name="arrow-down" size={14} color={colors.textMuted} />
        <Text style={styles.dropoffArea} numberOfLines={1}>
          {order.dropoff.address}
        </Text>
        <Text style={styles.dropoffName} numberOfLines={1}>
          {order.dropoff.name}
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.footerRow}>
        <Text style={styles.distance}>{formatDistance(order.distanceKm)}</Text>
        <View style={styles.detailLink}>
          <Text style={styles.detailLinkText}>Detail Rute</Text>
          <MaterialCommunityIcons name="chevron-right" size={16} color={colors.textPrimary} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardPressed: { opacity: 0.9 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    backgroundColor: colors.primaryDark,
  },
  labelPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  labelDot: { width: 8, height: 8, borderRadius: 3, backgroundColor: colors.primary },
  labelText: { fontFamily: fonts.medium, fontSize: 10.5, color: colors.white },
  headerId: { fontFamily: fonts.bold, fontSize: 16, color: colors.white },
  sequencePill: { backgroundColor: colors.primary, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  sequenceText: { fontFamily: fonts.medium, fontSize: 10, color: colors.white },
  divider: { height: 1, backgroundColor: colors.divider },
  body: { alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, gap: 2 },
  pickupName: { fontFamily: fonts.semiBold, fontSize: 13.5, color: colors.primary, textAlign: "center" },
  dropoffArea: { fontFamily: fonts.semiBold, fontSize: 12.5, color: DROPOFF_AREA_COLOR, textAlign: "center", marginTop: 2 },
  dropoffName: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.textPrimary, textAlign: "center" },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  distance: { fontFamily: fonts.semiBold, fontSize: 11.5, color: colors.textPrimary },
  detailLink: { flexDirection: "row", alignItems: "center", gap: 1 },
  detailLinkText: { fontFamily: fonts.semiBold, fontSize: 11.5, color: colors.textPrimary },
});
