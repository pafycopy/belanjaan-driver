import { useState } from "react";
import { useRouter } from "expo-router";
import ActiveOrderView from "../../components/pesanan/ActiveOrderView";
import { useActiveOrderStore } from "../../store/activeOrderStore";

// Setelah bukti foto dikonfirmasi. Dua tahap di layar yang sama:
// 1) sebelum "Antarkan Pesanan": tujuan masih toko (titik ambil hijau, titik antar abu-abu)
// 2) sesudahnya: tujuan rumah customer (titik antar di atas & hijau, titik ambil abu-abu)
export default function FinishOrderScreen() {
  const router = useRouter();
  const orders = useActiveOrderStore((state) => state.orders);
  const completedIds = useActiveOrderStore((state) => state.completedIds);
  const [delivering, setDelivering] = useState(false);

  // Menuju bukti serah terima pesanan pertama yang belum selesai diantar
  const finish = () => {
    const next = orders.find((order) => !completedIds[order.id]) ?? orders[0];
    if (next) router.push(`/serah-terima/${next.id}`);
  };

  if (!delivering) {
    return (
      <ActiveOrderView
        title="Selesaikan Pesanan"
        routeTarget="pickup"
        activeStop="pickup"
        buttonLabel="Antarkan Pesanan"
        showFare={false}
        showCancelNote={false}
        copyableCode
        // TODO: ubah status pesanan menjadi "sedang diantar" (dari backend)
        onPrimaryPress={() => setDelivering(true)}
      />
    );
  }

  return (
    <ActiveOrderView
      title="Selesaikan Pesanan"
      routeTarget="dropoff"
      activeStop="dropoff"
      dropoffFirst
      buttonLabel="Selesaikan Pesanan"
      buttonTone="green"
      showFare={false}
      showCancelNote={false}
      copyableCode
      onPrimaryPress={finish}
    />
  );
}
