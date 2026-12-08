import { StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../constants/colors";
import { fonts } from "../constants/typography";
import type { IncomingOrder } from "../types/order";

const NOTE_LABEL_COLOR = "#b45309"; // oranye-cokelat untuk "CATATAN PEMBELI"

type Props = {
  order: IncomingOrder;
  /** Tampilkan pill "Pesanan N" (dipakai kalau double order) */
  showSequence?: boolean;
};

// Titik ambil toko + titik antar customer untuk satu pesanan.
export default function OrderRouteSection({ order, showSequence }: Props) {
  const d = order.detail;
  const pickupName = d?.pickupName ?? order.pickup.name;
  const pickupAddress = d?.pickupAddress ?? order.pickup.address;
  const dropoffTitle = d?.dropoffAddress ?? order.dropoff.name;
  const code = d?.code ?? `#${order.id}`;
  const note = d?.buyerNote?.trim();

  return (
    <View style={styles.wrapper}>
      {showSequence ? (
        <View style={styles.sequencePill}>
          <Text style={styles.sequenceText}>Pesanan {order.sequence}</Text>
        </View>
      ) : null}

      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.icon}>
            <MaterialCommunityIcons name="storefront-outline" size={14} color={colors.white} />
          </View>
          <View style={styles.copy}>
            <Text style={styles.pickupLabel}>TITIK AMBIL TOKO</Text>
            <Text style={styles.title}>{pickupName}</Text>
            <Text style={styles.address}>{pickupAddress}</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.icon}>
            <MaterialCommunityIcons name="home-outline" size={14} color={colors.white} />
          </View>
          <View style={styles.copy}>
            <Text style={styles.mutedLabel}>TITIK ANTAR CUSTOMER</Text>
            <Text style={styles.title}>{dropoffTitle}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.infoCol}>
            <Text style={styles.mutedLabel}>KODE PESANAN</Text>
            <Text style={styles.code}>{code}</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoCol}>
            <Text style={styles.mutedLabel}>NAMA PEMBELI</Text>
            <Text style={styles.buyer}>{d?.buyerName ?? "-"}</Text>
          </View>
        </View>

        {note ? (
          <View style={styles.noteBox}>
            <Text style={styles.noteLabel}>CATATAN PEMBELI</Text>
            <Text style={styles.noteText}>{note}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 8 },
  sequencePill: { alignSelf: "flex-start", backgroundColor: colors.incomeTint, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  sequenceText: { fontFamily: fonts.medium, fontSize: 10.5, color: colors.textSecondary },
  card: { borderWidth: 1, borderColor: "#e5e7eb", backgroundColor: colors.white, borderRadius: 12, padding: 10, gap: 10 },
  row: { flexDirection: "row", gap: 10 },
  icon: { width: 24, height: 24, borderRadius: 7, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center", marginTop: 2 },
  copy: { flex: 1, gap: 1 },
  pickupLabel: { fontFamily: fonts.semiBold, fontSize: 9, letterSpacing: 0.4, color: colors.primaryDark },
  mutedLabel: { fontFamily: fonts.semiBold, fontSize: 9, letterSpacing: 0.4, color: colors.textMuted },
  title: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.textPrimary },
  address: { fontFamily: fonts.regular, fontSize: 10.5, color: colors.textSecondary },
  infoRow: { flexDirection: "row", alignItems: "center", borderTopWidth: 1, borderTopColor: colors.divider, paddingTop: 10 },
  infoCol: { flex: 1, paddingHorizontal: 4, gap: 1 },
  infoDivider: { width: 1, alignSelf: "stretch", backgroundColor: "#e5e7eb" },
  code: { fontFamily: fonts.extraBold, fontSize: 15, color: colors.primaryDark },
  buyer: { fontFamily: fonts.bold, fontSize: 13, color: colors.textPrimary },
  noteBox: { borderTopWidth: 1, borderTopColor: colors.divider, paddingTop: 8, gap: 1 },
  noteLabel: { fontFamily: fonts.semiBold, fontSize: 9, letterSpacing: 0.4, color: NOTE_LABEL_COLOR },
  noteText: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.textPrimary },
});
