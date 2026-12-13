import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { RegisterTopBar, StepProgress } from "../../components/auth/RegisterStepHeader";
import { colors } from "../../constants/colors";
import {
  MOCK_ADMIN_NOTE,
  MOCK_ESTIMATE,
  MOCK_REVIEW_ITEMS,
  type ReviewStatus,
} from "../../constants/registrationStatus";
import { fonts } from "../../constants/typography";
import { useRegisterStore } from "../../store/registerStore";

const CURRENT_STEP = 5;
const AMBER = "#d97706";
const AMBER_BG = "#fef3c7";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

// "2026-12-12T01:30:00Z" -> "12 Des 2026, 08:30 WIB"
function formatWib(iso: string | null): string {
  if (!iso) return "-";
  const wib = new Date(new Date(iso).getTime() + 7 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${wib.getUTCDate()} ${MONTHS[wib.getUTCMonth()]} ${wib.getUTCFullYear()}, ${pad(wib.getUTCHours())}:${pad(wib.getUTCMinutes())} WIB`;
}

const STATUS_STYLE: Record<ReviewStatus, { label: string; badgeBg: string; badgeText: string }> = {
  done: { label: "Selesai", badgeBg: colors.successBg, badgeText: colors.successText },
  queue: { label: "Sedang Antrean", badgeBg: AMBER_BG, badgeText: "#92400e" },
  waiting: { label: "Menunggu", badgeBg: "#e6e9fb", badgeText: colors.textSecondary },
};

const ITEM_ICON: Record<string, "account-check-outline" | "card-account-details-outline" | "card-account-details-star-outline" | "motorbike"> = {
  personal: "account-check-outline",
  identity: "card-account-details-outline",
  license: "card-account-details-star-outline",
  vehicle: "motorbike",
};

export default function RegisterStatusScreen() {
  const fullName = useRegisterStore((state) => state.personal.fullName);
  const submittedAt = useRegisterStore((state) => state.submittedAt);
  const router = useRouter();

  const [refreshing, setRefreshing] = useState(false);

  // Ikon "sedang diproses" berputar terus
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [spin]);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

  const items = MOCK_REVIEW_ITEMS;
  const verified = items.filter((item) => item.status === "done").length;

  const refresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    // TODO: ambil status terbaru dari backend
    setTimeout(() => {
      setRefreshing(false);
      const result = useRegisterStore.getState().reviewStatus;
      if (result === "approved") {
        router.replace("/register-disetujui");
        return;
      }
      if (result === "rejected") {
        router.replace("/register-ditolak");
        return;
      }
      Alert.alert("Status belum berubah", "Pendaftaranmu masih ditinjau admin. Coba cek lagi nanti.");
    }, 1200);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <RegisterTopBar title="Status Pengajuan" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <StepProgress step={CURRENT_STEP} />

        {/* Status utama */}
        <View style={styles.hero}>
          <View style={styles.processBadge}>
            <View style={styles.processDot} />
            <Text style={styles.processText}>Sedang Diproses</Text>
          </View>

          <View style={styles.heroRow}>
            <View style={styles.spinnerCircle}>
              <Animated.View style={{ transform: [{ rotate }] }}>
                <MaterialCommunityIcons name="loading" size={26} color={colors.primaryDark} />
              </Animated.View>
            </View>
            <Text style={styles.heroTitle}>Pendaftaran Sedang{"\n"}Ditinjau Admin</Text>
          </View>

          <Text style={styles.heroBody}>
            Admin memeriksa kelengkapan data pribadi, KTP, SIM C, dan kelayakan kendaraan Anda. Proses
            verifikasi membutuhkan waktu maksimal <Text style={styles.bold}>1×24 jam</Text> (biasanya lebih
            cepat dalam 2-4 jam kerja).
          </Text>

          <View style={styles.estimate}>
            <MaterialCommunityIcons name="clock-outline" size={16} color={colors.primaryDark} />
            <View style={styles.flex}>
              <Text style={styles.estimateLabel}>Estimasi Pembaruan:</Text>
              <Text style={styles.estimateValue}>{MOCK_ESTIMATE}</Text>
            </View>
          </View>
        </View>

        {/* Rincian pengajuan */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>RINCIAN PENGAJUAN</Text>
          <View style={styles.detailRow}>
            <View style={styles.detailCol}>
              <Text style={styles.detailLabel}>Nama Calon Driver</Text>
              <Text style={styles.detailValue}>{fullName || "-"}</Text>
            </View>
            <View style={styles.detailDivider} />
            <View style={styles.detailCol}>
              <Text style={styles.detailLabel}>Waktu Pengajuan</Text>
              <Text style={styles.detailValue}>{formatWib(submittedAt)}</Text>
            </View>
          </View>
        </View>

        {/* Progres peninjauan */}
        <View style={styles.reviewHead}>
          <Text style={styles.reviewTitle}>Sedang Meninjau</Text>
          <Text style={styles.reviewCount}>
            {verified} / {items.length} Terverifikasi
          </Text>
        </View>

        {items.map((item) => {
          const style = STATUS_STYLE[item.status];
          const done = item.status === "done";
          const queue = item.status === "queue";
          return (
            <View key={item.id} style={styles.reviewRow}>
              <View style={[styles.reviewIcon, done && styles.reviewIconDone, queue && styles.reviewIconQueue]}>
                <MaterialCommunityIcons
                  name={done ? "check" : queue ? "timer-sand" : ITEM_ICON[item.id] ?? "file-document-outline"}
                  size={16}
                  color={done ? colors.primaryDark : queue ? AMBER : colors.textMuted}
                />
              </View>
              <View style={styles.flex}>
                <Text style={styles.reviewName}>{item.title}</Text>
                <Text style={styles.reviewDesc}>{item.description}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: style.badgeBg }]}>
                <Text style={[styles.statusBadgeText, { color: style.badgeText }]}>{style.label}</Text>
              </View>
            </View>
          );
        })}

        {/* Catatan admin */}
        <View style={styles.noteRow}>
          <MaterialCommunityIcons name="information-outline" size={16} color={colors.primaryDark} />
          <Text style={styles.noteText}>{MOCK_ADMIN_NOTE || "-"}</Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.refreshButton, pressed && styles.pressed]}
          onPress={refresh}
          disabled={refreshing}
          accessibilityRole="button"
        >
          {refreshing ? (
            <ActivityIndicator size="small" color={colors.primaryDark} />
          ) : (
            <MaterialCommunityIcons name="refresh" size={16} color={colors.primaryDark} />
          )}
          <Text style={styles.refreshText}>{refreshing ? "Memeriksa..." : "Cek Ulang Status Berkala"}</Text>
        </Pressable>

        {/* TODO(DEV): hapus setelah status disetujui datang dari backend */}
        <Pressable
          style={styles.devButton}
          onPress={() => {
            useRegisterStore.getState().approve();
            router.replace("/register-disetujui");
          }}
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="flask-outline" size={14} color={colors.white} />
          <Text style={styles.devText}>DEV: Simulasi Disetujui Admin</Text>
        </Pressable>
        <Pressable
          style={styles.devButton}
          onPress={() => {
            useRegisterStore.getState().reject();
            router.replace("/register-ditolak");
          }}
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="flask-outline" size={14} color={colors.white} />
          <Text style={styles.devText}>DEV: Simulasi Ditolak Admin</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  pressed: { opacity: 0.8 },
  bold: { fontFamily: fonts.bold, color: colors.textPrimary },
  content: { paddingHorizontal: 14, paddingBottom: 24, gap: 12 },

  hero: { backgroundColor: "#eef6f0", borderRadius: 14, padding: 14, gap: 10 },
  processBadge: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: AMBER_BG, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  processDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: AMBER },
  processText: { fontFamily: fonts.semiBold, fontSize: 8.5, color: "#92400e" },
  heroRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  spinnerCircle: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.white, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: "#c8e6d0" },
  heroTitle: { flex: 1, fontFamily: fonts.bold, fontSize: 15, color: colors.textPrimary, lineHeight: 21 },
  heroBody: { fontFamily: fonts.regular, fontSize: 10, color: colors.textSecondary, lineHeight: 15 },
  estimate: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.white, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
  estimateLabel: { fontFamily: fonts.regular, fontSize: 8.5, color: colors.textMuted },
  estimateValue: { fontFamily: fonts.bold, fontSize: 10.5, color: colors.textPrimary },

  card: { backgroundColor: colors.white, borderRadius: 12, padding: 12, gap: 8 },
  cardHeading: { fontFamily: fonts.semiBold, fontSize: 8.5, color: colors.textMuted, textAlign: "center", letterSpacing: 0.6 },
  detailRow: { flexDirection: "row", alignItems: "center" },
  detailCol: { flex: 1, alignItems: "center", gap: 2 },
  detailDivider: { width: 1, alignSelf: "stretch", backgroundColor: colors.divider },
  detailLabel: { fontFamily: fonts.regular, fontSize: 9, color: colors.textMuted },
  detailValue: { fontFamily: fonts.bold, fontSize: 11, color: colors.textPrimary, textAlign: "center" },

  reviewHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  reviewTitle: { fontFamily: fonts.bold, fontSize: 13, color: colors.textPrimary },
  reviewCount: { fontFamily: fonts.semiBold, fontSize: 9.5, color: colors.primaryDark },
  reviewRow: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.white, borderRadius: 12, padding: 12 },
  reviewIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.neutralBg, alignItems: "center", justifyContent: "center" },
  reviewIconDone: { backgroundColor: colors.successBg },
  reviewIconQueue: { backgroundColor: AMBER_BG },
  reviewName: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.textPrimary },
  reviewDesc: { fontFamily: fonts.regular, fontSize: 9, color: colors.textSecondary, marginTop: 1 },
  statusBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  statusBadgeText: { fontFamily: fonts.semiBold, fontSize: 8.5 },

  noteRow: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#e6e9fb", borderRadius: 12, padding: 12 },
  noteText: { flex: 1, fontFamily: fonts.regular, fontSize: 10, color: colors.textSecondary },

  refreshButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: colors.white, borderRadius: 12, paddingVertical: 13 },
  devButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.textPrimary, borderRadius: 20, paddingVertical: 10, opacity: 0.85 },
  devText: { fontFamily: fonts.medium, fontSize: 10.5, color: colors.white },
  refreshText: { fontFamily: fonts.semiBold, fontSize: 11.5, color: colors.primaryDark },
});
