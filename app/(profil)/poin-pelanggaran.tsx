import { Alert, Linking, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { colors } from "../../constants/colors";
import { ADMIN_PHONE } from "../../constants/support";
import { fonts } from "../../constants/typography";
import { VIOLATION_LIMIT, VIOLATION_RULES, type ViolationLevelId } from "../../constants/violations";
import { useViolations } from "../../hooks/useViolations";
import { formatDateWib } from "../../utils/dateId";

const ORANGE = "#ea580c";
const ORANGE_BG = "#ffedd5";

// Warna tiap tingkat status akun
const LEVEL_STYLE: Record<ViolationLevelId, { bg: string; fg: string; bar: string; icon: "shield-check" | "alert-outline" | "alert-octagon-outline" | "cancel" }> = {
  safe: { bg: colors.successBg, fg: colors.successText, bar: colors.primary, icon: "shield-check" },
  warning: { bg: colors.warningBg, fg: colors.warningText, bar: colors.warning, icon: "alert-outline" },
  limited: { bg: ORANGE_BG, fg: "#7c2d12", bar: ORANGE, icon: "alert-octagon-outline" },
  suspended: { bg: "#fee2e2", fg: "#7f1d1d", bar: colors.danger, icon: "cancel" },
};

export default function ViolationPointsScreen() {
  const router = useRouter();
  const { records, totalPoints, level } = useViolations();
  const style = LEVEL_STYLE[level.id];
  const progress = Math.min(totalPoints / VIOLATION_LIMIT, 1);

  const contactAdmin = () => {
    if (!ADMIN_PHONE) {
      Alert.alert("Nomor belum tersedia", "Nomor telepon admin belum ada untuk saat ini.");
      return;
    }
    Linking.openURL(`tel:${ADMIN_PHONE}`);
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
        <Text style={styles.headerTitle}>Poin Pelanggaran</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Ringkasan */}
        <View style={styles.summary}>
          <View style={styles.summaryTop}>
            <Text style={styles.summaryLabel}>Total Poin Pelanggaran</Text>
            <View style={[styles.levelBadge, { backgroundColor: style.bg }]}>
              <MaterialCommunityIcons name={style.icon} size={12} color={style.fg} />
              <Text style={[styles.levelText, { color: style.fg }]}>{level.label}</Text>
            </View>
          </View>

          <View style={styles.pointsRow}>
            <Text style={styles.points}>{totalPoints}</Text>
            <Text style={styles.limit}>/ {VIOLATION_LIMIT} poin</Text>
          </View>

          <View style={styles.track}>
            <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: style.bar }]} />
          </View>
          <Text style={styles.levelDesc}>{level.description}</Text>
        </View>

        {/* Riwayat */}
        <Text style={styles.sectionTitle}>Riwayat Pelanggaran</Text>
        {records.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <MaterialCommunityIcons name="check-decagram" size={28} color={colors.primaryDark} />
            </View>
            <Text style={styles.emptyTitle}>Belum ada pelanggaran</Text>
            <Text style={styles.emptyBody}>Kerja bagus! Terus ikuti SOP supaya akunmu tetap aman.</Text>
          </View>
        ) : (
          records.map((item) => (
            <View key={item.id} style={styles.recordCard}>
              <View style={styles.recordIcon}>
                <MaterialCommunityIcons name="alert-circle-outline" size={18} color={colors.danger} />
              </View>
              <View style={styles.recordCopy}>
                <Text style={styles.recordTitle}>{item.title}</Text>
                <Text style={styles.recordNote}>{item.note}</Text>
                <Text style={styles.recordMeta}>
                  {item.orderCode ? `${item.orderCode} • ` : ""}
                  {formatDateWib(item.date)}
                </Text>
              </View>
              <View style={styles.pointBadge}>
                <Text style={styles.pointBadgeText}>+{item.points}</Text>
                <Text style={styles.pointBadgeUnit}>poin</Text>
              </View>
            </View>
          ))
        )}

        {/* Jenis pelanggaran */}
        <Text style={styles.sectionTitle}>Jenis Pelanggaran & Poin</Text>
        <View style={styles.rulesCard}>
          {VIOLATION_RULES.map((rule, index) => (
            <View key={rule.id} style={[styles.ruleRow, index > 0 && styles.ruleDivider]}>
              <Text style={styles.ruleTitle}>{rule.title}</Text>
              <Text style={styles.rulePoints}>{rule.points} poin</Text>
            </View>
          ))}
        </View>

        <View style={styles.helpCard}>
          <MaterialCommunityIcons name="information-outline" size={18} color={colors.primaryDark} />
          <Text style={styles.helpText}>
            Poin mencapai {VIOLATION_LIMIT} akan membuat akun ditangguhkan. Merasa ada poin yang tidak sesuai?
            Hubungi admin untuk mengajukan keberatan.
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.adminButton, pressed && styles.pressed]}
          onPress={contactAdmin}
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="phone-outline" size={16} color={colors.white} />
          <Text style={styles.adminText}>Hubungi Admin</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  pressed: { opacity: 0.8 },
  header: { minHeight: 82, paddingTop: 32, paddingBottom: 4, backgroundColor: colors.primary, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12 },
  backButton: { width: 32, alignItems: "flex-start", justifyContent: "center" },
  headerTitle: { color: colors.white, fontFamily: fonts.medium, fontSize: 14 },
  headerSpacer: { width: 32 },
  content: { paddingHorizontal: 12, paddingTop: 14, paddingBottom: 24, gap: 10 },

  summary: { backgroundColor: colors.white, borderRadius: 14, padding: 14, gap: 8 },
  summaryTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  summaryLabel: { fontFamily: fonts.medium, fontSize: 11, color: colors.textSecondary },
  levelBadge: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3 },
  levelText: { fontFamily: fonts.semiBold, fontSize: 10 },
  pointsRow: { flexDirection: "row", alignItems: "flex-end", gap: 6 },
  points: { fontFamily: fonts.extraBold, fontSize: 34, color: colors.textPrimary, lineHeight: 40 },
  limit: { fontFamily: fonts.medium, fontSize: 12, color: colors.textMuted, paddingBottom: 6 },
  track: { height: 7, borderRadius: 4, backgroundColor: colors.neutralBg, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 4 },
  levelDesc: { fontFamily: fonts.regular, fontSize: 10.5, color: colors.textSecondary },

  sectionTitle: { fontFamily: fonts.medium, fontSize: 15, color: colors.textPrimary, marginTop: 6 },

  emptyCard: { backgroundColor: colors.white, borderRadius: 14, paddingVertical: 24, paddingHorizontal: 16, alignItems: "center", gap: 6 },
  emptyIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.successBg, alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.textPrimary, marginTop: 4 },
  emptyBody: { fontFamily: fonts.regular, fontSize: 11, color: colors.textSecondary, textAlign: "center" },

  recordCard: { backgroundColor: colors.white, borderRadius: 12, padding: 12, flexDirection: "row", alignItems: "center", gap: 10 },
  recordIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#fee2e2", alignItems: "center", justifyContent: "center" },
  recordCopy: { flex: 1, gap: 1 },
  recordTitle: { fontFamily: fonts.semiBold, fontSize: 11.5, color: colors.textPrimary },
  recordNote: { fontFamily: fonts.regular, fontSize: 10, color: colors.textSecondary },
  recordMeta: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.textMuted, marginTop: 2 },
  pointBadge: { alignItems: "center", backgroundColor: "#fee2e2", borderRadius: 10, paddingHorizontal: 9, paddingVertical: 4 },
  pointBadgeText: { fontFamily: fonts.bold, fontSize: 14, color: colors.danger },
  pointBadgeUnit: { fontFamily: fonts.medium, fontSize: 8.5, color: colors.danger },

  rulesCard: { backgroundColor: colors.white, borderRadius: 12, paddingHorizontal: 12 },
  ruleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingVertical: 11 },
  ruleDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.divider },
  ruleTitle: { flex: 1, fontFamily: fonts.regular, fontSize: 11, color: colors.textPrimary },
  rulePoints: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.danger },

  helpCard: { flexDirection: "row", alignItems: "flex-start", gap: 8, backgroundColor: colors.incomeTint, borderRadius: 12, padding: 12 },
  helpText: { flex: 1, fontFamily: fonts.regular, fontSize: 10.5, color: colors.textSecondary, lineHeight: 16 },

  adminButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 13 },
  adminText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
});
