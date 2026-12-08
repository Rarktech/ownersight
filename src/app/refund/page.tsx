import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { RefundContent } from "@/components/LegalContent";

export const metadata: Metadata = { title: "Audit Refund Policy | OwnerSight" };

export default function Page() {
  return (
    <LegalPage title="Audit Refund Policy">
      <RefundContent />
    </LegalPage>
  );
}
