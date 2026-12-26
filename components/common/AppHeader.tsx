import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../constants/colors";
import { useActiveOrderStore } from "../../store/activeOrderStore";
import { useDriverStore } from "../../store/driverStore";
import GpsPill from "./GpsPill";
import StatusSwitch from "./StatusSwitch";
import ThemedAlertModal from "./ThemedAlertModal";

export default function AppHeader() {
  const insets = useSafeAreaInsets();
  const isOnline = useDriverStore((s) => s.isOnline);
  const setOnline = useDriverStore((s) => s.setOnline);
  // Ada pesanan yang sudah diterima tapi belum selesai diantar
  const hasUnfinishedOrder = useActiveOrderStore((s) => s.orders.some((order) => !s.completedIds[order.id]));

  const [warningVisible, setWarningVisible] = useState(false);

  const handleToggle = (next: boolean) => {
    // Tidak boleh OFF selama masih ada pesanan yang belum diselesaikan
    if (!next && hasUnfinishedOrder) {
      setWarningVisible(true);
      return;
    }
    setOnline(next);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.left}>
        <GpsPill />
        {/* TODO: buka halaman notifikasi */}
        <Pressable hitSlop={8} accessibilityLabel="Notifikasi">
          <MaterialCommunityIcons
            name="bell-outline"
            size={21}
            color={colors.headerIcon}
          />
        </Pressable>
      </View>

      <StatusSwitch value={isOnline} onValueChange={handleToggle} />

      <ThemedAlertModal
        visible={warningVisible}
        title="Pesanan Belum Selesai"
        message="Anda belum menyelesaikan pesanan. Selesaikan pesanan terlebih dahulu sebelum mengubah status menjadi OFF."
        onClose={() => setWarningVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingBottom: 16, // ruang untuk tab bar yang menimpa header
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  left: { flexDirection: "row", alignItems: "center", gap: 12 },
});