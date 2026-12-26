import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import PopInView from "./PopInView";

type Props = {
  visible: boolean;
  title: string;
  message: string;
  buttonLabel?: string;
  icon?: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  onClose: () => void;
};

// Popup peringatan bertema aplikasi (pengganti Alert bawaan sistem):
// kartu putih bersudut membulat, ikon peringatan kuning, tombol hijau tua.
export default function ThemedAlertModal({
  visible,
  title,
  message,
  buttonLabel = "Mengerti",
  icon = "alert-outline",
  onClose,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.overlay}>
        {visible ? (
          <PopInView style={styles.card}>
            <View style={styles.iconRing}>
              <View style={styles.iconCircle}>
                <MaterialCommunityIcons name={icon} size={28} color={colors.warning} />
              </View>
            </View>

            <Text style={styles.title}>{title}</Text>
            <Text style={styles.message}>{message}</Text>

            <Pressable
              style={({ pressed }) => [styles.button, pressed && styles.pressed]}
              onPress={onClose}
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>{buttonLabel}</Text>
            </Pressable>
          </PopInView>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center", paddingHorizontal: 28 },
  card: {
    width: "100%",
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 18,
    alignItems: "center",
    gap: 8,
  },
  iconRing: { width: 76, height: 76, borderRadius: 38, backgroundColor: "#fffbeb", alignItems: "center", justifyContent: "center", marginBottom: 4 },
  iconCircle: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.warningBg, alignItems: "center", justifyContent: "center" },
  title: { fontFamily: fonts.bold, fontSize: 16, color: colors.textPrimary, textAlign: "center" },
  message: { fontFamily: fonts.regular, fontSize: 11.5, lineHeight: 17, color: colors.textSecondary, textAlign: "center", paddingHorizontal: 4 },
  button: { alignSelf: "stretch", marginTop: 12, backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 12, alignItems: "center" },
  buttonText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
  pressed: { opacity: 0.85 },
});
