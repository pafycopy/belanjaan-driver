import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import type { IncomingOrder } from "../../types/order";

const NOTE_LABEL_COLOR = "#b45309"; // oranye-cokelat untuk "CATATAN PEMBELI"
const RAIL_COLOR = "#b9cdbf"; // garis penghubung titik ambil -> titik antar
const ICON_SIZE = 30;
const INACTIVE_ICON_BG = "#c4c9cf"; // titik yang sedang tidak dituju

type Props = {
  order: IncomingOrder;
  /** Tampilkan pill "Pesanan N" (dipakai kalau double order) */
  showSequence?: boolean;
  /** Tampilkan ikon salin di samping kode pesanan */
  copyableCode?: boolean;
  /** Titik yang sedang dituju. Titik lainnya tampil abu-abu. Kosong = keduanya hijau. */
  activeStop?: "pickup" | "dropoff";
  /** Taruh titik antar customer di atas titik ambil toko */
  dropoffFirst?: boolean;
};

// Titik ambil toko + titik antar customer untuk satu pesanan.
// Titik ambil tampil polos (ikon bulat + garis ke bawah), titik antar dalam card berbingkai.
export default function OrderRouteSection({
  order,
  showSequence,
  copyableCode,
  activeStop,
  dropoffFirst,
}: Props) {
  const d = order.detail;
  const pickupName = d?.pickupName ?? order.pickup.name;
  const pickupAddress = d?.pickupAddress ?? order.pickup.address;
  const dropoffTitle = d?.dropoffAddress ?? order.dropoff.name;
  const code = d?.code ?? `#${order.id}`;
  const note = d?.buyerNote?.trim();

  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copyCode = async () => {
    await Clipboard.setStringAsync(code);
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  };

  // Titik yang sedang dituju tampil hijau. Titik yang tidak dituju: ikon putih, latar abu-abu.
  // Kalau activeStop tidak diisi (layar Pesanan Masuk), kedua titik tampil hijau seperti biasa.
  const pickupActive = !activeStop || activeStop === "pickup";
  const dropoffActive = !activeStop || activeStop === "dropoff";

  const pickupRow = (
    <View style={styles.pickupRow}>
      <View style={styles.rail}>
        <View style={[styles.icon, !pickupActive && styles.iconInactive]}>
          <MaterialCommunityIcons name="storefront-outline" size={16} color={colors.white} />
        </View>
        {/* Garis penghubung hanya kalau titik ambil ada di atas kartu titik antar */}
        {!dropoffFirst ? <View style={styles.railLine} /> : null}
      </View>
      <View style={[styles.copy, !dropoffFirst && styles.pickupCopy]}>
        <Text style={pickupActive ? styles.pickupLabel : styles.mutedLabel}>TITIK AMBIL TOKO</Text>
        <Text style={styles.title}>{pickupName}</Text>
        <Text style={styles.address}>{pickupAddress}</Text>
      </View>
    </View>
  );

  const dropoffCard = (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={[styles.icon, !dropoffActive && styles.iconInactive]}>
          <MaterialCommunityIcons name="home-outline" size={16} color={colors.white} />
        </View>
        <View style={styles.copy}>
          <Text style={activeStop === "dropoff" ? styles.pickupLabel : styles.mutedLabel}>
            TITIK ANTAR CUSTOMER
          </Text>
          <Text style={styles.title}>{dropoffTitle}</Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoCol}>
          <Text style={styles.mutedLabel}>KODE PESANAN</Text>
          <View style={styles.codeRow}>
            <Text style={styles.code}>{code}</Text>
            {copyableCode ? (
              <Pressable
                onPress={copyCode}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Salin kode pesanan"
              >
                <MaterialCommunityIcons
                  name={copied ? "check" : "content-copy"}
                  size={14}
                  color={copied ? colors.primary : colors.textMuted}
                />
              </Pressable>
            ) : null}
          </View>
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
  );

  return (
    <View style={styles.wrapper}>
      {showSequence ? (
        <View style={styles.sequencePill}>
          <Text style={styles.sequenceText}>Pesanan {order.sequence}</Text>
        </View>
      ) : null}

      {dropoffFirst ? (
        <>
          {dropoffCard}
          {pickupRow}
        </>
      ) : (
        <>
          {pickupRow}
          {dropoffCard}
        </>
      )}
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

  iconInactive: { backgroundColor: INACTIVE_ICON_BG },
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
  codeRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  code: { fontFamily: fonts.extraBold, fontSize: 15, color: colors.primaryDark },
  buyer: { fontFamily: fonts.bold, fontSize: 13, color: colors.textPrimary },

  // Catatan sejajar dengan kolom "Kode Pesanan"
  noteBox: { paddingLeft: 40, gap: 1 },
  noteLabel: { fontFamily: fonts.semiBold, fontSize: 9, letterSpacing: 0.4, color: NOTE_LABEL_COLOR },
  noteText: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.textPrimary },
});
