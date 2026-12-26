import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { colors } from "../../constants/colors";
import type { LegalSection } from "../../constants/termsAndConditions";
import { fonts } from "../../constants/typography";

type Props = {
  title: string;
  updatedAt: string;
  intro?: string;
  sections: LegalSection[];
};

// Halaman dokumen teks (Syarat & Ketentuan, nanti juga Kebijakan Privasi, dll.):
// header hijau + judul + bagian bernomor berisi paragraf dan poin.
export default function LegalDocument({ title, updatedAt, intro, sections }: Props) {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          style={styles.backButton}
        >
          <MaterialCommunityIcons name="chevron-left" size={27} color={colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.introCard}>
          <View style={styles.updatedRow}>
            <MaterialCommunityIcons name="file-document-outline" size={14} color={colors.primaryDark} />
            <Text style={styles.updatedText}>Terakhir diperbarui: {updatedAt}</Text>
          </View>
          {intro ? <Text style={styles.intro}>{intro}</Text> : null}
        </View>

        {sections.map((section, index) => (
          <View key={section.title} style={styles.section}>
            <View style={styles.sectionHead}>
              <View style={styles.number}>
                <Text style={styles.numberText}>{index + 1}</Text>
              </View>
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>

            {section.paragraphs?.map((text) => (
              <Text key={text} style={styles.paragraph}>
                {text}
              </Text>
            ))}

            {section.bullets?.map((text) => (
              <View key={text} style={styles.bulletRow}>
                <View style={styles.bullet} />
                <Text style={styles.bulletText}>{text}</Text>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { minHeight: 82, paddingTop: 32, paddingBottom: 4, backgroundColor: colors.primary, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12 },
  backButton: { width: 32, alignItems: "flex-start", justifyContent: "center" },
  headerTitle: { color: colors.white, fontFamily: fonts.medium, fontSize: 14 },
  headerSpacer: { width: 32 },
  content: { paddingHorizontal: 12, paddingTop: 14, paddingBottom: 28, gap: 10 },

  introCard: { backgroundColor: colors.incomeTint, borderRadius: 12, padding: 12, gap: 8 },
  updatedRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  updatedText: { fontFamily: fonts.semiBold, fontSize: 10, color: colors.primaryDark },
  intro: { fontFamily: fonts.regular, fontSize: 11, color: colors.textSecondary, lineHeight: 17 },

  section: { backgroundColor: colors.white, borderRadius: 12, padding: 12, gap: 8 },
  sectionHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  number: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center" },
  numberText: { fontFamily: fonts.bold, fontSize: 11, color: colors.white },
  sectionTitle: { flex: 1, fontFamily: fonts.semiBold, fontSize: 12.5, color: colors.textPrimary },
  paragraph: { fontFamily: fonts.regular, fontSize: 11, color: colors.textSecondary, lineHeight: 17 },
  bulletRow: { flexDirection: "row", alignItems: "flex-start", gap: 8, paddingRight: 4 },
  bullet: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.primaryDark, marginTop: 7 },
  bulletText: { flex: 1, fontFamily: fonts.regular, fontSize: 11, color: colors.textSecondary, lineHeight: 17 },
});
