import type { Metadata } from "next";
import NewsListPage from "@/components/news-list-page";

export const metadata: Metadata = {
  title: "News & Events",
  description: "Berita dan event terbaru dari Bomeka — klinik & wellness premium.",
};

export default function NewsRoute() {
  return <NewsListPage />;
}
