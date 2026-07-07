import type { Metadata } from "next";
import ServicesPage from "@/components/services-page";

export const metadata: Metadata = {
  title: "Manajemen Service",
  robots: "noindex, nofollow",
};

export default function Page() {
  return <ServicesPage />;
}
