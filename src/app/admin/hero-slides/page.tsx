import type { Metadata } from "next";
import HeroSlidesPage from "@/components/hero-slides-page";

export const metadata: Metadata = { title: "Hero Slider", robots: "noindex, nofollow" };

export default function Page() {
  return <HeroSlidesPage />;
}
