import type { Metadata } from "next";
import PromosPage from "@/components/promos-page";
export const metadata: Metadata = { title: "Banner Promo", robots: "noindex, nofollow" };
export default function Page() { return <PromosPage />; }
