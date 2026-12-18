import { ComponentProps } from "react";
import {
  Alert,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import OrderRouteSection from "./OrderRouteSection";
import { colors } from "../constants/colors";
import { ADMIN_PHONE } from "../constants/support";
import { fonts } from "../constants/typography";
import { formatRp } from "../constants/wallet";
import { useActiveOrderStore } from "../store/activeOrderStore";
import { buildDirectionsUrl } from "../utils/mapsLink";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

const ACTION_ORANGE = "#f58f29";

type Props = {
  title: string;
  /** Tujuan tombol "Lihat Rute": titik ambil toko atau titik antar customer */
  routeTarget: "pickup" | "dropoff";
  buttonLabel: string;
  onPrimaryPress: () => void;
  /** Tampilkan "Biaya Pengantaran" di footer (tahap pesanan masuk) */
  showFare?: boolean;
  /** Tampilkan catatan "Untuk Membatalkan Pesanan..." */
  showCancelNote?: boolean;
  /** Tombol salin di samping kode pesanan */
  copyableCode?: boolean;
  /** Titik yang sedang dituju (titik lain tampil abu-abu) */
  activeStop?: "pickup" | "dropoff";
  /** Titik antar customer ditampilkan di atas titik ambil */
  dropoffFirst?: boolean;
  /** Warna tombol utama di footer */
  buttonTone?: "orange" | "green";
};

function callNumber(phone?: string) {
  if (!phone) {
    Alert.alert("Nomor belum tersedia", "Nomor telepon belum ada untuk saat ini.");
    return;
  }
  Linking.openURL(`tel:${phone}`);
}

// Halaman statis (tidak bisa digeser) untuk pesanan yang sedang berjalan: menuju toko
// ("Pesanan Masuk") atau menuju customer ("Antar Pesanan"). Tombol "Lihat Rute" membuka
// navigasi Google Maps langsung — tidak ada peta yang ditampilkan di dalam aplikasi.
export default function ActiveOrderView({
  title,
  routeTarget,
  buttonLabel,
  onPrimaryPress,
  showFare = true,
  showCancelNote = true,
  copyableCode = false,
  activeStop,
  dropoffFirst = false,
  buttonTone = "orange",
}: Props) {
  const router = useRouter();
  const orders = useActiveOrderStore((state) => state.orders);
  const completedIds = useActiveOrderStore((state) => state.completedIds);

  if (orders.length === 0) {
    return (
      <SafeAreaView style={styles.screen}>
        <Header title={title} onBack={() => router.back()} />
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Pesanan tidak ditemukan.</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Pesanan yang sedang dikerjakan paling atas; yang sudah selesai diantar turun ke bawah
  const sortedOrders = [...orders].sort(
    (a, b) => Number(!!completedIds[a.id]) - Number(!!completedIds[b.id]),
  );
  const first = sortedOrders[0];
  const isBatch = orders.length > 1;
  const totalFare = orders.reduce((sum, order) => sum + order.fare, 0);
  const pickupName = first.detail?.pickupName ?? first.pickup.name;
  const pickupAddress = first.detail?.pickupAddress ?? first.pickup.address;

  const openRoute = () => {
    // Pakai koordinat kalau ada; teks alamat hanya cadangan
    const destination =
      routeTarget === "dropoff"
        ? (first.dropoff.coordinate ??
          first.detail?.dropoffAddress ??
          `${first.dropoff.name}, ${first.dropoff.address}`)
        : (first.pickup.coordinate ?? `${pickupName}, ${pickupAddress}`);
    Linking.openURL(buildDirectionsUrl(destination)).catch(() =>
      Alert.alert("Gagal membuka peta", "Pastikan aplikasi Google Maps atau browser tersedia."),
    );
  };

  const actions: { icon: IconName; label: string; onPress: () => void }[] = [
    { icon: "phone", label: "Telepon", onPress: () => callNumber(first.detail?.buyerPhone) },
    { icon: "message-text", label: "Chat", onPress: () => Alert.alert("Segera hadir", "Fitur chat belum tersedia.") },
    { icon: "help", label: "Hubungi Admin", onPress: () => callNumber(ADMIN_PHONE) },
  ];

  return (
    <SafeAreaView style={styles.screen}>
      <Header title={title} onBack={() => router.back()} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={isBatch}
      >
        <View style={styles.handle} />

        <Pressable style={styles.routePill} onPress={openRoute} accessibilityRole="button">
          <Text style={styles.routePillText}>Lihat Rute</Text>
        </Pressable>

        <View style={styles.actions}>
          {actions.map((action) => (
            <Pressable
              key={action.label}
              style={styles.action}
              onPress={action.onPress}
              accessibilityRole="button"
              accessibilityLabel={action.label}
            >
              <View style={styles.actionCircle}>
                <MaterialCommunityIcons name={action.icon} size={20} color={colors.white} />
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </Pressable>
          ))}
        </View>

        {showCancelNote ? (
          <Text style={styles.cancelNote}>Untuk Membatalkan Pesanan, Silahkan Hubungi Admin</Text>
        ) : null}
        <Text style={styles.routeTitle}>Rute Pesanan</Text>

        {sortedOrders.map((order) => (
          <View key={order.id} style={completedIds[order.id] ? styles.doneOrder : undefined}>
            <OrderRouteSection
              order={order}
              showSequence={isBatch}
              copyableCode={copyableCode}
              activeStop={activeStop}
              dropoffFirst={dropoffFirst}
            />
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        {showFare ? (
          <View>
            <Text style={styles.fareLabel}>Biaya Pengantaran</Text>
            <Text style={styles.fareValue}>{formatRp(totalFare)}</Text>
          </View>
        ) : null}
        <Pressable
          style={[
            styles.pickUpButton,
            !showFare && styles.pickUpButtonFull,
            buttonTone === "green" && styles.pickUpButtonGreen,
          ]}
          onPress={onPrimaryPress}
          accessibilityRole="button"
        >
          <Text style={styles.pickUpText}>{buttonLabel}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.header}>
      <Pressable
        onPress={onBack}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Kembali"
        style={styles.backButton}
      >
        <MaterialCommunityIcons name="chevron-left" size={27} color={colors.white} />
      </Pressable>
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={styles.headerSpacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { minHeight: 82, paddingTop: 32, paddingBottom: 4, backgroundColor: colors.primary, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12 },
  backButton: { width: 32, alignItems: "flex-start", justifyContent: "center" },
  headerTitle: { color: colors.white, fontFamily: fonts.medium, fontSize: 14 },
  headerSpacer: { width: 32 },
  emptyState: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { fontFamily: fonts.medium, fontSize: 12, color: colors.textSecondary },
  scroll: { flex: 1, backgroundColor: colors.white },
  scrollContent: { paddingTop: 8, paddingHorizontal: 14, paddingBottom: 20, gap: 12 },
  handle: { alignSelf: "center", width: 36, height: 4, borderRadius: 2, backgroundColor: colors.disabled },
  routePill: { alignSelf: "center", marginTop: 8, backgroundColor: colors.headerIcon, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 6 },
  routePillText: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.white },
  actions: { flexDirection: "row", marginTop: 6 },
  action: { flex: 1, alignItems: "center", gap: 4 },
  actionCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center" },
  actionLabel: { fontFamily: fonts.medium, fontSize: 10, color: colors.textPrimary },
  cancelNote: { fontFamily: fonts.semiBold, fontSize: 10, color: colors.danger, textAlign: "center", marginTop: 4 },
  routeTitle: { fontFamily: fonts.bold, fontSize: 14, color: colors.textPrimary, textAlign: "center", marginTop: 4, marginBottom: 4 },
  doneOrder: { opacity: 0.45 },
  footer: { backgroundColor: colors.white, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 18, borderTopWidth: 1, borderTopColor: colors.divider },
  fareLabel: { fontFamily: fonts.regular, fontSize: 10, color: colors.textMuted },
  fareValue: { fontFamily: fonts.extraBold, fontSize: 20, color: colors.primaryDark },
  pickUpButton: { flex: 1, maxWidth: 180, backgroundColor: ACTION_ORANGE, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  pickUpButtonFull: { maxWidth: undefined },
  pickUpButtonGreen: { backgroundColor: colors.primaryDark },
  pickUpText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
});
