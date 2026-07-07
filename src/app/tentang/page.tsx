import type { Metadata } from "next";
import TentangPage from "@/components/tentang-page";

export const metadata: Metadata = {
  title: "Tentang",
  description: "Mengenal Bomeka — klinik dan wellness premium dengan tim medis profesional dan fasilitas modern.",
};

export default function Page() {
  return <TentangPage />;
}
