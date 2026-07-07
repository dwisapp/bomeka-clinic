import type { Metadata } from "next";
import EventsListPage from "@/components/events-list-page";

export const metadata: Metadata = {
  title: "Events",
  description: "Acara dan event mendatang dari Bomeka — klinik & wellness premium.",
};

export default function EventsRoute() {
  return <EventsListPage />;
}
