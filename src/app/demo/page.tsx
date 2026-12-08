import type { Metadata } from "next";
import DemoDashboard from "@/components/demo/DemoDashboard";

export const metadata: Metadata = {
  title: "Owner Dashboard | OwnerSight",
  description:
    "See what an OwnerSight dashboard looks like: live revenue, bank matching, stock, staff, alerts and customer follow-ups.",
};

export default function DemoPage() {
  return <DemoDashboard />;
}
