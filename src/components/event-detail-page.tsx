"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { CalendarPlus, ArrowLeft, MapPin, Clock, Image as ImageIcon } from "@phosphor-icons/react";

type EventDetail = {
  id: string;
  slug: string | null;
  title: string;
  excerpt: string | null;
  content: string | null;
  image_url: string | null;
  event_date: string | null;
  event_time: string | null;
  location: string | null;
  published_at: string;
};

export default function EventDetailPage({ id }: { id: string }) {
  const [item, setItem] = useState<EventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`/api/events/${id}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.error) { setError(true); return; }
        setItem(json.data);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <section className="mx-auto max-w-[1400px] px-6 pt-24 pb-16 md:px-8">
        <div className="flex items-center justify-center py-24 text-muted-foreground">
          <p>Memuat...</p>
        </div>
      </section>
    );
  }

  if (error || !item) {
    return (
      <section className="mx-auto max-w-[1400px] px-6 pt-24 pb-16 md:px-8">
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
          <CalendarPlus size={48} weight="duotone" className="mb-4 text-brand-200" />
          <p className="text-lg font-medium">Event tidak ditemukan</p>
          <Link href="/events" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700">
            <ArrowLeft size={14} weight="bold" />
            Kembali ke daftar event
          </Link>
        </div>
      </section>
    );
  }

  return (
    <article className="mx-auto max-w-[1400px] px-6 pt-24 pb-16 md:px-8">
      <div className="mx-auto max-w-3xl">
        {/* Back link */}
        <Link
          href="/events"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 transition-colors"
        >
          <ArrowLeft size={14} weight="bold" />
          Semua event
        </Link>

        {/* Featured image */}
        <div className="mb-8 aspect-[21/9] overflow-hidden rounded-[2rem] bg-brand-50">
          {item.image_url ? (
            <img src={item.image_url} alt={item.title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-brand-300">
              <ImageIcon size={64} weight="duotone" />
            </div>
          )}
        </div>

        {/* Meta */}
        <div className="mb-6 flex flex-wrap items-center gap-4">
          {item.event_date && (
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-600">
              <CalendarPlus size={14} weight="bold" />
              {new Date(item.event_date).toLocaleDateString("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          )}
          {item.event_time && (
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-600">
              <Clock size={14} weight="bold" />
              {item.event_time.slice(0, 5)} WIB
            </span>
          )}
          {item.location && (
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-600">
              <MapPin size={14} weight="bold" />
              {item.location}
            </span>
          )}
        </div>

        {/* Title */}
        <h1 className="text-3xl font-semibold tracking-tight text-brand-900 md:text-4xl">
          {item.title}
        </h1>

        {/* Excerpt */}
        {item.excerpt && (
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            {item.excerpt}
          </p>
        )}

        {/* Content */}
        {item.content && (
          <div className="mt-8 whitespace-pre-line leading-relaxed text-muted-foreground">
            {item.content}
          </div>
        )}

        {/* Divider */}
        <div className="mt-16 border-t border-brand-200/40 pt-8">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 transition-colors"
          >
            <ArrowLeft size={14} weight="bold" />
            Kembali ke daftar event
          </Link>
        </div>
      </div>
    </article>
  );
}
