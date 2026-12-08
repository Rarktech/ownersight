import type { Metadata } from "next";
import DemoDashboard from "@/components/demo/DemoDashboard";

export const metadata: Metadata = {
  title: "Live Demo: Owner Dashboard | OwnerSight",
  description:
    "See what an OwnerSight dashboard looks like: live revenue, bank matching, stock, staff, alerts and customer follow-ups. Sample data only.",
};

export default function DemoPage() {
  return <DemoDashboard />;
}
