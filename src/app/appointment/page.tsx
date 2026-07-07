import type { Metadata } from "next";
import { AppointmentPageWrapper } from "@/components/appointment-page-wrapper";

export const metadata: Metadata = {
  title: "Booking Appointment",
  description: "Jadwalkan kunjungan Anda di Bomeka. Pilih layanan, tanggal, dan waktu yang sesuai.",
};

export default function Page() {
  return <AppointmentPageWrapper />;
}
