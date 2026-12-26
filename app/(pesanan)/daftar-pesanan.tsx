import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import { useActiveOrderStore } from "../../store/activeOrderStore";

const LINE_COLOR = "#fbd5d5"; // garis pemisah antar pesanan

// Halaman setelah "Ambil Pesanan": satu baris per pesanan yang sedang dikerjakan
// (1 pesanan, atau lebih kalau double order), masing-masing dengan tombol Upload Bukti.
export default function OrderListScreen() {
  const router = useRouter();
  const orders = useActiveOrderStore((state) => state.orders);
  const proofs = useActiveOrderStore((state) => state.proofs);

  // Upload Bukti membuka halaman ambil foto. Foto baru tersimpan setelah dikonfirmasi di sana.
  const openProof = (orderId: string) => router.push(`/bukti-pesanan/${orderId}`);

  // Double order: setelah semua bukti terkonfirmasi, driver lanjut ke Selesaikan Pesanan
  const allConfirmed = orders.length > 1 && orders.every((order) => proofs[order.id]);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          style={styles.backButton}
        >
          <MaterialCommunityIcons name="chevron-left" size={27} color={colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Daftar Pesanan</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {orders.length === 0 ? (
          <Text style={styles.emptyText}>Belum ada pesanan.</Text>
        ) : (
          orders.map((order) => {
            const proof = proofs[order.id];
            return (
              <View key={order.id} style={styles.item}>
                <View style={styles.codeBadge}>
                  <Text style={styles.codeText}>#{order.id}</Text>
                </View>

                <View style={styles.row}>
                  <View style={styles.buyerCol}>
                    <Text style={styles.buyerLabel}>NAMA PEMBELI</Text>
                    <Text style={styles.buyerName} numberOfLines={1}>
                      {order.detail?.buyerName ?? "-"}
                    </Text>
                  </View>

                  {proof ? <Image source={{ uri: proof }} style={styles.thumb} /> : null}

                  <Pressable
                    onPress={() => openProof(order.id)}
                    style={({ pressed }) => [styles.uploadButton, pressed && styles.pressed]}
                    accessibilityRole="button"
                    accessibilityLabel={`${proof ? "Ganti" : "Upload"} bukti pesanan ${order.id}`}
                  >
                    {proof ? (
                      <MaterialCommunityIcons name="check-circle" size={13} color={colors.primary} />
                    ) : null}
                    <Text style={styles.uploadText}>{proof ? "Ganti Bukti" : "Upload Bukti"}</Text>
                    <MaterialCommunityIcons name="camera-outline" size={24} color={colors.primaryDark} />
                  </Pressable>
                </View>

                <View style={styles.line} />
              </View>
            );
          })
        )}
      </ScrollView>

      {allConfirmed ? (
        <View style={styles.footer}>
          <Pressable
            onPress={() => router.push("/selesaikan-pesanan")}
            style={({ pressed }) => [styles.nextButton, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.nextText}>Selesaikan Pesanan</Text>
          </Pressable>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  header: {
    minHeight: 82,
    paddingTop: 32,
    paddingBottom: 4,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    gap: 4,
  },
  backButton: { width: 28, alignItems: "flex-start", justifyContent: "center" },
  headerTitle: { color: colors.white, fontFamily: fonts.medium, fontSize: 14 },
  content: { paddingHorizontal: 14, paddingTop: 16, paddingBottom: 24, gap: 16 },
  emptyText: { fontFamily: fonts.medium, fontSize: 12, color: colors.textSecondary, textAlign: "center", marginTop: 24 },
  item: { gap: 6 },
  codeBadge: { alignSelf: "flex-start", backgroundColor: colors.primaryDark, borderRadius: 4, paddingHorizontal: 7, paddingVertical: 1 },
  codeText: { fontFamily: fonts.bold, fontSize: 14, color: colors.white },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  buyerCol: { flex: 1, minWidth: 0 },
  buyerLabel: { fontFamily: fonts.regular, fontSize: 10, letterSpacing: 0.4, color: colors.textMuted },
  buyerName: { fontFamily: fonts.medium, fontSize: 15, color: colors.textPrimary },
  thumb: { width: 36, height: 36, borderRadius: 6, backgroundColor: colors.neutralBg },
  uploadButton: {
    backgroundColor: colors.incomeTint,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pressed: { opacity: 0.7 },
  uploadText: { fontFamily: fonts.medium, fontSize: 10, color: colors.textPrimary },
  footer: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 18, borderTopWidth: 1, borderTopColor: colors.divider, backgroundColor: colors.white },
  nextButton: { backgroundColor: "#f58f29", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  nextText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
  line: { height: 1, backgroundColor: LINE_COLOR, marginTop: 2 },
});