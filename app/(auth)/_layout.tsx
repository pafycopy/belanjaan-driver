import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Setelah pendaftaran terkirim, tidak bisa kembali ke formulir lewat gestur */}
      <Stack.Screen name="register-status" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
