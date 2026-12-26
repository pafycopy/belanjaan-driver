import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import type { DriverProfile } from "../../constants/profile";

type Props = {
  profile: DriverProfile;
  onEditSim?: () => void;
  onEditYear?: () => void;
};

export default function VehicleInfoCard({ profile, onEditSim, onEditYear }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.titleRow}>
          <View style={styles.iconBadge}>
            <MaterialCommunityIcons name="moped-outline" size={16} color={colors.primaryDark} />
          </View>
          <View>
            <Text style={styles.title}>Data Kendaraan</Text>
            <Text style={styles.vehicleName} numberOfLines={1}>
              {profile.vehicle.name}
            </Text>
          </View>
        </View>

        <View style={styles.platePill}>
          <Text style={styles.plateText}>{profile.vehicle.plate}</Text>
        </View>
      </View>

      <View style={styles.statusRow}>
        <Pressable
          style={({ pressed }) => [styles.statusBox, pressed && onEditSim && styles.statusBoxPressed]}
          onPress={onEditSim}
          disabled={!onEditSim}
          accessibilityRole={onEditSim ? "button" : undefined}
          accessibilityLabel="Perbarui data SIM"
        >
          <View style={styles.statusLabelRow}>
            <MaterialCommunityIcons name="card-account-details-outline" size={14} color={colors.textMuted} />
            <Text style={styles.statusLabel} numberOfLines={1}>
              {profile.simStatus.label}
            </Text>
            {onEditSim ? <MaterialCommunityIcons name="chevron-right" size={14} color={colors.textMuted} /> : null}
          </View>

          {profile.simStatus.pending ? (
            <View style={styles.pendingPill}>
              <MaterialCommunityIcons name="clock-outline" size={11} color={colors.warningText} />
              <Text style={styles.pendingText}>Menunggu Verifikasi</Text>
            </View>
          ) : (
            <Text style={styles.statusValueOk}>
              {profile.simStatus.verified ? "Terverifikasi" : "Belum Verifikasi"}{" "}
              <Text style={styles.statusMuted}>(s/d {profile.simStatus.expiryYear})</Text>
            </Text>
          )}
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.statusBox, pressed && onEditYear && styles.statusBoxPressed]}
          onPress={onEditYear}
          disabled={!onEditYear}
          accessibilityRole={onEditYear ? "button" : undefined}
          accessibilityLabel="Perbarui tahun kendaraan"
        >
          <View style={styles.statusLabelRow}>
            <MaterialCommunityIcons name="calendar-blank-outline" size={14} color={colors.textMuted} />
            <Text style={styles.statusLabel} numberOfLines={1}>
              Tahun Kendaraan
            </Text>
            {onEditYear ? <MaterialCommunityIcons name="chevron-right" size={14} color={colors.textMuted} /> : null}
          </View>

          {profile.vehicleYearPending ? (
            <View style={styles.pendingPill}>
              <MaterialCommunityIcons name="clock-outline" size={11} color={colors.warningText} />
              <Text style={styles.pendingText}>Menunggu Verifikasi</Text>
            </View>
          ) : (
            <Text style={styles.statusValueOk}>{profile.vehicleYear}</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: 14, gap: 12 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 1 },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.incomeTint,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.textPrimary },
  vehicleName: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.textMuted, maxWidth: 190 },
  platePill: {
    backgroundColor: colors.successBg,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  plateText: { fontFamily: fonts.bold, fontSize: 12, color: colors.successText },
  statusRow: { flexDirection: "row", gap: 10 },
  statusBox: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 10,
    gap: 4,
  },
  statusBoxPressed: { opacity: 0.7 },
  statusLabelRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  statusLabel: { flexShrink: 1, fontFamily: fonts.medium, fontSize: 11, color: colors.textMuted },
  statusValueOk: { fontFamily: fonts.semiBold, fontSize: 12.5, color: colors.successText },
  statusMuted: { fontFamily: fonts.regular, fontSize: 10.5, color: colors.textMuted },
  pendingPill: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start" },
  pendingText: { fontFamily: fonts.semiBold, fontSize: 11, color: colors.warningText },
});
