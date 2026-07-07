import type { Metadata } from "next";
import KontakPage from "@/components/kontak-page";

export const metadata: Metadata = {
  title: "Kontak",
  description: "Hubungi Bomeka — kunjungi klinik kami di Jakarta Selatan atau booking melalui WhatsApp dan telepon.",
};

export default function Page() {
  return <KontakPage />;
}
