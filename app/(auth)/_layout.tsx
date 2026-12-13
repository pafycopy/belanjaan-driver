import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Setelah pendaftaran terkirim, tidak bisa kembali ke formulir lewat gestur */}
      <Stack.Screen name="register-status" options={{ gestureEnabled: false }} />
      {/* Setelah disetujui, tidak kembali ke halaman status peninjauan */}
      <Stack.Screen name="register-disetujui" options={{ gestureEnabled: false }} />
      <Stack.Screen name="register-ditolak" options={{ gestureEnabled: false }} />
      <Stack.Screen name="perbaikan-terkirim" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
