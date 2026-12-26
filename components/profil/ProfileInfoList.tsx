import { ComponentProps } from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import { PROFILE_MENU_ITEMS } from "../../constants/profile";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

type Props = {
  autoAccept: boolean;
  onAutoAcceptChange: (value: boolean) => void;
  onMenuPress: (key: string) => void;
};

export default function ProfileInfoList({ autoAccept, onAutoAcceptChange, onMenuPress }: Props) {
  return (
    <View>
      <Text style={styles.sectionTitle}>INFORMASI</Text>

      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <View style={styles.iconBadge}>
              <MaterialCommunityIcons name="run" size={16} color={colors.textSecondary} />
            </View>
            <Text style={styles.rowLabel}>Terima Otomatis</Text>
          </View>
          <Switch
            value={autoAccept}
            onValueChange={onAutoAcceptChange}
            trackColor={{ false: colors.segmentTrack, true: colors.primary }}
            thumbColor={colors.white}
            ios_backgroundColor={colors.segmentTrack}
          />
        </View>

        {PROFILE_MENU_ITEMS.map((item) => (
          <Pressable
            key={item.key}
            style={[styles.row, styles.rowDivider]}
            onPress={() => onMenuPress(item.key)}
            accessibilityRole="button"
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconBadge}>
                <MaterialCommunityIcons name={item.icon as IconName} size={16} color={colors.textSecondary} />
              </View>
              <Text style={styles.rowLabel}>{item.label}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 2,
  },
  card: { backgroundColor: colors.surface, borderRadius: 16, overflow: "hidden" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  rowDivider: { borderTopWidth: 1, borderTopColor: colors.divider },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 12, flexShrink: 1 },
  iconBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: { fontFamily: fonts.medium, fontSize: 13, color: colors.textPrimary, flexShrink: 1 },
});
