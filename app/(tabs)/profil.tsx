import { useState } from "react";
import { Alert, ScrollView, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import LogoutButton from "../../components/LogoutButton";
import ProfileHeaderCard from "../../components/ProfileHeaderCard";
import ProfileInfoList from "../../components/ProfileInfoList";
import ProfileStatsRow from "../../components/ProfileStatsRow";
import VehicleInfoCard from "../../components/VehicleInfoCard";
import { colors } from "../../constants/colors";
import { useDriverProfile } from "../../hooks/useDriverProfile";
import { useActiveOrderStore } from "../../store/activeOrderStore";
import { useAuthStore } from "../../store/authStore";
import { useDriverStore } from "../../store/driverStore";
import { useLoginFlowStore } from "../../store/loginFlowStore";
import { useProfileStore } from "../../store/profileStore";
import { useRegisterStore } from "../../store/registerStore";

export default function ProfilScreen() {
  const router = useRouter();
  const profile = useDriverProfile();
  const logout = useAuthStore((state) => state.logout);
  const [autoAccept, setAutoAccept] = useState(false);

  const handleMenuPress = (key: string) => {
    // TODO: arahkan ke halaman masing-masing menu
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
