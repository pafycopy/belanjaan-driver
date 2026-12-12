import { Alert } from "react-native";
import type * as ImagePicker from "expo-image-picker";

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME = ["image/jpeg", "image/jpg", "image/png"];

// Pastikan foto JPG/PNG dan tidak lebih dari 5 MB. Mengembalikan uri kalau lolos, null kalau ditolak
// (alasannya langsung ditampilkan ke pengguna).
export function acceptAsset(asset: ImagePicker.ImagePickerAsset): string | null {
  if (asset.mimeType && !ALLOWED_MIME.includes(asset.mimeType.toLowerCase())) {
    Alert.alert("Format tidak didukung", "Gunakan foto berformat JPG atau PNG.");
    return null;
  }
  if (asset.fileSize && asset.fileSize > MAX_PHOTO_BYTES) {
    Alert.alert("Ukuran terlalu besar", "Ukuran foto maksimal 5 MB.");
    return null;
  }
  return asset.uri;
}
