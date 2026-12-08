import { StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../constants/colors";
import { fonts } from "../constants/typography";

// SEMENTARA: tampilan peta pengganti. Isi komponen ini diganti peta sungguhan
// (mis. react-native-maps) tanpa mengubah layar yang memakainya.
type Props = {
  pickupLabel?: string;
};

export default function OrderMap({ pickupLabel }: Props) {
  return (
    <View style={styles.map} accessibilityLabel="Peta rute pesanan">
      {/* garis jalan hiasan */}
      <View style={[styles.road, styles.roadA]} />
      <View style={[styles.road, styles.roadB]} />
      <View style={[styles.road, styles.roadC]} />

      <View style={styles.marker}>
        <MaterialCommunityIcons name="map-marker" size={40} color={colors.danger} />
        {pickupLabel ? (
          <View style={styles.markerLabel}>
            <Text style={styles.markerLabelText} numberOfLines={1}>{pickupLabel}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.badge}>
        <Text style={styles.badgeText}>Peta belum terhubung</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1, backgroundColor: "#dde6ee", overflow: "hidden" },
  road: { position: "absolute", backgroundColor: colors.white, borderRadius: 4 },
  roadA: { left: -20, right: -20, top: "30%", height: 10, transform: [{ rotate: "-12deg" }] },
  roadB: { left: -20, right: -20, top: "62%", height: 8, transform: [{ rotate: "9deg" }] },
  roadC: { top: -20, bottom: -20, left: "55%", width: 9, transform: [{ rotate: "14deg" }] },
  marker: { position: "absolute", top: "22%", alignSelf: "center", alignItems: "center", gap: 2 },
  markerLabel: { backgroundColor: colors.white, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, maxWidth: 220 },
  markerLabelText: { fontFamily: fonts.medium, fontSize: 10, color: colors.textPrimary },
  badge: { position: "absolute", top: 10, right: 10, backgroundColor: "rgba(17,24,39,0.6)", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontFamily: fonts.regular, fontSize: 9, color: colors.white },
});
