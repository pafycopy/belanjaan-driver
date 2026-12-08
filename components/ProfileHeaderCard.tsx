import { Image, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../constants/colors";
import { fonts } from "../constants/typography";
import type { DriverProfile } from "../constants/profile";

type Props = {
  profile: DriverProfile;
};

export default function ProfileHeaderCard({ profile }: Props) {
  return (
    <View style={styles.card}>
      {profile.avatarUrl ? (
        <Image source={{ uri: profile.avatarUrl }} style={styles.avatar} />
      ) : (
        <View style={styles.avatarFallback}>
          <MaterialCommunityIcons name="account" size={30} color={colors.primaryDark} />
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {profile.name}
        </Text>
        <View style={styles.phoneRow}>
          <Text style={styles.phone}>{profile.phone}</Text>
          {profile.phoneActive ? (
            <View style={styles.activeRow}>
              <View style={styles.activeDot} />
              <Text style={styles.activeText}>Nomor Aktif</Text>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const AVATAR_SIZE = 64;

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
  },
  avatarFallback: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: colors.incomeTint,
    alignItems: "center",
    justifyContent: "center",
  },
  info: { flex: 1, gap: 4 },
  name: { fontFamily: fonts.bold, fontSize: 17, color: colors.textPrimary },
  phoneRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 },
  phone: { fontFamily: fonts.medium, fontSize: 13, color: colors.textSecondary },
  activeRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  activeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary },
  activeText: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.primary },
});
