import { View } from "react-native";
import { Redirect, Tabs, useRouter } from "expo-router";
import AppHeader from "../../components/common/AppHeader";
import TopTabs from "../../components/common/TopTabs";
import { useGpsStatus } from "../../hooks/useGpsStatus";
import { useAuthStore } from "../../store/authStore";

// Belum masuk -> arahkan ke halaman awal (login/daftar)
export default function TabsLayout() {
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  if (!isLoggedIn) return <Redirect href="/welcome" />;
  return <TabsContent />;
}

function TabsContent() {
  const router = useRouter();
  useGpsStatus();

  return (
    <Tabs
      screenOptions={{ headerShown: false, tabBarPosition: "top" }}
      tabBar={(props) => {
        const activeRoute = props.state.routes[props.state.index].name;

        return (
          <View>
            <AppHeader />
            <TopTabs
              activeRoute={activeRoute}
              onPress={(href) => router.navigate(href)}
            />
          </View>
        );
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="pendapatan" />
      <Tabs.Screen name="dompet" />
      <Tabs.Screen name="profil" />
    </Tabs>
  );
}