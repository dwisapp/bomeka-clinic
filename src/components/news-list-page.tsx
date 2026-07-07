"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Newspaper, ArrowRight, Image as ImageIcon, CalendarBlank } from "@phosphor-icons/react";

type NewsItem = {
  id: string;
  slug: string | null;
  title: string;
  excerpt: string | null;
  image_url: string | null;
  published_at: string;
};

export default function NewsListPage() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/news")
      .then((res) => res.json())
      .then((json) => {
        if (!json.error) setItems(json.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="mx-auto max-w-[1400px] px-6 pt-24 pb-16 md:px-8">
      <div className="py-16 md:py-24">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-600">
            <Newspaper size={24} weight="duotone" />
          </div>
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-brand-900 md:text-5xl">
              News &amp; Events
            </h1>
            <p className="mt-2 text-lg leading-relaxed text-muted-foreground">
              Berita dan event terbaru dari Bomeka
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24 text-muted-foreground">
          <p>Memuat...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
          <Newspaper size={48} weight="duotone" className="mb-4 text-brand-200" />
          <p className="text-lg font-medium">Belum ada berita</p>
          <p className="mt-1 text-sm">Kunjungi kembali nanti untuk berita terbaru</p>
        </div>
      ) : (
        <div className="grid gap-6 pb-24 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/news/${item.slug || item.id}`}
              className="group block overflow-hidden rounded-[2rem] border border-brand-200/40 bg-white transition-shadow hover:shadow-md"
            >
              <div className="aspect-[16/10] overflow-hidden">
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-brand-100 text-brand-300">
                    <ImageIcon size={40} weight="duotone" />
                  </div>
                )}
              </div>
              <div className="p-6">
                <div className="mb-3 flex items-center gap-2 text-xs text-brand-400">
                  <CalendarBlank size={12} weight="bold" />
                  {new Date(item.published_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </div>
                <h2 className="text-lg font-semibold text-brand-900 line-clamp-2 group-hover:text-brand-700 transition-colors">
                  {item.title}
                </h2>
                {item.excerpt && (
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{item.excerpt}</p>
                )}
                <div className="mt-4 flex items-center gap-2 text-sm font-medium text-brand-600 group-hover:text-brand-700">
                  <span>Baca selengkapnya</span>
                  <ArrowRight size={14} weight="bold" className="transition-transform duration-300 group-hover:translate-x-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
