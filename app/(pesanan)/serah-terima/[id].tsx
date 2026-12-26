import { useRef, useState } from "react";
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
import AnimatedCheck from "../../../components/common/AnimatedCheck";
import PopInView from "../../../components/common/PopInView";
import { colors } from "../../../constants/colors";
import { DAILY_ORDER_TARGET } from "../../../constants/dailyTarget";
import { fonts } from "../../../constants/typography";
import { formatRp } from "../../../constants/wallet";
import { useActiveOrderStore } from "../../../store/activeOrderStore";
import { useIncomeStore, useTodayIncome } from "../../../store/incomeStore";
import type { IncomingOrder } from "../../../types/order";
import { useWalletStore } from "../../../store/walletStore";

const NOTE_LABEL_COLOR = "#b45309";

// Jeda (ms) agar kartu pesanan di halaman Pesanan sempat hilang sebelum pindah ke menu
const LEAVE_DELAY_MS = 550;

// Daftar SOP yang harus dicentang driver sebelum menyelesaikan pesanan
const SOP_ITEMS = [
  "Barang dan jumlah sesuai dengan pesanan",
  "Kondisi barang sudah diperiksa",
];

type Stage = "confirm" | "done" | null;

export default function HandoverProofScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const storeOrders = useActiveOrderStore((state) => state.orders);
  const storeCompletedIds = useActiveOrderStore((state) => state.completedIds);
  // Saat keluar, kartu pesanan di halaman Pesanan dikosongkan lebih dulu. Layar ini memakai salinan
  // data pesanan supaya tidak sempat menampilkan "Pesanan tidak ditemukan" selama menunggu.
  const frozen = useRef<{ orders: IncomingOrder[]; completedIds: Record<string, boolean> } | null>(null);
  const orders = frozen.current?.orders ?? storeOrders;
  const completedIds = frozen.current?.completedIds ?? storeCompletedIds;
  const [leaving, setLeaving] = useState(false);
  const setHandoverProof = useActiveOrderStore((state) => state.setHandoverProof);
  const completeOrder = useActiveOrderStore((state) => state.completeOrder);
  const clear = useActiveOrderStore((state) => state.clear);
  const today = useTodayIncome();

  const order = orders.find((item) => item.id === id);

  const [uri, setUri] = useState<string | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [stage, setStage] = useState<Stage>(null);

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

  const d = order.detail;
  const code = d?.code ?? `#${order.id}`;
  const note = d?.buyerNote?.trim();
  const allChecked = SOP_ITEMS.every((item) => checked[item]);
  const canSubmit = !!uri && allChecked;

  // Pesanan lain (double order) yang belum diantar setelah yang ini
  const nextOrder = orders.find((item) => item.id !== order.id && !completedIds[item.id]);

  // Double/triple order: rincian komisi baru tampil di pesanan terakhir, langsung dijumlahkan semua
  const isLast = !nextOrder;
  const totalFare = orders.reduce((sum, item) => sum + item.fare, 0);
  const totalBonus = orders.reduce((sum, item) => sum + (item.bonus ?? 0), 0);
  const totalKm = orders.reduce((sum, item) => sum + (item.distanceKm ?? 0), 0);
  const commission = totalFare + totalBonus;
  const orderCodes = orders.length > 1 && isLast
    ? orders.map((item) => `#${item.id}`).join(" · ")
    : `#${order.id}`;

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Izin kamera diperlukan", "Aktifkan izin kamera untuk mengunggah bukti.");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
      if (!result.canceled) setUri(result.assets[0].uri);
    } catch {
      Alert.alert("Gagal membuka kamera", "Coba lagi sebentar.");
    }
  };

  const submit = () => {
    if (!canSubmit) {
      Alert.alert(
        "Belum lengkap",
        !uri
          ? "Ambil foto bukti serah terima terlebih dahulu."
          : "Centang semua prosedur SOP terlebih dahulu.",
      );
      return;
    }
    setStage("confirm");
  };

  const confirmYes = () => {
    if (uri) setHandoverProof(order.id, uri);
    // TODO: kirim bukti + tandai selesai ke backend, komisi dihitung dan dikirim backend
    // Komisi dicatat sekali per pesanan (ongkir + bonus): masuk dompet, pendapatan hari ini, dan biaya ongkir
    if (!useActiveOrderStore.getState().completedIds[order.id]) {
      const shipping = order.fare;
      const incentive = order.bonus ?? 0;
      useWalletStore.getState().recordCommission({
        id: `COM-${order.id}-${Date.now()}`, // id mock pesanan tidak unik antar sesi
        amount: shipping + incentive,
        orderCode: `#${order.id}`,
      });
      useIncomeStore.getState().recordDelivery({
        shipping,
        incentive,
        orderCode: `#${order.id}`,
        customerName: d?.buyerName ?? "-",
      });
    }
    completeOrder(order.id);
    setStage("done");
  };

  // Kembali ke menu utama. Urutannya: tutup popup, kosongkan data pesanan (kartu di halaman
  // Pesanan hilang), beri jeda sebentar, baru pindah ke menu. Jadi saat tiba di sana tidak ada
  // kartu lama yang sempat terlihat.
  const leaveTo = (href: "/" | "/pendapatan") => {
    if (leaving) return;
    setLeaving(true);
    frozen.current = { orders, completedIds };
    setStage(null);
    clear();
    setTimeout(() => {
      router.dismissAll();
      router.navigate(href);
    }, LEAVE_DELAY_MS);
  };

  // Kembali ke layar Selesaikan Pesanan (tahap mengantar) untuk pesanan berikutnya
  const goNext = () => {
    setStage(null);
    router.back();
  };

  return (
    <SafeAreaView style={styles.screen}>
      <Header onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Tujuan: rumah customer */}
        <View style={styles.infoCard}>
          <View style={styles.infoTop}>
            <Text style={styles.infoLabel}>Rumah Customer</Text>
            <View style={styles.orderBadge}>
              <Text style={styles.orderBadgeText}>ORDER {code}</Text>
            </View>
          </View>
          <Text style={styles.buyerName}>{d?.buyerName ?? "-"}</Text>
          <View style={styles.addressRow}>
            <MaterialCommunityIcons name="map-marker" size={12} color={colors.textMuted} />
            <Text style={styles.addressText}>{order.dropoff.name}</Text>
          </View>
          {note ? (
            <View style={styles.noteBox}>
              <Text style={styles.noteLabel}>Catatan Pembeli</Text>
              <Text style={styles.noteText}>"{note}"</Text>
            </View>
          ) : null}
        </View>

        {/* Foto bukti serah terima */}
        <View style={styles.photoBox}>
          {uri ? (
            <>
              <Image source={{ uri }} style={styles.photo} resizeMode="cover" />
              <Pressable
                style={({ pressed }) => [styles.retakeChip, pressed && styles.pressed]}
                onPress={takePhoto}
                accessibilityRole="button"
              >
                <MaterialCommunityIcons name="camera-outline" size={14} color={colors.textPrimary} />
                <Text style={styles.retakeText}>Ambil Ulang</Text>
              </Pressable>
            </>
          ) : (
            <View style={styles.photoEmpty}>
              <MaterialCommunityIcons name="camera" size={44} color={colors.textPrimary} />
              <Text style={styles.photoEmptyTitle}>Belum ada bukti foto</Text>
              <Text style={styles.photoEmptySub}>Ambil foto barang di lokasi serah terima.</Text>
              <Pressable
                style={({ pressed }) => [styles.takePhotoButton, pressed && styles.pressed]}
                onPress={takePhoto}
                accessibilityRole="button"
              >
                <MaterialCommunityIcons name="camera-outline" size={14} color={colors.textPrimary} />
                <Text style={styles.takePhotoText}>Ambil Foto</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* SOP */}
        <View style={styles.sop}>
          <Text style={styles.sopTitle}>Cek Kelengkapan SOP</Text>
          <Text style={styles.sopSub}>Pastikan semua prosedur berikut sudah dilakukan.</Text>
          {SOP_ITEMS.map((item) => {
            const on = !!checked[item];
            return (
              <Pressable
                key={item}
                style={styles.sopRow}
                onPress={() => setChecked((prev) => ({ ...prev, [item]: !prev[item] }))}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
              >
                <MaterialCommunityIcons
                  name={on ? "checkbox-marked" : "checkbox-blank-outline"}
                  size={20}
                  color={on ? colors.primaryDark : colors.textMuted}
                />
                <Text style={styles.sopText}>{item}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.submitButton,
            !canSubmit && styles.submitDisabled,
            pressed && styles.pressed,
          ]}
          onPress={submit}
          accessibilityRole="button"
        >
          <Text style={styles.submitText}>Konfirmasi & Selesaikan Pesanan</Text>
        </Pressable>
      </View>

      {/* Satu Modal untuk dua tahap supaya pergantiannya mulus di Android */}
      <Modal visible={stage !== null} transparent animationType="fade" onRequestClose={() => {
        if (stage === "confirm") setStage(null);
      }}>
        <View style={styles.overlay}>
          {stage === "confirm" ? (
            <View style={styles.confirmCard}>
              <Text style={styles.confirmTitle}>Apakah Anda Yakin?</Text>
              <Text style={styles.confirmBody}>
                Setelah klik selesaikan pesanan, tidak dapat kembali.
              </Text>
              <View style={styles.confirmButtons}>
                <Pressable
                  style={({ pressed }) => [styles.confirmNo, pressed && styles.pressed]}
                  onPress={() => setStage(null)}
                  accessibilityRole="button"
                >
                  <Text style={styles.confirmNoText}>Tidak</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.confirmYes, pressed && styles.pressed]}
                  onPress={confirmYes}
                  accessibilityRole="button"
                >
                  <Text style={styles.confirmYesText}>Ya</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          {stage === "done" ? (
            <PopInView style={styles.doneCard}>
              <AnimatedCheck />

              <View style={styles.orderPill}>
                <MaterialCommunityIcons name="moped" size={11} color={colors.primaryDark} />
                <Text style={styles.orderPillText}>PESANAN {orderCodes}</Text>
              </View>

              <Text style={styles.doneTitle}>Pengantaran Selesai!</Text>
              <Text style={styles.doneSub}>Terima kasih telah menjaga pesanan sampai tepat waktu</Text>

              {isLast ? (
                <>
                  <View style={styles.targetRow}>
                    <View style={styles.targetLeft}>
                      <MaterialCommunityIcons name="check" size={14} color={colors.primaryDark} />
                      <Text style={styles.targetLabel}>Target Order</Text>
                    </View>
                    <Text style={styles.targetValue}>
                      {today.deliveries} / {DAILY_ORDER_TARGET} Selesai
                    </Text>
                  </View>

                  <View style={styles.commissionCard}>
                    <View style={styles.commissionTop}>
                      <View>
                        <Text style={styles.commissionLabel}>Total Komisi Diterima</Text>
                        <Text style={styles.commissionValue}>{formatRp(commission)}</Text>
                      </View>
                      <View style={styles.walletBadge}>
                        <MaterialCommunityIcons name="wallet-outline" size={11} color={colors.primaryDark} />
                        <Text style={styles.walletBadgeText}>Masuk ke Dompet</Text>
                      </View>
                    </View>
                    <View style={styles.commissionDivider} />
                    <CommissionRow
                      label={`Ongkir${totalKm > 0 ? ` (${totalKm.toFixed(1)} km)` : ""}`}
                      amount={totalFare}
                    />
                    <CommissionRow label="Bonus Insentif" amount={totalBonus} />
                  </View>
                </>
              ) : null}

              {nextOrder ? (
                <Pressable
                  style={({ pressed }) => [styles.primaryAction, pressed && styles.pressed]}
                  onPress={goNext}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryActionText}>Antar Pesanan Berikutnya</Text>
                </Pressable>
              ) : (
                <>
                  <Pressable
                    style={({ pressed }) => [styles.primaryAction, pressed && styles.pressed]}
                    onPress={() => leaveTo("/")}
                    accessibilityRole="button"
                  >
                    <Text style={styles.primaryActionText}>Kembali Cari Orderan Baru</Text>
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [styles.secondaryAction, pressed && styles.pressed]}
                    onPress={() => leaveTo("/pendapatan")}
                    accessibilityRole="button"
                  >
                    <Text style={styles.secondaryActionText}>Lihat Pendapatan</Text>
                  </Pressable>
                </>
              )}
            </PopInView>
          ) : null}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function CommissionRow({ label, amount }: { label: string; amount: number }) {
  return (
    <View style={styles.commissionRow}>
      <View style={styles.commissionBullet} />
      <Text style={styles.commissionRowLabel}>{label}</Text>
      <Text style={styles.commissionRowAmount}>{formatRp(amount)}</Text>
    </View>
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
      <Text style={styles.headerTitle}>Bukti Serah Terima</Text>
      <View style={styles.backButton} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  pressed: { opacity: 0.7 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { fontFamily: fonts.medium, fontSize: 12, color: colors.textSecondary },

  header: { minHeight: 82, paddingTop: 32, paddingBottom: 4, backgroundColor: colors.primary, flexDirection: "row", alignItems: "center", paddingHorizontal: 12 },
  backButton: { width: 32, alignItems: "flex-start", justifyContent: "center" },
  headerTitle: { flex: 1, textAlign: "center", fontFamily: fonts.semiBold, fontSize: 12, color: colors.white },

  content: { paddingHorizontal: 14, paddingTop: 14, paddingBottom: 24, gap: 12 },

  infoCard: { borderWidth: 1, borderColor: colors.segmentBorder, borderRadius: 12, padding: 12, gap: 6 },
  infoTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  infoLabel: { fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.primaryDark },
  orderBadge: { backgroundColor: colors.successBg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  orderBadgeText: { fontFamily: fonts.semiBold, fontSize: 8.5, color: colors.successText },
  buyerName: { fontFamily: fonts.bold, fontSize: 16, color: colors.textPrimary },
  addressRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  addressText: { flex: 1, fontFamily: fonts.regular, fontSize: 10.5, color: colors.textSecondary },
  noteBox: { gap: 1, marginTop: 2 },
  noteLabel: { fontFamily: fonts.semiBold, fontSize: 10.5, color: NOTE_LABEL_COLOR },
  noteText: { fontFamily: fonts.regular, fontSize: 11.5, fontStyle: "italic", color: colors.textPrimary },

  photoBox: { height: 300, borderRadius: 14, backgroundColor: colors.neutralBg, overflow: "hidden" },
  photo: { width: "100%", height: "100%" },
  retakeChip: { position: "absolute", bottom: 12, alignSelf: "center", flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.white, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 9 },
  retakeText: { fontFamily: fonts.medium, fontSize: 11, color: colors.textPrimary },
  photoEmpty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 4, paddingHorizontal: 20 },
  photoEmptyTitle: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.textPrimary, marginTop: 8 },
  photoEmptySub: { fontFamily: fonts.medium, fontSize: 10.5, color: colors.textPrimary, textAlign: "center" },
  takePhotoButton: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#c9cdd2", borderRadius: 8, paddingHorizontal: 16, paddingVertical: 10, marginTop: 12 },
  takePhotoText: { fontFamily: fonts.medium, fontSize: 11, color: colors.textPrimary },

  sop: { gap: 8, paddingTop: 4 },
  sopTitle: { fontFamily: fonts.bold, fontSize: 14, color: colors.textPrimary },
  sopSub: { fontFamily: fonts.regular, fontSize: 10.5, color: colors.textSecondary, marginBottom: 2 },
  sopRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  sopText: { flex: 1, fontFamily: fonts.regular, fontSize: 11.5, color: colors.textPrimary },

  footer: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 18, borderTopWidth: 1, borderTopColor: colors.divider, backgroundColor: colors.white },
  submitButton: { backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  submitDisabled: { opacity: 0.5 },
  submitText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },

  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },

  // Pop-up "Apakah Anda Yakin?"
  confirmCard: { width: "100%", backgroundColor: colors.white, borderRadius: 16, paddingHorizontal: 18, paddingVertical: 20, alignItems: "center", gap: 8 },
  confirmTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.textPrimary },
  confirmBody: { fontFamily: fonts.regular, fontSize: 11, color: colors.textSecondary, textAlign: "center" },
  confirmButtons: { flexDirection: "row", gap: 10, marginTop: 10, alignSelf: "stretch" },
  confirmNo: { flex: 1, borderWidth: 1, borderColor: colors.primaryDark, borderRadius: 10, paddingVertical: 10, alignItems: "center" },
  confirmNoText: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.primaryDark },
  confirmYes: { flex: 1, backgroundColor: colors.primaryDark, borderRadius: 10, paddingVertical: 10, alignItems: "center" },
  confirmYesText: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.white },

  // Pop-up "Pengantaran Selesai!"
  doneCard: { width: "100%", backgroundColor: "#eef0f2", borderRadius: 20, paddingHorizontal: 14, paddingTop: 20, paddingBottom: 14, alignItems: "center", gap: 8, overflow: "hidden" },
  orderPill: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: colors.successBg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  orderPillText: { fontFamily: fonts.semiBold, fontSize: 8.5, color: colors.primaryDark },
  doneTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.textPrimary },
  doneSub: { fontFamily: fonts.regular, fontSize: 10.5, color: colors.textSecondary, textAlign: "center", paddingHorizontal: 10 },
  targetRow: { alignSelf: "stretch", flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 4 },
  targetLeft: { flexDirection: "row", alignItems: "center", gap: 4 },
  targetLabel: { fontFamily: fonts.medium, fontSize: 10.5, color: colors.textPrimary },
  targetValue: { fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.textPrimary },
  commissionCard: { alignSelf: "stretch", backgroundColor: colors.white, borderRadius: 12, padding: 12, gap: 6 },
  commissionTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  commissionLabel: { fontFamily: fonts.semiBold, fontSize: 10, color: colors.textPrimary },
  commissionValue: { fontFamily: fonts.extraBold, fontSize: 22, color: colors.primaryDark },
  walletBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: colors.successBg, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3 },
  walletBadgeText: { fontFamily: fonts.semiBold, fontSize: 8.5, color: colors.primaryDark },
  commissionDivider: { height: 1, backgroundColor: colors.divider },
  commissionRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  commissionBullet: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.textSecondary },
  commissionRowLabel: { flex: 1, fontFamily: fonts.regular, fontSize: 10.5, color: colors.textPrimary },
  commissionRowAmount: { fontFamily: fonts.medium, fontSize: 10.5, color: colors.textPrimary },
  primaryAction: { alignSelf: "stretch", backgroundColor: colors.primaryDark, borderRadius: 10, paddingVertical: 12, alignItems: "center" },
  primaryActionText: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.white },
  secondaryAction: { alignSelf: "stretch", backgroundColor: colors.incomeTint, borderRadius: 10, paddingVertical: 12, alignItems: "center" },
  secondaryActionText: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.textPrimary },
});
