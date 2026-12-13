import { Image, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { fonts } from "../../constants/typography";

export const RED_DARK = "#b91c1c"; // tombol utama alur perbaikan
export const RED_BG = "#fee2e2";
export const RED_SOFT = "#fef2f2";
export const RED_BORDER = "#fecaca";

// Pill kecil merah "Perlu Revisi"
export function RevisionPill({ label = "Perlu Revisi" }: { label?: string }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.pillText}>{label}</Text>
    </View>
  );
}

// Kotak "CATATAN:" dari admin
export function RevisionNote({ text }: { text: string }) {
  return (
    <View style={styles.note}>
      <Text style={styles.noteLabel}>CATATAN:</Text>
      <Text style={styles.noteText}>“{text}”</Text>
    </View>
  );
}

type PreviousUploadProps = {
  uri: string | null;
  reason: string;
  fileName: string;
  onView: () => void;
};

// Foto lama yang ditolak
export function PreviousUpload({ uri, reason, fileName, onView }: PreviousUploadProps) {
  return (
    <View style={styles.previous}>
      <View style={styles.thumb}>
        {uri ? (
          <Image source={{ uri }} style={styles.thumbImage} />
        ) : (
          <MaterialCommunityIcons name="image-off-outline" size={18} color={colors.textMuted} />
        )}
      </View>
      <View style={styles.previousCopy}>
        <Text style={styles.previousReason} numberOfLines={1}>Ditolak: {reason}</Text>
        <Text style={styles.previousFile} numberOfLines={1}>{fileName}</Text>
      </View>
      <Pressable onPress={onView} hitSlop={8} accessibilityRole="button">
        <Text style={styles.viewLink}>Lihat</Text>
      </Pressable>
    </View>
  );
}

type UploadCardProps = {
  title: string;
  description: string;
  uri: string | null;
  error?: string;
  onCamera: () => void;
  onGallery: () => void;
};

// Kartu unggah foto: kamera atau galeri
export function RevisionUploadCard({ title, description, uri, error, onCamera, onGallery }: UploadCardProps) {
  return (
    <View style={[styles.upload, error ? styles.uploadError : null]}>
      {uri ? (
        <Image source={{ uri }} style={styles.preview} resizeMode="cover" />
      ) : (
        <View style={styles.uploadIcon}>
          <MaterialCommunityIcons name="camera-plus-outline" size={22} color={colors.primaryDark} />
        </View>
      )}
      <Text style={styles.uploadTitle}>{title}</Text>
      <Text style={styles.uploadDesc}>{description}</Text>

      <View style={styles.uploadButtons}>
        <Pressable
          style={({ pressed }) => [styles.cameraButton, pressed && styles.pressed]}
          onPress={onCamera}
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="camera-outline" size={14} color={colors.white} />
          <Text style={styles.cameraText}>{uri ? "Ambil Ulang" : "Buka Kamera"}</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.galleryButton, pressed && styles.pressed]}
          onPress={onGallery}
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="image-multiple-outline" size={14} color={colors.primaryDark} />
          <Text style={styles.galleryText}>Pilih Galeri</Text>
        </Pressable>
      </View>
      <Text style={styles.format}>Format JPG/PNG, maksimal 5 MB</Text>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

// Layar penuh untuk melihat foto
export function PhotoViewer({ uri, onClose }: { uri: string | null; onClose: () => void }) {
  return (
    <Modal visible={!!uri} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.viewer} onPress={onClose} accessibilityLabel="Tutup foto">
        {uri ? <Image source={{ uri }} style={styles.viewerImage} resizeMode="contain" /> : null}
        <View style={styles.viewerClose}>
          <MaterialCommunityIcons name="close" size={20} color={colors.white} />
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.85 },
  pill: { backgroundColor: RED_BG, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  pillText: { fontFamily: fonts.semiBold, fontSize: 8.5, color: colors.danger },

  note: { backgroundColor: RED_SOFT, borderWidth: 1, borderColor: RED_BORDER, borderRadius: 10, padding: 10, gap: 3 },
  noteLabel: { fontFamily: fonts.bold, fontSize: 9, letterSpacing: 0.4, color: colors.danger },
  noteText: { fontFamily: fonts.regular, fontSize: 10, lineHeight: 15, color: "#7f1d1d", fontStyle: "italic" },

  previous: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.white, borderRadius: 10, borderWidth: 1, borderColor: colors.divider, padding: 8 },
  thumb: { width: 38, height: 38, borderRadius: 8, backgroundColor: colors.neutralBg, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  thumbImage: { width: "100%", height: "100%" },
  previousCopy: { flex: 1, gap: 1 },
  previousReason: { fontFamily: fonts.semiBold, fontSize: 10, color: colors.danger },
  previousFile: { fontFamily: fonts.regular, fontSize: 9, color: colors.textMuted },
  viewLink: { fontFamily: fonts.semiBold, fontSize: 10, color: colors.primaryDark },

  upload: { alignItems: "center", gap: 6, backgroundColor: colors.incomeTint, borderRadius: 14, padding: 14 },
  uploadError: { borderWidth: 1, borderColor: colors.danger },
  uploadIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.successBg, alignItems: "center", justifyContent: "center" },
  preview: { width: "100%", height: 150, borderRadius: 10, backgroundColor: colors.neutralBg },
  uploadTitle: { fontFamily: fonts.bold, fontSize: 12, color: colors.textPrimary },
  uploadDesc: { fontFamily: fonts.regular, fontSize: 9.5, lineHeight: 14, color: colors.textSecondary, textAlign: "center" },
  uploadButtons: { flexDirection: "row", gap: 8, marginTop: 4, alignSelf: "stretch" },
  cameraButton: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, backgroundColor: colors.primaryDark, borderRadius: 10, paddingVertical: 10 },
  cameraText: { fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.white },
  galleryButton: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, backgroundColor: colors.white, borderRadius: 10, paddingVertical: 10 },
  galleryText: { fontFamily: fonts.semiBold, fontSize: 10.5, color: colors.primaryDark },
  format: { fontFamily: fonts.regular, fontSize: 8.5, color: colors.textMuted },
  errorText: { fontFamily: fonts.regular, fontSize: 9.5, color: colors.danger },

  viewer: { flex: 1, backgroundColor: "rgba(0,0,0,0.9)", alignItems: "center", justifyContent: "center" },
  viewerImage: { width: "100%", height: "80%" },
  viewerClose: { position: "absolute", top: 40, right: 16, width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
});
