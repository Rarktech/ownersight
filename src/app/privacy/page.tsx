import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { PrivacyContent } from "@/components/LegalContent";

export const metadata: Metadata = { title: "Privacy Policy | OwnerSight" };

export default function Page() {
  return (
    <LegalPage title="Privacy Policy">
      <PrivacyContent />
    </LegalPage>
  );
}
