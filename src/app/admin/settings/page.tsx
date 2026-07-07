import type { Metadata } from "next";
import SettingsPage from "@/components/settings-page";

export const metadata: Metadata = { title: "Pengaturan", robots: "noindex, nofollow" };
export default function Page() { return <SettingsPage />; }
