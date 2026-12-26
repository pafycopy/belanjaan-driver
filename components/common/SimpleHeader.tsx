import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";

// Header hijau dengan tombol kembali, sama seperti halaman Syarat & Ketentuan
export default function SimpleHeader({ title }: { title: string }) {
  const router = useRouter();
  return (
    <View style={styles.header}>
      <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Kembali" style={styles.side}>
        <MaterialCommunityIcons name="chevron-left" size={27} color={colors.white} />
      </Pressable>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.side} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 82, paddingTop: 32, paddingBottom: 4, paddingHorizontal: 12, backgroundColor: colors.primary, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  side: { width: 32 },
  title: { color: colors.white, fontFamily: fonts.medium, fontSize: 14 },
});
