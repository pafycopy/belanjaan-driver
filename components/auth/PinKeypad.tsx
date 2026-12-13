import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"] as const;

type Props = {
  onKeyPress: (key: string) => void;
  disabled?: boolean;
};

// Keypad angka 0-9 + hapus, dipakai di layar Atur PIN & Konfirmasi PIN
export default function PinKeypad({ onKeyPress, disabled }: Props) {
  return (
    <View style={styles.pad}>
      {KEYS.map((key, index) => (
        <Pressable
          key={index}
          style={({ pressed }) => [styles.key, pressed && key !== "" && styles.keyPressed]}
          onPress={() => onKeyPress(key)}
          disabled={key === "" || disabled}
          accessibilityRole={key === "" ? undefined : "button"}
          accessibilityLabel={key === "del" ? "Hapus" : key || undefined}
        >
          {key === "del" ? (
            <MaterialCommunityIcons name="backspace-outline" size={22} color={colors.textPrimary} />
          ) : (
            <Text style={styles.keyText}>{key}</Text>
          )}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { flexDirection: "row", flexWrap: "wrap" },
  key: { width: "33.333%", height: 62, alignItems: "center", justifyContent: "center" },
  keyPressed: { backgroundColor: "rgba(0,0,0,0.05)", borderRadius: 32 },
  keyText: { color: colors.textPrimary, fontFamily: fonts.medium, fontSize: 24 },
});
