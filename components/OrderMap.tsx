import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Location from "expo-location";
import MapView, { Marker, Polyline } from "react-native-maps";
import { colors } from "../constants/colors";
import { fonts } from "../constants/typography";
import { useDriverStore } from "../store/driverStore";
import type { Coordinate, IncomingOrder } from "../types/order";

type Props = {
  /** Pesanan aktif. Titik ambil + titik antar diambil dari sini. */
  orders?: IncomingOrder[];
  /** Dipakai hanya untuk tampilan cadangan kalau belum ada koordinat */
  pickupLabel?: string;
  /**
   * Garis rute jalan yang sebenarnya (dari layanan rute, mis. Google Directions/OSRM).
   * Kalau kosong, tidak ada garis yang digambar.
   */
  routeCoordinates?: Coordinate[];
  /** Tujuan saat ini. "dropoff" = peta fokus ke posisi driver + rumah customer (tanpa pasar). */
  target?: "pickup" | "dropoff";
};

// Tanda titik antar berisi angka urutan pengantaran
function NumberedMarker({ coordinate, number, title, description }: {
  coordinate: Coordinate;
  number: number;
  title: string;
  description: string;
}) {
  // Marker custom perlu dirender ulang sekali agar angkanya muncul, lalu dimatikan demi performa
  const [track, setTrack] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setTrack(false), 500);
    return () => clearTimeout(t);
  }, []);

  return (
    <Marker
      coordinate={coordinate}
      title={title}
      description={description}
      anchor={{ x: 0.5, y: 0.5 }}
      tracksViewChanges={track}
    >
      <View style={styles.numberBubble}>
        <Text style={styles.numberText}>{number}</Text>
      </View>
    </Marker>
  );
}

export default function OrderMap({ orders = [], pickupLabel, routeCoordinates, target = "pickup" }: Props) {
  const mapRef = useRef<MapView>(null);
  const { height } = useWindowDimensions();
  const gpsStatus = useDriverStore((state) => state.gpsStatus);

  // Posisi driver diambil dari GPS HP (bukan alamat yang diketik)
  const [driverPos, setDriverPos] = useState<Coordinate | null>(null);
  useEffect(() => {
    if (gpsStatus !== "ready") return;
    let cancelled = false;
    Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
      .then(({ coords }) => {
        if (!cancelled) setDriverPos({ latitude: coords.latitude, longitude: coords.longitude });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [gpsStatus]);

  const pickup = orders.find((order) => order.pickup.coordinate)?.pickup;
  const dropoffs = orders.filter((order) => order.dropoff.coordinate);

  // Semua titik yang harus terlihat di peta
  const points: Coordinate[] = [
    ...(driverPos ? [driverPos] : []),
    ...(pickup?.coordinate && target === "pickup" ? [pickup.coordinate] : []),
    ...dropoffs.map((order) => order.dropoff.coordinate as Coordinate),
    ...(routeCoordinates ?? []),
  ];
  const pointsKey = points.map((p) => `${p.latitude},${p.longitude}`).join("|");

  const fit = () => {
    if (points.length === 0) return;
    // Sisakan ruang di bawah karena sebagian peta tertutup sheet
    mapRef.current?.fitToCoordinates(points, {
      edgePadding: { top: 60, right: 50, bottom: height * 0.45, left: 50 },
      animated: true,
    });
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(fit, [pointsKey, height]);

  // Belum ada koordinat: tampilan cadangan
  if (!pickup?.coordinate) {
    return (
      <View style={styles.fallback} accessibilityLabel="Peta rute pesanan">
        <MaterialCommunityIcons name="map-marker-off-outline" size={36} color={colors.textMuted} />
        <Text style={styles.fallbackText}>
          {pickupLabel ? `${pickupLabel}\n` : ""}Koordinat pesanan belum tersedia
        </Text>
      </View>
    );
  }

  return (
    <MapView
      ref={mapRef}
      style={styles.map}
      initialRegion={{
        ...pickup.coordinate,
        latitudeDelta: 0.03,
        longitudeDelta: 0.03,
      }}
      onMapReady={fit}
      showsUserLocation={gpsStatus === "ready"}
      toolbarEnabled={false}
      accessibilityLabel="Peta rute pesanan"
    >
      <Marker
        coordinate={pickup.coordinate}
        title={pickup.name}
        description={pickup.address}
        pinColor={colors.primaryDark}
      />

      {dropoffs.map((order) => (
        <NumberedMarker
          key={order.id}
          coordinate={order.dropoff.coordinate as Coordinate}
          number={order.sequence}
          title={orders.length > 1 ? `Pesanan ${order.sequence}: ${order.dropoff.name}` : order.dropoff.name}
          description={order.dropoff.address}
        />
      ))}

      {routeCoordinates && routeCoordinates.length > 1 ? (
        <Polyline coordinates={routeCoordinates} strokeColor={colors.primaryDark} strokeWidth={5} />
      ) : null}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1 },
  numberBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.danger,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  numberText: { fontFamily: fonts.bold, fontSize: 14, color: colors.white },
  fallback: { flex: 1, backgroundColor: "#dde6ee", alignItems: "center", justifyContent: "center", gap: 6, paddingHorizontal: 24 },
  fallbackText: { fontFamily: fonts.regular, fontSize: 11, color: colors.textSecondary, textAlign: "center" },
});
