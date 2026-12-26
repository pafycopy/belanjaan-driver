import { useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { colors } from "../../../constants/colors";
import { fonts } from "../../../constants/typography";
import { formatRp } from "../../../constants/wallet";
import { useActiveOrderStore } from "../../../store/activeOrderStore";
import type { OrderItem } from "../../../types/order";

const ACTION_ORANGE = "#f58f29";
const COLLAPSED_ITEM_COUNT = 2;

function formatTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `Hari Ini, ${pad(date.getHours())}:${pad(date.getMinutes())} WIB`;
}

// Halaman bukti pesanan: ambil foto dulu, lalu pratinjau + konfirmasi.
// Setelah Konfirmasi: 1 pesanan -> Selesaikan Pesanan, lebih dari 1 -> kembali ke Daftar Pesanan.
export default function ProofScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const orders = useActiveOrderStore((state) => state.orders);
  const savedProof = useActiveOrderStore((state) => state.proofs[id ?? ""]);
  const setProof = useActiveOrderStore((state) => state.setProof);

  const order = orders.find((item) => item.id === id);

  // Foto yang baru diambil belum tersimpan sampai driver menekan Konfirmasi
  const [uri, setUri] = useState<string | null>(savedProof ?? null);
  const [takenAt, setTakenAt] = useState<Date | null>(savedProof ? new Date() : null);
  const [expanded, setExpanded] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  if (!order) {
    return (
      <SafeAreaView style={styles.screen}>
        <Header onBack={() => router.back()} />
        <View style={styles.center}>
          <Text style={styles.emptyText}>Pesanan tidak ditemukan.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const items: OrderItem[] = order.detail?.items ?? [];
  const visibleItems = expanded ? items : items.slice(0, COLLAPSED_ITEM_COUNT);

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Izin kamera diperlukan", "Aktifkan izin kamera untuk mengunggah bukti.");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
      if (!result.canceled) {
        setUri(result.assets[0].uri);
        setTakenAt(new Date());
      }
    } catch {
      Alert.alert("Gagal membuka kamera", "Coba lagi sebentar.");
    }
  };

  const confirm = () => {
    if (!uri) return;
    setProof(order.id, uri);
    if (orders.length > 1) {
      // Double order: kembali ke daftar untuk upload bukti pesanan lainnya
      router.back();
    } else {
      router.replace("/selesaikan-pesanan");
    }
  };

  const productCard = (
    <View style={uri ? styles.productCardPreview : styles.productCard}>
      {!uri ? <Text style={styles.checkAgain}>Mohon Cek Kembali</Text> : null}
      <View style={styles.productHeader}>
        <Text style={styles.productTitle}>Rincian Produk</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countBadgeText}>{items.length} Produk</Text>
        </View>
      </View>

      {items.length === 0 ? (
        <Text style={styles.noItems}>Rincian produk belum tersedia.</Text>
      ) : (
        visibleItems.map((item) => (
          <View key={item.name} style={styles.itemRow}>
            <View style={styles.bullet} />
            <Text style={styles.itemName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.itemPrice}>{formatRp(item.price)}</Text>
          </View>
        ))
      )}

      {items.length > COLLAPSED_ITEM_COUNT ? (
        <Pressable onPress={() => setExpanded((value) => !value)} accessibilityRole="button">
          <Text style={styles.seeMore}>{expanded ? "Sembunyikan" : "Lihat Selengkapnya"}</Text>
        </Pressable>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.screen}>
      <Header onBack={() => router.back()} />

      {!uri ? (
        // Belum ada foto
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Foto bukti terlebih dahulu</Text>
          <Text style={styles.subtitle}>bahwa pesanan sudah diambil</Text>

          <View style={styles.emptyPhoto}>
            <MaterialCommunityIcons name="camera" size={44} color={colors.textPrimary} />
            <Text style={styles.emptyPhotoText}>
              Belum ada bukti foto{"\n"}bahwa pesanan sudah diambil
            </Text>
            <Pressable
              style={({ pressed }) => [styles.takePhotoButton, pressed && styles.pressed]}
              onPress={takePhoto}
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="camera-outline" size={15} color={colors.textPrimary} />
              <Text style={styles.takePhotoText}>Ambil Foto</Text>
            </Pressable>
          </View>

          {productCard}
        </ScrollView>
      ) : (
        // Pratinjau foto + Konfirmasi
        <View style={styles.previewWrap}>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.previewHeader}>
              <Text style={styles.previewTitle}>Pratinjau foto - #{order.id}</Text>
              <View style={styles.savedBadge}>
                <Text style={styles.savedBadgeText}>Foto Tersimpan</Text>
              </View>
            </View>

            <Image source={{ uri }} style={styles.previewImage} resizeMode="cover" />
            {takenAt ? <Text style={styles.takenAt}>{formatTime(takenAt)}</Text> : null}

            <View style={styles.previewActions}>
              <Pressable
                style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
                onPress={takePhoto}
                accessibilityRole="button"
              >
                <MaterialCommunityIcons name="camera-outline" size={14} color={colors.textPrimary} />
                <Text style={styles.secondaryText}>Ambil Ulang</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
                onPress={() => setZoomed(true)}
                accessibilityRole="button"
              >
                <MaterialCommunityIcons name="magnify-plus-outline" size={14} color={colors.textPrimary} />
                <Text style={styles.secondaryText}>Perbesar Pratinjau</Text>
              </Pressable>
            </View>

            {productCard}
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              style={({ pressed }) => [styles.confirmButton, pressed && styles.pressed]}
              onPress={confirm}
              accessibilityRole="button"
            >
              <Text style={styles.confirmText}>Konfirmasi</Text>
            </Pressable>
          </View>
        </View>
      )}

      <Modal visible={zoomed} transparent animationType="fade" onRequestClose={() => setZoomed(false)}>
        <Pressable style={styles.zoomOverlay} onPress={() => setZoomed(false)}>
          {uri ? <Image source={{ uri }} style={styles.zoomImage} resizeMode="contain" /> : null}
          <View style={styles.zoomClose}>
            <MaterialCommunityIcons name="close" size={22} color={colors.white} />
          </View>
        </Pressable>
      </Modal>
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
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  header: { minHeight: 82, paddingTop: 32, paddingBottom: 4, backgroundColor: colors.primary, flexDirection: "row", alignItems: "center", paddingHorizontal: 12 },
  backButton: { width: 32, alignItems: "flex-start", justifyContent: "center" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { fontFamily: fonts.medium, fontSize: 12, color: colors.textSecondary },
  content: { paddingHorizontal: 14, paddingTop: 16, paddingBottom: 20, gap: 12 },
  pressed: { opacity: 0.7 },

  // Belum ada foto
  title: { fontFamily: fonts.bold, fontSize: 15, color: colors.textPrimary },
  subtitle: { fontFamily: fonts.regular, fontSize: 11, color: colors.textSecondary, marginTop: -10 },
  emptyPhoto: { height: 360, borderRadius: 14, backgroundColor: colors.neutralBg, alignItems: "center", justifyContent: "center", gap: 10, paddingHorizontal: 20 },
  emptyPhotoText: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.textPrimary, textAlign: "center" },
  takePhotoButton: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.white, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10 },
  takePhotoText: { fontFamily: fonts.medium, fontSize: 11, color: colors.textPrimary },

  // Pratinjau
  previewWrap: { flex: 1 },
  previewHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  previewTitle: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.textPrimary },
  savedBadge: { backgroundColor: colors.primaryDark, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  savedBadgeText: { fontFamily: fonts.semiBold, fontSize: 8.5, color: colors.white },
  previewImage: { width: "100%", height: 300, borderRadius: 12, backgroundColor: colors.neutralBg },
  takenAt: { fontFamily: fonts.medium, fontSize: 11, color: colors.textPrimary, textAlign: "center" },
  previewActions: { flexDirection: "row", gap: 10 },
  secondaryButton: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.incomeTint, borderRadius: 8, paddingVertical: 11 },
  secondaryText: { fontFamily: fonts.medium, fontSize: 11, color: colors.textPrimary },

  // Rincian produk
  productCard: { backgroundColor: colors.incomeTint, borderRadius: 12, padding: 12, gap: 8 },
  productCardPreview: { backgroundColor: colors.incomeTint, borderRadius: 12, padding: 12, gap: 8 },
  checkAgain: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.danger, textAlign: "center" },
  productHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  productTitle: { fontFamily: fonts.medium, fontSize: 11.5, color: colors.textPrimary },
  countBadge: { backgroundColor: colors.successBg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  countBadgeText: { fontFamily: fonts.semiBold, fontSize: 9, color: colors.successText },
  noItems: { fontFamily: fonts.regular, fontSize: 10.5, color: colors.textMuted },
  itemRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  bullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primaryDark },
  itemName: { flex: 1, fontFamily: fonts.regular, fontSize: 10.5, color: colors.textPrimary },
  itemPrice: { fontFamily: fonts.regular, fontSize: 10, color: colors.textSecondary },
  seeMore: { fontFamily: fonts.medium, fontSize: 10.5, color: colors.textPrimary, textAlign: "center", marginTop: 2 },

  footer: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 18, borderTopWidth: 1, borderTopColor: colors.divider, backgroundColor: colors.white },
  confirmButton: { backgroundColor: ACTION_ORANGE, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  confirmText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },

  // Perbesar pratinjau
  zoomOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.92)", alignItems: "center", justifyContent: "center" },
  zoomImage: { width: "100%", height: "80%" },
  zoomClose: { position: "absolute", top: 48, right: 20, width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center" },
});
