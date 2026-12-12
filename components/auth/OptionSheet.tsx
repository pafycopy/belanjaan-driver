import { Modal, Pressable, StyleSheet, Text } from "react-native";
import { View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";

type Props = {
  visible: boolean;
  title: string;
  options: readonly string[];
  selected: string;
  onSelect: (value: string) => void;
  onClose: () => void;
};

// Daftar pilihan di tengah layar (pengganti dropdown)
export default function OptionSheet({ visible, title, options, selected, onSelect, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={styles.sheet}>
          <Text style={styles.title}>{title}</Text>
          {options.map((item) => {
            const on = item === selected;
            return (
              <Pressable
                key={item}
                style={styles.row}
                onPress={() => {
                  onSelect(item);
                  onClose();
                }}
                accessibilityRole="button"
              >
                <Text style={[styles.text, on && styles.textOn]}>{item}</Text>
                {on ? <MaterialCommunityIcons name="check" size={18} color={colors.primaryDark} /> : null}
              </Pressable>
            );
          })}
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", paddingHorizontal: 24 },
  sheet: { backgroundColor: colors.white, borderRadius: 14, paddingVertical: 8 },
  title: { fontFamily: fonts.bold, fontSize: 13, color: colors.textPrimary, paddingHorizontal: 16, paddingVertical: 10 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 13 },
  text: { flex: 1, fontFamily: fonts.regular, fontSize: 11.5, color: colors.textPrimary },
  textOn: { fontFamily: fonts.semiBold, color: colors.primaryDark },
});
