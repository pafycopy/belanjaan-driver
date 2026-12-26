import LegalDocument from "../../components/common/LegalDocument";
import { TERMS_INTRO, TERMS_SECTIONS, TERMS_UPDATED_AT } from "../../constants/termsAndConditions";

export default function TermsScreen() {
  return (
    <LegalDocument
      title="Syarat & Ketentuan"
      updatedAt={TERMS_UPDATED_AT}
      intro={TERMS_INTRO}
      sections={TERMS_SECTIONS}
    />
  );
}
