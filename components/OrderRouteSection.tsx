import { StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../constants/colors";
import { fonts } from "../constants/typography";
import type { IncomingOrder } from "../types/order";

const NOTE_LABEL_COLOR = "#b45309"; // oranye-cokelat untuk "CATATAN PEMBELI"
const RAIL_COLOR = "#b9cdbf"; // garis penghubung titik ambil -> titik antar
const ICON_SIZE = 30;

type Props = {
  order: IncomingOrder;
  /** Tampilkan pill "Pesanan N" (dipakai kalau double order) */
  showSequence?: boolean;
};

// Titik ambil toko + titik antar customer untuk satu pesanan.
// Titik ambil tampil polos (ikon bulat + garis ke bawah), titik antar dalam card berbingkai.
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

      {/* Titik ambil toko */}
      <View style={styles.pickupRow}>
        <View style={styles.rail}>
          <View style={styles.icon}>
            <MaterialCommunityIcons name="storefront-outline" size={16} color={colors.white} />
          </View>
          <View style={styles.railLine} />
        </View>
        <View style={[styles.copy, styles.pickupCopy]}>
          <Text style={styles.pickupLabel}>TITIK AMBIL TOKO</Text>
          <Text style={styles.title}>{pickupName}</Text>
          <Text style={styles.address}>{pickupAddress}</Text>
        </View>
      </View>

      {/* Titik antar customer */}
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.icon}>
            <MaterialCommunityIcons name="home-outline" size={16} color={colors.white} />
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

  // Titik ambil (tanpa card)
  pickupRow: { flexDirection: "row", gap: 10, paddingHorizontal: 2 },
  rail: { alignItems: "center", width: ICON_SIZE },
  railLine: { flex: 1, width: 2, backgroundColor: RAIL_COLOR, marginTop: 4, borderRadius: 1 },
  pickupCopy: { paddingBottom: 14 },

  // Titik antar (card berbingkai)
  card: { borderWidth: 1, borderColor: colors.segmentBorder, backgroundColor: colors.white, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, gap: 12 },
  row: { flexDirection: "row", gap: 10 },

  icon: { width: ICON_SIZE, height: ICON_SIZE, borderRadius: ICON_SIZE / 2, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center" },
  copy: { flex: 1, gap: 1 },
  pickupLabel: { fontFamily: fonts.semiBold, fontSize: 9, letterSpacing: 0.4, color: colors.primaryDark },
  mutedLabel: { fontFamily: fonts.semiBold, fontSize: 9, letterSpacing: 0.4, color: colors.textMuted },
  title: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.textPrimary },
  address: { fontFamily: fonts.regular, fontSize: 10.5, color: colors.textSecondary },

  // Kode pesanan | nama pembeli, dipisah garis hijau
  infoRow: { flexDirection: "row", alignItems: "center" },
  infoCol: { flex: 1, alignItems: "center", paddingHorizontal: 4, gap: 1 },
  infoDivider: { width: 1.5, alignSelf: "stretch", backgroundColor: colors.primaryDark },
  code: { fontFamily: fonts.extraBold, fontSize: 15, color: colors.primaryDark },
  buyer: { fontFamily: fonts.bold, fontSize: 13, color: colors.textPrimary },

  // Catatan sejajar dengan kolom "Kode Pesanan"
  noteBox: { paddingLeft: 40, gap: 1 },
  noteLabel: { fontFamily: fonts.semiBold, fontSize: 9, letterSpacing: 0.4, color: NOTE_LABEL_COLOR },
  noteText: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.textPrimary },
});
