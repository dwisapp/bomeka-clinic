import type { Metadata } from "next";
import { notFound } from "next/navigation";
import NewsDetailPage from "@/components/news-detail-page";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/news/${id}`, { cache: "no-store" });
    const json = await res.json();
    if (json.error) return { title: "Berita Tidak Ditemukan" };
    return {
      title: json.data.title,
      description: json.data.excerpt || "",
      openGraph: {
        title: `${json.data.title} | Bomeka`,
        description: json.data.excerpt || "",
        images: json.data.image_url ? [json.data.image_url] : [],
      },
    };
  } catch {
    return { title: "Berita" };
  }
}

export default async function NewsDetailRoute({ params }: Props) {
  const { id } = await params;
  if (!id) notFound();
  return <NewsDetailPage id={id} />;
}
