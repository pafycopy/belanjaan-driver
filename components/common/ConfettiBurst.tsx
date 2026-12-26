import { useEffect, useMemo, useRef } from "react";
import { Animated, Dimensions, Easing, StyleSheet, View } from "react-native";

const COLORS = ["#2db34d", "#f58f29", "#f59e0b", "#3b82f6", "#ec4899", "#00652C"];
const PIECE_COUNT = 26;
const { width: SCREEN_WIDTH } = Dimensions.get("window");

type Piece = {
  x: number; // posisi horizontal awal (relatif ke tengah)
  size: number;
  color: string;
  delay: number;
  duration: number;
  drift: number; // pergeseran horizontal saat jatuh
  spin: number; // total putaran (derajat)
  rounded: boolean;
};

function makePieces(): Piece[] {
  return Array.from({ length: PIECE_COUNT }, () => ({
    x: (Math.random() - 0.5) * Math.min(SCREEN_WIDTH, 360),
    size: 6 + Math.random() * 6,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    delay: Math.random() * 150,
    duration: 1300 + Math.random() * 700,
    drift: (Math.random() - 0.5) * 80,
    spin: 360 + Math.random() * 360,
    rounded: Math.random() > 0.5,
  }));
}

/**
 * Taburan confetti ringan tanpa dependency tambahan — cukup Animated bawaan
 * React Native. Pakai `active` untuk memicu: setiap kali nilainya berubah dari
 * false -> true, confetti baru di-generate dan dimainkan sekali.
 */
export default function ConfettiBurst({ active }: { active: boolean }) {
  const pieces = useMemo(() => (active ? makePieces() : []), [active]);
  const progress = useRef(pieces.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    if (!active) return;
    const animations = pieces.map((piece, index) =>
      Animated.timing(progress[index], {
        toValue: 1,
        duration: piece.duration,
        delay: piece.delay,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    );
    Animated.stagger(0, animations).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  if (!active || pieces.length === 0) return null;

  return (
    <View style={styles.overlay} pointerEvents="none">
      {pieces.map((piece, index) => {
        const translateY = progress[index].interpolate({
          inputRange: [0, 1],
          outputRange: [-24, 320],
        });
        const translateX = progress[index].interpolate({
          inputRange: [0, 1],
          outputRange: [0, piece.drift],
        });
        const rotate = progress[index].interpolate({
          inputRange: [0, 1],
          outputRange: ["0deg", `${piece.spin}deg`],
        });
        const opacity = progress[index].interpolate({
          inputRange: [0, 0.85, 1],
          outputRange: [1, 1, 0],
        });

        return (
          <Animated.View
            key={index}
            style={[
              styles.piece,
              {
                left: "50%",
                marginLeft: piece.x,
                width: piece.size,
                height: piece.size,
                backgroundColor: piece.color,
                borderRadius: piece.rounded ? piece.size / 2 : 2,
                opacity,
                transform: [{ translateY }, { translateX }, { rotate }],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 340,
    alignItems: "center",
    overflow: "hidden",
  },
  piece: { position: "absolute", top: 0 },
});
