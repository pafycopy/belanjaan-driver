import { useState } from "react";
import { Alert, ScrollView, StyleSheet } from "react-native";
import LogoutButton from "../../components/LogoutButton";
import ProfileHeaderCard from "../../components/ProfileHeaderCard";
import ProfileInfoList from "../../components/ProfileInfoList";
import ProfileStatsRow from "../../components/ProfileStatsRow";
import VehicleInfoCard from "../../components/VehicleInfoCard";
import { colors } from "../../constants/colors";
import { DRIVER_PROFILE } from "../../constants/profile";

export default function ProfilScreen() {
  const [autoAccept, setAutoAccept] = useState(false);

  const handleMenuPress = (key: string) => {
    // TODO: arahkan ke halaman masing-masing menu
    console.log("menu ditekan:", key);
  };

  const handleLogout = () => {
    Alert.alert("Log Out", "Yakin ingin keluar dari akun ini?", [
      { text: "Batal", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: () => console.log("logout") },
    ]);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <ProfileHeaderCard profile={DRIVER_PROFILE} />
      <VehicleInfoCard profile={DRIVER_PROFILE} />
      <ProfileStatsRow
        rating={DRIVER_PROFILE.rating}
        ratingCount={DRIVER_PROFILE.ratingCount}
        successDeliveries={DRIVER_PROFILE.successDeliveries}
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
