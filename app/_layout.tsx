import { useEffect } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
} from "@expo-google-fonts/poppins";

SplashScreen.preventAutoHideAsync();

// Halaman pertama yang dibuka: grup (tabs), yaitu menu Pesanan
export const unstable_settings = {
  initialRouteName: "(tabs)",
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="riwayat-pesanan" options={{ headerShown: false }} />
        <Stack.Screen name="rincian-pendapatan/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="transfer" options={{ headerShown: false }} />
        <Stack.Screen name="isi-saldo" options={{ headerShown: false }} />
        <Stack.Screen name="konfirmasi-transfer" options={{ headerShown: false }} />
        <Stack.Screen name="pin-transfer" options={{ headerShown: false }} />
        <Stack.Screen name="transfer-berhasil" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="konfirmasi-isi-saldo" options={{ headerShown: false }} />
        <Stack.Screen name="isi-saldo-berhasil" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="order/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="daftar-pesanan" options={{ headerShown: false }} />
        <Stack.Screen name="edit-profil" options={{ headerShown: false }} />
        <Stack.Screen name="perbarui-sim" options={{ headerShown: false }} />
        <Stack.Screen name="perbarui-tahun-kendaraan" options={{ headerShown: false }} />
        <Stack.Screen name="bukti-pesanan/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="selesaikan-pesanan" options={{ headerShown: false }} />
        <Stack.Screen name="serah-terima/[id]" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}