import { Pressable, StyleSheet, Text } from "react-native";
import { useRouter } from "expo-router";
import ScreenPlaceholder from "../../components/ScreenPlaceholder";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";
import { useAuthStore } from "../../store/authStore";

// TODO: halaman login yang sebenarnya. Sementara ada tombol DEV supaya bisa masuk ke aplikasi.
export default function LoginScreen() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);

  return (
    <>
      <ScreenPlaceholder title="Login" />
      <Pressable
        style={styles.devButton}
        onPress={() => {
          login();
          router.replace("/");
        }}
        accessibilityRole="button"
      >
        <Text style={styles.devText}>Masuk (DEV)</Text>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  devButton: { position: "absolute", left: 16, right: 16, bottom: 32, backgroundColor: colors.primaryDark, borderRadius: 10, paddingVertical: 14, alignItems: "center" },
  devText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.white },
});
