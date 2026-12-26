import { useRouter } from "expo-router";
import ActiveOrderView from "../../../components/pesanan/ActiveOrderView";
import { useActiveOrderStore } from "../../../store/activeOrderStore";

// Layar pesanan yang baru diterima: driver menuju toko untuk mengambil pesanan.
export default function ActiveOrderScreen() {
  const router = useRouter();
  const orders = useActiveOrderStore((state) => state.orders);

  return (
    <ActiveOrderView
      title="Pesanan Masuk"
      routeTarget="pickup"
      buttonLabel="Ambil Pesanan"
      // Nanti: ubah status pesanan menjadi "sudah diambil" (dari backend)
      onPrimaryPress={() => {
        if (orders.length === 1) {
          // Pesanan tunggal (bukan double order): langsung ke upload bukti, tidak
          // perlu lewat Daftar Pesanan dulu.
          router.push(`/bukti-pesanan/${orders[0].id}`);
        } else {
          router.push("/daftar-pesanan");
        }
      }}
    />
  );
}
