"use client";

import dynamic from "next/dynamic";

const DashboardPage = dynamic(() => import("@/components/dashboard-page"), {
  ssr: false,
});

export function DashboardPageWrapper() {
  return <DashboardPage />;
}
