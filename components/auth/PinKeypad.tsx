import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"] as const;

type Props = {
  onKeyPress: (key: string) => void;
  disabled?: boolean;
};

// Keypad angka 0-9 + hapus, dipakai di layar Atur PIN & Konfirmasi PIN.
// Tampil sebagai panel putih melengkung di bawah, dengan tombol angka bulat.
export default function PinKeypad({ onKeyPress, disabled }: Props) {
  return (
    <View style={styles.sheet}>
      <View style={styles.grip} />
      <View style={styles.pad}>
        {KEYS.map((key, index) => (
          <Pressable
            key={index}
            style={styles.cell}
            onPress={() => onKeyPress(key)}
            disabled={key === "" || disabled}
            accessibilityRole={key === "" ? undefined : "button"}
            accessibilityLabel={key === "del" ? "Hapus" : key || undefined}
          >
            {({ pressed }) =>
              key === "" ? null : key === "del" ? (
                <View style={[styles.round, styles.roundPlain, pressed && styles.roundPressed]}>
                  <MaterialCommunityIcons name="backspace-outline" size={22} color={colors.textPrimary} />
                </View>
              ) : (
                <View style={[styles.round, pressed && styles.roundPressed]}>
                  <Text style={styles.keyText}>{key}</Text>
                </View>
              )
            }
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 10,
    paddingBottom: 12,
    paddingHorizontal: 20,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
  grip: { alignSelf: "center", width: 36, height: 4, borderRadius: 2, backgroundColor: colors.segmentBorder, marginBottom: 6 },
  pad: { flexDirection: "row", flexWrap: "wrap" },
  cell: { width: "33.333%", height: 70, alignItems: "center", justifyContent: "center" },
  round: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.incomeTint,
    alignItems: "center",
    justifyContent: "center",
  },
  roundPlain: { backgroundColor: "transparent" },
  roundPressed: { backgroundColor: colors.successBg },
  keyText: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 24 },
});
