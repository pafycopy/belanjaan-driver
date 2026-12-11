import { ComponentProps, useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Linking,
  PanResponder,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import OrderMap from "./OrderMap";
import OrderRouteSection from "./OrderRouteSection";
import { colors } from "../constants/colors";
import { ADMIN_PHONE } from "../constants/support";
import { fonts } from "../constants/typography";
import { formatRp } from "../constants/wallet";
import { useActiveOrderStore } from "../store/activeOrderStore";
import { buildDirectionsUrl } from "../utils/mapsLink";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

const ACTION_ORANGE = "#f58f29";
const SHEET_PADDING_TOP = 8; // harus sama dengan paddingTop di styles.sheet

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

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

function callNumber(phone?: string) {
  if (!phone) {
    Alert.alert("Nomor belum tersedia", "Nomor telepon belum ada untuk saat ini.");
    return;
  }
  Linking.openURL(`tel:${phone}`);
}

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
  const { height } = useWindowDimensions();
  const orders = useActiveOrderStore((state) => state.orders);
  const completedIds = useActiveOrderStore((state) => state.completedIds);

  // --- Sheet bisa digeser naik/turun ---
  // Bagian atas sheet (handle sampai "Rute Pesanan") bisa ditarik. Footer (biaya + tombol)
  // tetap menempel di bawah, jadi tombol "Ambil Pesanan" selalu terlihat.
  const translateY = useRef(new Animated.Value(0)).current;
  const currentY = useRef(0); // posisi translateY saat ini
  const startY = useRef(0); // posisi saat jari mulai menggeser
  const collapsedY = useRef(0); // jarak geser maksimum (posisi tertutup)
  const isCollapsed = useRef(false);
  const sizes = useRef({ sheet: 0, header: 0 });
  const [footerHeight, setFooterHeight] = useState(0);
  const footerRef = useRef(0);

  useEffect(() => {
    const id = translateY.addListener(({ value }) => {
      currentY.current = value;
    });
    return () => translateY.removeListener(id);
  }, [translateY]);

  const snapTo = useCallback(
    (collapsed: boolean, animated = true) => {
      isCollapsed.current = collapsed;
      const target = collapsed ? collapsedY.current : 0;
      if (animated) {
        Animated.spring(translateY, { toValue: target, bounciness: 4, useNativeDriver: true }).start();
      } else {
        translateY.setValue(target);
      }
    },
    [translateY],
  );

  const recalcCollapsedY = useCallback(() => {
    const { sheet, header } = sizes.current;
    // Saat tertutup, yang tersisa terlihat: bagian atas sheet saja, di atas footer
    collapsedY.current = Math.max(0, sheet - SHEET_PADDING_TOP - header - footerRef.current);
    if (isCollapsed.current) snapTo(true, false);
  }, [snapTo]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dy) > 4 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderGrant: () => {
        translateY.stopAnimation();
        startY.current = currentY.current;
      },
      onPanResponderMove: (_, g) => {
        translateY.setValue(clamp(startY.current + g.dy, 0, collapsedY.current));
      },
      onPanResponderRelease: (_, g) => {
        const end = clamp(startY.current + g.dy, 0, collapsedY.current);
        let collapse = end > collapsedY.current / 2;
        if (g.vy > 0.6) collapse = true; // lempar ke bawah
        else if (g.vy < -0.6) collapse = false; // lempar ke atas
        snapTo(collapse);
      },
      onPanResponderTerminate: () => snapTo(isCollapsed.current),
    }),
  ).current;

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
  const pendingOrders = sortedOrders.filter((order) => !completedIds[order.id]);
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

      <View style={styles.mapArea}>
        <OrderMap orders={pendingOrders.length > 0 ? pendingOrders : sortedOrders} pickupLabel={pickupName} target={routeTarget} />
      </View>

      <Animated.View
        style={[
          styles.sheet,
          { maxHeight: height * 0.7, paddingBottom: footerHeight, transform: [{ translateY }] },
        ]}
        onLayout={(e) => {
          sizes.current.sheet = e.nativeEvent.layout.height;
          recalcCollapsedY();
        }}
      >
        {/* Area yang bisa ditarik naik/turun */}
        <View
          {...panResponder.panHandlers}
          onLayout={(e) => {
            sizes.current.header = e.nativeEvent.layout.height;
            recalcCollapsedY();
          }}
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
        </View>

        <ScrollView
          style={styles.routeScroll}
          contentContainerStyle={styles.routeContent}
          showsVerticalScrollIndicator={isBatch}
          persistentScrollbar={isBatch}
          nestedScrollEnabled
        >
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
      </Animated.View>

      {/* Footer tetap di bawah, tidak ikut bergeser */}
      <View
        style={styles.footer}
        onLayout={(e) => {
          const h = e.nativeEvent.layout.height;
          footerRef.current = h;
          setFooterHeight(h);
          recalcCollapsedY();
        }}
      >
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
  mapArea: { flex: 1 },
  emptyState: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { fontFamily: fonts.medium, fontSize: 12, color: colors.textSecondary },
  sheet: { position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 8, shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: -2 }, elevation: 12 },
  handle: { alignSelf: "center", width: 36, height: 4, borderRadius: 2, backgroundColor: colors.disabled },
  routePill: { alignSelf: "center", marginTop: 8, backgroundColor: colors.headerIcon, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 6 },
  routePillText: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.white },
  actions: { flexDirection: "row", paddingHorizontal: 16, marginTop: 14 },
  action: { flex: 1, alignItems: "center", gap: 4 },
  actionCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center" },
  actionLabel: { fontFamily: fonts.medium, fontSize: 10, color: colors.textPrimary },
  cancelNote: { fontFamily: fonts.semiBold, fontSize: 10, color: colors.danger, textAlign: "center", marginTop: 12, paddingHorizontal: 16 },
  routeTitle: { fontFamily: fonts.bold, fontSize: 14, color: colors.textPrimary, textAlign: "center", marginTop: 8, marginBottom: 8 },
  routeScroll: { flexGrow: 0, flexShrink: 1 },
  routeContent: { paddingHorizontal: 14, gap: 12, paddingBottom: 8 },
  footer: { position: "absolute", left: 0, right: 0, bottom: 0, zIndex: 2, elevation: 13, backgroundColor: colors.white, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 18, borderTopWidth: 1, borderTopColor: colors.divider },
  fareLabel: { fontFamily: fonts.regular, fontSize: 10, color: colors.textMuted },
  fareValue: { fontFamily: fonts.extraBold, fontSize: 20, color: colors.primaryDark },
  pickUpButton: { flex: 1, maxWidth: 180, backgroundColor: ACTION_ORANGE, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  pickUpButtonFull: { maxWidth: undefined },
  doneOrder: { opacity: 0.45 },
  pickUpButtonGreen: { backgroundColor: colors.primaryDark },
  pickUpText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
});
