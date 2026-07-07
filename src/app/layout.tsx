import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { PublicShell } from "@/components/public-shell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Bomeka | Klinik & Wellness Premium",
    template: "%s | Bomeka",
  },
  description:
    "Klinik umum, klinik estetik, mommy & baby spa, serta body spa dan wellness dengan standar premium untuk Anda dan keluarga.",
  keywords: [
    "klinik umum",
    "klinik estetik",
    "mommy baby spa",
    "body spa",
    "wellness",
    "bomeka",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Bomeka",
    title: "Bomeka | Klinik & Wellness Premium",
    description:
      "Klinik umum, klinik estetik, mommy & baby spa, serta body spa dan wellness dengan standar premium untuk Anda dan keluarga.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-[100dvh] flex-col bg-background text-foreground">
        <PublicShell>{children}</PublicShell>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
