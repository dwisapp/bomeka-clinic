"use client";

import dynamic from "next/dynamic";

const AppointmentPage = dynamic(() => import("@/components/appointment-page"), {
  ssr: false,
});

export function AppointmentPageWrapper() {
  return <AppointmentPage />;
}
