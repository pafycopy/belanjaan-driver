import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import { DriverMode } from "../../store/driverStore";

type Config = {
  label: string;
  caption: string;
  background: string;
  disabled: boolean;
};

// Catatan: tidak ada entri untuk "standby" — bar ini disembunyikan total
// begitu driver ON (lihat app/(tabs)/index.tsx).
const CONFIG: Record<"gps-problem" | "not-ready", Config> = {
  "gps-problem": {
    label: "Buka Pengaturan Lokasi",
    caption: "GPS dan izin lokasi dibutuhkan untuk menerima rute pengantaran.",
    background: colors.warning,
    disabled: false,
  },
  "not-ready": {
    label: "Tekan ini untuk Mulai",
    caption: "Aktifkan status untuk mulai menerima rute dari Belanjaan Pasar.",
    background: colors.primaryDark,
    disabled: false,
  },
};

type Props = {
  mode: Exclude<DriverMode, "standby">;
  onPress: () => void;
};

export default function StartShiftBar({ mode, onPress }: Props) {
  const insets = useSafeAreaInsets();
  const config = CONFIG[mode];

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 14 }]}>
      <Pressable
        onPress={onPress}
        disabled={config.disabled}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: config.background },
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.buttonText}>{config.label}</Text>
      </Pressable>
      <Text style={styles.caption}>{config.caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 16,
    paddingHorizontal: 16,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -2 },
  },
  button: {
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.85 },
  buttonText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.white,
  },
  caption: {
    marginTop: 12,
    fontFamily: fonts.regular,
    fontSize: 10,
    color: colors.textSecondary,
    textAlign: "center",
  },
});
