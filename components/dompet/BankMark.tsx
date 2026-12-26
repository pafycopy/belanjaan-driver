import { StyleSheet, Text, View } from "react-native";
import { colors } from "../../constants/colors";
import type { Bank } from "../../constants/wallet";
import { fonts } from "../../constants/typography";

// Logo bank sementara: teks berwarna. Ganti dengan gambar logo kalau asetnya sudah ada.
export default function BankMark({ bank }: { bank: Bank }) {
  return (
    <View style={styles.box}>
      <Text style={[styles.text, { color: bank.color }]}>{bank.name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { minWidth: 42, alignItems: "flex-start", justifyContent: "center" },
  text: { fontFamily: fonts.extraBold, fontSize: 14, backgroundColor: colors.white },
});
