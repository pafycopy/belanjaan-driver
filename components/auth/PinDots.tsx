import { StyleSheet, Text, View } from "react-native";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";

type Props = {
  length: number;
  filled: number;
  error?: boolean;
};

const DOT_EMPTY = "#e3f3ea";
const DOT_EMPTY_BORDER = "#bfe3cd";

// Kartu lingkaran PIN + label "DIGIT KE-x DARI y"
export default function PinDots({ length, filled, error }: Props) {
  const current = Math.min(filled + 1, length);
  return (
    <View style={[styles.card, error && styles.cardError]}>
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
  card: {
    alignSelf: "center",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 28,
  },
  cardError: { borderColor: "#fecaca", backgroundColor: "#fff7f7" },
  dots: { flexDirection: "row", gap: 12 },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: DOT_EMPTY,
    borderWidth: 1.5,
    borderColor: DOT_EMPTY_BORDER,
  },
  dotFilled: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  dotError: { backgroundColor: colors.danger, borderColor: colors.danger },
  label: { fontFamily: fonts.medium, fontSize: 10, letterSpacing: 0.3, color: colors.textMuted },
  labelError: { color: colors.danger },
});
