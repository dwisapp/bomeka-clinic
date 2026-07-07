import type { Metadata } from "next";
import AppointmentsPage from "@/components/appointments-manage-page";

export const metadata: Metadata = {
  title: "Appointment",
  robots: "noindex, nofollow",
};

export default function Page() {
  return <AppointmentsPage />;
}
