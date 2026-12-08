import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { TermsContent } from "@/components/LegalContent";

export const metadata: Metadata = { title: "Terms of Service | OwnerSight" };

export default function Page() {
  return (
    <LegalPage title="Terms of Service">
      <TermsContent />
    </LegalPage>
  );
}
