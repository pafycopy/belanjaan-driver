import { useState } from "react";
import { Alert, ScrollView, StyleSheet } from "react-native";
import { useRouter, type Href } from "expo-router";
import LogoutButton from "../../components/profil/LogoutButton";
import ProfileHeaderCard from "../../components/profil/ProfileHeaderCard";
import ProfileInfoList from "../../components/profil/ProfileInfoList";
import ProfileStatsRow from "../../components/profil/ProfileStatsRow";
import VehicleInfoCard from "../../components/profil/VehicleInfoCard";
import { colors } from "../../constants/colors";
import { useDriverProfile } from "../../hooks/useDriverProfile";
import { useActiveOrderStore } from "../../store/activeOrderStore";
import { useAuthStore } from "../../store/authStore";
import { useDriverStore } from "../../store/driverStore";
import { useIncomeStore } from "../../store/incomeStore";
import { useLoginFlowStore } from "../../store/loginFlowStore";
import { useProfileStore } from "../../store/profileStore";
import { useRegisterStore } from "../../store/registerStore";
import { useWalletStore } from "../../store/walletStore";

// Menu Informasi yang halamannya sudah ada
const MENU_ROUTES: Record<string, Href> = {
  "poin-pelanggaran": "/poin-pelanggaran",
  "syarat-ketentuan": "/syarat-ketentuan",
  "tentang-kami": "/tentang-kami",
  "kebijakan-privasi": "/kebijakan-privasi",
  "lapor-bug": "/lapor-bug",
};

export default function ProfilScreen() {
  const router = useRouter();
  const profile = useDriverProfile();
  const logout = useAuthStore((state) => state.logout);
  const [autoAccept, setAutoAccept] = useState(false);

  const handleMenuPress = (key: string) => {
    const route = MENU_ROUTES[key];
    if (route) {
      router.push(route);
      return;
    }
    // TODO: arahkan ke halaman menu lainnya
    console.log("menu ditekan:", key);
  };

  // Keluar: matikan status online, bersihkan data sesi, lalu kembali ke halaman awal
  const doLogout = () => {
    useDriverStore.getState().setOnline(false);
    useActiveOrderStore.getState().clear();
    useLoginFlowStore.getState().reset();
    logout();
    useRegisterStore.getState().reset();
    useProfileStore.getState().reset();
    // Pendapatan dan dompet sesi ini ikut dibersihkan supaya tidak terbawa ke akun berikutnya
    useIncomeStore.getState().reset();
    useWalletStore.getState().reset();
    router.replace("/welcome");
  };

  const handleLogout = () => {
    Alert.alert("Log Out", "Yakin ingin keluar dari akun ini?", [
      { text: "Batal", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: doLogout },
    ]);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <ProfileHeaderCard profile={profile} onEdit={() => router.push("/edit-profil")} />
      <VehicleInfoCard
        profile={profile}
        onEditSim={() => router.push("/perbarui-sim")}
        onEditYear={() => router.push("/perbarui-tahun-kendaraan")}
      />
      <ProfileStatsRow
        rating={profile.rating}
        ratingCount={profile.ratingCount}
        successDeliveries={profile.successDeliveries}
      />
      <ProfileInfoList
        autoAccept={autoAccept}
        onAutoAcceptChange={setAutoAccept}
        onMenuPress={handleMenuPress}
      />
      <LogoutButton onPress={handleLogout} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 24, gap: 10 },
});
