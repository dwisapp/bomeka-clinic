import type { Metadata } from "next";
import { DashboardPageWrapper } from "@/components/dashboard-page-wrapper";

export const metadata: Metadata = {
  title: "Dashboard Admin",
  robots: "noindex, nofollow",
};

export default function Page() {
  return <DashboardPageWrapper />;
}
