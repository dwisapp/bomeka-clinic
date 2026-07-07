import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EventDetailPage from "@/components/event-detail-page";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/events/${id}`, { cache: "no-store" });
    const json = await res.json();
    if (json.error) return { title: "Event Tidak Ditemukan" };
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
    return { title: "Event" };
  }
}

export default async function EventDetailRoute({ params }: Props) {
  const { id } = await params;
  if (!id) notFound();
  return <EventDetailPage id={id} />;
}
