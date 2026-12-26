import { useEffect, useRef, useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";

type Props = {
  value: string; // teks yang disalin
  label?: string;
  variant?: "button" | "pill";
};

export default function CopyChip({ value, label = "Salin", variant = "button" }: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    await Clipboard.setStringAsync(value);
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Pressable
      style={[styles.base, variant === "pill" ? styles.pill : styles.button]}
      onPress={copy}
      accessibilityRole="button"
      accessibilityLabel={`${label} ${value}`}
    >
      <MaterialCommunityIcons
        name={copied ? "check" : "content-copy"}
        size={12}
        color={colors.primaryDark}
      />
      <Text style={styles.text}>{copied ? "Tersalin" : label || null}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: "row", alignItems: "center", gap: 4 },
  button: { backgroundColor: colors.successBg, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  pill: { backgroundColor: colors.successBg, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  text: { color: colors.primaryDark, fontFamily: fonts.medium, fontSize: 10 },
});
