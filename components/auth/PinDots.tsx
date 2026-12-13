import { StyleSheet, Text, View } from "react-native";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";

type Props = {
  length: number;
  filled: number;
  error?: boolean;
};

const DOT_EMPTY = "#cfead9";

// Baris lingkaran PIN + label "DIGIT KE-x DARI y"
export default function PinDots({ length, filled, error }: Props) {
  const current = Math.min(filled + 1, length);
  return (
    <View style={styles.wrap}>
      <View style={styles.dots}>
        {Array.from({ length }).map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index < filled && styles.dotFilled,
              error && styles.dotError,
            ]}
          />
        ))}
      </View>
      <Text style={[styles.label, error && styles.labelError]}>
        {error ? "PIN tidak cocok, coba lagi" : `DIGIT KE-${current} DARI ${length}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", gap: 10 },
  dots: { flexDirection: "row", gap: 10 },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: DOT_EMPTY },
  dotFilled: { backgroundColor: colors.primaryDark },
  dotError: { backgroundColor: colors.danger },
  label: { fontFamily: fonts.medium, fontSize: 10, letterSpacing: 0.3, color: colors.textMuted },
  labelError: { color: colors.danger },
});
