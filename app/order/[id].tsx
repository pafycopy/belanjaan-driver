import { ComponentProps } from "react";
import {
  Alert,
  Linking,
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
import OrderMap from "../../components/OrderMap";
import OrderRouteSection from "../../components/OrderRouteSection";
import { colors } from "../../constants/colors";
import { ADMIN_PHONE } from "../../constants/support";
import { fonts } from "../../constants/typography";
import { formatRp } from "../../constants/wallet";
import { useActiveOrderStore } from "../../store/activeOrderStore";
import { buildDirectionsUrl } from "../../utils/mapsLink";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

const ACTION_ORANGE = "#f58f29";

function callNumber(phone?: string) {
  if (!phone) {
    Alert.alert("Nomor belum tersedia", "Nomor telepon belum ada untuk saat ini.");
    return;
  }
  Linking.openURL(`tel:${phone}`);
}

export default function ActiveOrderScreen() {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const orders = useActiveOrderStore((state) => state.orders);

  if (orders.length === 0) {
    return (
      <SafeAreaView style={styles.screen}>
        <Header onBack={() => router.back()} />
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Pesanan tidak ditemukan.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const first = orders[0];
  const isBatch = orders.length > 1;
  const totalFare = orders.reduce((sum, order) => sum + order.fare, 0);
  const pickupName = first.detail?.pickupName ?? first.pickup.name;
  const pickupAddress = first.detail?.pickupAddress ?? first.pickup.address;

  const openRoute = () => {
    Linking.openURL(buildDirectionsUrl(`${pickupName}, ${pickupAddress}`));
  };

  const actions: { icon: IconName; label: string; onPress: () => void }[] = [
    { icon: "phone", label: "Telepon", onPress: () => callNumber(first.detail?.buyerPhone) },
    { icon: "message-text", label: "Chat", onPress: () => Alert.alert("Segera hadir", "Fitur chat belum tersedia.") },
    { icon: "help", label: "Hubungi Admin", onPress: () => callNumber(ADMIN_PHONE) },
  ];

  const pickUp = () => {
    // Nanti: ubah status pesanan menjadi "sudah diambil" lalu tampilkan tahap antar
    Alert.alert("Segera hadir", "Tahap Ambil Pesanan belum dibuat.");
  };

  return (
    <SafeAreaView style={styles.screen}>
      <Header onBack={() => router.back()} />

      <View style={styles.mapArea}>
        <OrderMap pickupLabel={pickupName} />
      </View>

      <View style={[styles.sheet, { maxHeight: height * 0.7 }]}>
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

        <Text style={styles.cancelNote}>Untuk Membatalkan Pesanan, Silahkan Hubungi Admin</Text>
        <Text style={styles.routeTitle}>Rute Pesanan</Text>

        <ScrollView
          style={styles.routeScroll}
          contentContainerStyle={styles.routeContent}
          showsVerticalScrollIndicator={isBatch}
          persistentScrollbar={isBatch}
          nestedScrollEnabled
        >
          {orders.map((order) => (
            <OrderRouteSection key={order.id} order={order} showSequence={isBatch} />
          ))}
        </ScrollView>

        <View style={styles.footer}>
          <View>
            <Text style={styles.fareLabel}>Biaya Pengantaran</Text>
            <Text style={styles.fareValue}>{formatRp(totalFare)}</Text>
          </View>
          <Pressable style={styles.pickUpButton} onPress={pickUp} accessibilityRole="button">
            <Text style={styles.pickUpText}>Ambil Pesanan</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

function Header({ onBack }: { onBack: () => void }) {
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
      <Text style={styles.headerTitle}>Pesanan Masuk</Text>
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
  routeScroll: { flexGrow: 0 },
  routeContent: { paddingHorizontal: 14, gap: 12, paddingBottom: 8 },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 18, borderTopWidth: 1, borderTopColor: colors.divider },
  fareLabel: { fontFamily: fonts.regular, fontSize: 10, color: colors.textMuted },
  fareValue: { fontFamily: fonts.extraBold, fontSize: 18, color: colors.textPrimary },
  pickUpButton: { flex: 1, maxWidth: 180, backgroundColor: ACTION_ORANGE, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  pickUpText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
});
