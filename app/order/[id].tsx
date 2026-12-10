import { useRouter } from "expo-router";
import ActiveOrderView from "../../components/ActiveOrderView";

// Layar pesanan yang baru diterima: driver menuju toko untuk mengambil pesanan.
export default function ActiveOrderScreen() {
  const router = useRouter();

  return (
    <ActiveOrderView
      title="Pesanan Masuk"
      routeTarget="pickup"
      buttonLabel="Ambil Pesanan"
      // Nanti: ubah status pesanan menjadi "sudah diambil" (dari backend)
      onPrimaryPress={() => router.push("/daftar-pesanan")}
    />
  );
}
