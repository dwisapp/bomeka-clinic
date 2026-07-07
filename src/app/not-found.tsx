import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Halaman Tidak Ditemukan",
};

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center">
      <p className="text-6xl font-semibold tracking-tighter text-brand-300">404</p>
      <h1 className="mt-4 text-xl font-medium text-brand-900">Halaman Tidak Ditemukan</h1>
      <p className="mt-2 max-w-[40ch] text-sm text-muted-foreground">
        Maaf, halaman yang Anda cari tidak tersedia atau telah dipindahkan.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-brand-700 px-6 py-2.5 text-sm font-medium text-white transition-all duration-300 hover:bg-brand-800 active:scale-[0.98]"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
