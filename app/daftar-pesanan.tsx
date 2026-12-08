import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { Alert, Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/colors";
import { fonts } from "../constants/typography";
import { useActiveOrderStore } from "../store/activeOrderStore";

const LINE_COLOR = "#fbd5d5"; // garis pemisah antar pesanan

// Halaman setelah "Ambil Pesanan": satu baris per pesanan yang sedang dikerjakan
// (1 pesanan, atau lebih kalau double order), masing-masing dengan tombol Upload Bukti.
export default function OrderListScreen() {
  const router = useRouter();
  const orders = useActiveOrderStore((state) => state.orders);
  const proofs = useActiveOrderStore((state) => state.proofs);
  const setProof = useActiveOrderStore((state) => state.setProof);

  const uploadProof = async (orderId: string) => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Izin kamera diperlukan", "Aktifkan izin kamera untuk mengunggah bukti.");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
      if (!result.canceled) setProof(orderId, result.assets[0].uri);
    } catch {
      Alert.alert("Gagal membuka kamera", "Coba lagi sebentar.");
    }
  };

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
                    onPress={() => uploadProof(order.id)}
                    style={({ pressed }) => [styles.uploadButton, pressed && styles.pressed]}
                    accessibilityRole="button"
                    accessibilityLabel={`${proof ? "Ganti" : "Upload"} bukti pesanan ${order.id}`}
                  >
                    {proof ? (
                      <MaterialCommunityIcons name="check-circle" size={13} color={colors.primary} />
                    ) : null}
                    <Text style={styles.uploadText}>{proof ? "Ganti Bukti" : "Upload Bukti"}</Text>
                  </Pressable>
                </View>

                <View style={styles.line} />
              </View>
            );
          })
        )}
      </ScrollView>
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
  buyerLabel: { fontFamily: fonts.regular, fontSize: 8, letterSpacing: 0.4, color: colors.textMuted },
  buyerName: { fontFamily: fonts.regular, fontSize: 15, color: colors.textPrimary },
  thumb: { width: 36, height: 36, borderRadius: 6, backgroundColor: colors.neutralBg },
  uploadButton: {
    backgroundColor: colors.incomeTint,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pressed: { opacity: 0.7 },
  uploadText: { fontFamily: fonts.medium, fontSize: 10, color: colors.textPrimary },
  line: { height: 1, backgroundColor: LINE_COLOR, marginTop: 2 },
});
