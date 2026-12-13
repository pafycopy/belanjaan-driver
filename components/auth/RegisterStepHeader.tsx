import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";

// 1 Data pribadi, 2 KTP, 3 SIM (belum dibuat), 4 Motor & STNK, 5 Status pengajuan
export const REGISTER_TOTAL_STEPS = 5;

// Judul di atas layar daftar (default "BelanjaanDriver"). Tombol kembali hanya muncul kalau onBack diisi.
export function RegisterTopBar({ onBack, title = "BelanjaanDriver" }: { onBack?: () => void; title?: string }) {
  // Jarak atas mengikuti tinggi status bar / lubang kamera perangkat, supaya judul tidak terhalang
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 28) + 8 }]}>
      {onBack ? (
        <Pressable
          onPress={onBack}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          style={styles.back}
        >
          <MaterialCommunityIcons name="chevron-left" size={26} color={colors.textPrimary} />
        </Pressable>
      ) : null}
      <Text style={styles.brand}>{title}</Text>
    </View>
  );
}

// "LANGKAH 2 DARI 4" + bar progres
export function StepProgress({ step }: { step: number }) {
  const percent = Math.round((step / REGISTER_TOTAL_STEPS) * 100);
  return (
    <View style={styles.progressWrap}>
      <View style={styles.progressTop}>
        <Text style={styles.stepText}>
          LANGKAH {step} DARI {REGISTER_TOTAL_STEPS}
        </Text>
        <Text style={styles.percentText}>{percent}% Selesai</Text>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${percent}%` }]} />
      </View>
    </View>
  );
}

// Lingkaran nomor langkah + judul bagian
export function StepTitle({ step, title, subtitle }: { step: number; title: string; subtitle?: string }) {
  return (
    <View style={styles.sectionHead}>
      <View style={styles.sectionNumber}>
        <Text style={styles.sectionNumberText}>{step}</Text>
      </View>
      <View style={styles.sectionCopy}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSub}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { paddingBottom: 10, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  back: { position: "absolute", left: 10, bottom: 6, width: 32, height: 32, alignItems: "flex-start", justifyContent: "center" },
  brand: { fontFamily: fonts.bold, fontSize: 13, color: colors.textPrimary },

  progressWrap: { gap: 6 },
  progressTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  stepText: { fontFamily: fonts.bold, fontSize: 9.5, color: colors.textPrimary, letterSpacing: 0.4 },
  percentText: { fontFamily: fonts.semiBold, fontSize: 9.5, color: colors.primaryDark },
  progressTrack: { height: 5, borderRadius: 3, backgroundColor: "#d5d9de", overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3, backgroundColor: colors.primaryDark },

  sectionHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionNumber: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center" },
  sectionNumberText: { fontFamily: fonts.bold, fontSize: 11, color: colors.white },
  sectionCopy: { flex: 1 },
  sectionTitle: { fontFamily: fonts.bold, fontSize: 14, color: colors.textPrimary },
  sectionSub: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.textSecondary },
});
