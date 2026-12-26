import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";

const RING = 64;
const CIRCLE = 46;
const BOX = 84; // ruang untuk gelombang yang membesar

// Ceklis "hidup": lingkaran muncul membal, tanda centang menyusul sambil berputar sedikit,
// lalu cincin bernapas pelan dan gelombang halus memancar berulang.
export default function AnimatedCheck({ label = "Pengantaran selesai" }: { label?: string }) {
  const ringScale = useRef(new Animated.Value(0)).current;
  const circleScale = useRef(new Animated.Value(0)).current;
  const checkScale = useRef(new Animated.Value(0)).current;
  const checkTurn = useRef(new Animated.Value(0)).current;
  const breathe = useRef(new Animated.Value(0)).current;
  const wave = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const intro = Animated.sequence([
      Animated.spring(ringScale, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }),
      Animated.parallel([
        Animated.spring(circleScale, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }),
        Animated.sequence([
          Animated.delay(120),
          Animated.parallel([
            Animated.spring(checkScale, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }),
            Animated.timing(checkTurn, { toValue: 1, duration: 320, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }),
          ]),
        ]),
      ]),
    ]);

    const breathing = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );

    const waving = Animated.loop(
      Animated.sequence([
        Animated.timing(wave, { toValue: 1, duration: 1500, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(wave, { toValue: 0, duration: 0, useNativeDriver: true }),
        Animated.delay(300),
      ]),
    );

    intro.start(({ finished }) => {
      if (!finished) return;
      breathing.start();
      waving.start();
    });

    return () => {
      intro.stop();
      breathing.stop();
      waving.stop();
    };
  }, [ringScale, circleScale, checkScale, checkTurn, breathe, wave]);

  const breatheScale = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.07] });
  const waveScale = wave.interpolate({ inputRange: [0, 1], outputRange: [1, 1.3] });
  const waveOpacity = wave.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.45, 0] });
  const rotate = checkTurn.interpolate({ inputRange: [0, 1], outputRange: ["-35deg", "0deg"] });

  return (
    <View style={styles.box} accessibilityLabel={label}>
      <Animated.View style={[styles.wave, { opacity: waveOpacity, transform: [{ scale: waveScale }] }]} />
      <Animated.View style={[styles.ring, { transform: [{ scale: Animated.multiply(ringScale, breatheScale) }] }]}>
        <Animated.View style={[styles.circle, { transform: [{ scale: circleScale }] }]}>
          <Animated.View style={{ transform: [{ scale: checkScale }, { rotate }] }}>
            <MaterialCommunityIcons name="check" size={30} color={colors.white} />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: BOX, height: BOX, alignItems: "center", justifyContent: "center", marginVertical: -6 },
  wave: { position: "absolute", width: RING, height: RING, borderRadius: RING / 2, backgroundColor: "#8fd0a3" },
  ring: { width: RING, height: RING, borderRadius: RING / 2, backgroundColor: "#c8e6d0", alignItems: "center", justifyContent: "center" },
  circle: { width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center" },
});
