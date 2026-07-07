"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Newspaper, ArrowLeft, CalendarBlank, Image as ImageIcon } from "@phosphor-icons/react";

type NewsDetail = {
  id: string;
  slug: string | null;
  title: string;
  excerpt: string | null;
  content: string | null;
  image_url: string | null;
  published_at: string;
};

export default function NewsDetailPage({ id }: { id: string }) {
  const [item, setItem] = useState<NewsDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`/api/news/${id}`)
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
          <Newspaper size={48} weight="duotone" className="mb-4 text-brand-200" />
          <p className="text-lg font-medium">Berita tidak ditemukan</p>
          <Link href="/news" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700">
            <ArrowLeft size={14} weight="bold" />
            Kembali ke daftar berita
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
          href="/news"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 transition-colors"
        >
          <ArrowLeft size={14} weight="bold" />
          Semua berita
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
        <div className="mb-6 flex items-center gap-3 text-sm text-brand-400">
          <CalendarBlank size={14} weight="bold" />
          {new Date(item.published_at).toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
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
          <div className="mt-8 prose prose-brand max-w-none text-muted-foreground leading-relaxed whitespace-pre-line">
            {item.content}
          </div>
        )}

        {/* Divider */}
        <div className="mt-16 border-t border-brand-200/40 pt-8">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 transition-colors"
          >
            <ArrowLeft size={14} weight="bold" />
            Kembali ke daftar berita
          </Link>
        </div>
      </div>
    </article>
  );
}
