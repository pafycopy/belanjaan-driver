import LegalDocument from "../../components/common/LegalDocument";
import { PRIVACY_INTRO, PRIVACY_SECTIONS, PRIVACY_UPDATED_AT } from "../../constants/privacyPolicy";

export default function PrivacyScreen() {
  return (
    <LegalDocument title="Kebijakan Privasi" updatedAt={PRIVACY_UPDATED_AT} intro={PRIVACY_INTRO} sections={PRIVACY_SECTIONS} />
  );
}
