"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, useReducedMotion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  CheckCircle,
  Star,
  Users,
  CalendarCheck,
  FirstAid,
  CaretDown,
  Buildings,
  Clock,
  ShieldCheck,
  Gift,
  Newspaper,
} from "@phosphor-icons/react";
import { SERVICES, TESTIMONIALS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const CATEGORY_SLUGS: Record<string, string> = {
  "klinik-umum": "klinik-umum",
  "klinik-estetik": "klinik-estetik",
  "mommy-baby-spa": "mommy-baby-spa",
  "body-spa-wellness": "body-spa-wellness",
};

type HeroSlide = {
  id: string;
  title: string;
  description: string;
  image_url: string;
  active: boolean;
  sort_order: number;
};

type PromoBanner = {
  id: string;
  title: string;
  image_url: string;
  link_url: string | null;
  active: boolean;
};

type ServiceCategory = {
  id: string;
  category: string;
  title: string;
  subtitle: string | null;
  image_url: string | null;
  active: boolean;
};

type NewsItem = {
  id: string;
  slug: string | null;
  title: string;
  excerpt: string | null;
  image_url: string | null;
  published_at: string;
  active: boolean;
};

type ApiResponse<T> = {
  data?: T;
  error?: string;
};

const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: "default",
    title: "Kesehatan Anda, di Tangan Para Ahli Terbaik.",
    description: "Klinik umum, estetik, mommy & baby spa, hingga body spa dan wellness — semuanya hadir dengan standar premium untuk Anda dan keluarga.",
    image_url: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=2400&q=85",
    active: true,
    sort_order: 0,
  },
];

export default function HomePage() {
  const reduce = useReducedMotion();
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [currentHeroSlide, setCurrentHeroSlide] = useState(0);
  const [promos, setPromos] = useState<PromoBanner[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const visibleHeroSlides = heroSlides.length > 0 ? heroSlides : DEFAULT_HERO_SLIDES;
  const activeHero = visibleHeroSlides[currentHeroSlide] || visibleHeroSlides[0];

  useEffect(() => {
    const t = Date.now();
    fetch(`/api/admin/hero-slides?_t=${t}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j: ApiResponse<HeroSlide[]>) => {
        if (!j.error) {
          setHeroSlides((j.data || []).filter((slide: HeroSlide) => slide.active));
          setCurrentHeroSlide(0);
        }
      })
      .catch(() => {});
    fetch(`/api/admin/promos?_t=${t}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j: ApiResponse<PromoBanner[]>) => { if (!j.error) setPromos((j.data || []).filter((p) => p.active)); })
      .catch(() => {});
    fetch(`/api/admin/service-categories?_t=${t}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j: ApiResponse<ServiceCategory[]>) => {
        if (!j.error && j.data) {
          setCategories(j.data.filter((c) => c.active));
        }
      })
      .catch(() => {});
    fetch(`/api/admin/news?_t=${t}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j: ApiResponse<NewsItem[]>) => { if (!j.error) setNews((j.data || []).filter((n) => n.active)); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (visibleHeroSlides.length <= 1) return;
    const interval = window.setInterval(() => {
      setCurrentHeroSlide((current) => (current + 1) % visibleHeroSlides.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [visibleHeroSlides.length]);

  return (
    <>
      {/* ══════════════════════════════════════════════
          SECTION: HERO — Full-bleed image
          Layout family: Image-led hero
          ══════════════════════════════════════════════ */}
      <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-brand-950 px-6 pt-32 pb-20 text-white md:px-8 md:pt-36">
        <div className="absolute inset-0 -z-20">
          {visibleHeroSlides.map((slide, index) => (
            <img
              key={slide.id}
              src={slide.image_url}
              alt={slide.title}
              className={cn(
                "absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
                index === currentHeroSlide ? "opacity-100" : "opacity-0"
              )}
              loading={index === 0 ? "eager" : "lazy"}
            />
          ))}
        </div>
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(8,18,21,0.88)_0%,rgba(8,18,21,0.72)_38%,rgba(8,18,21,0.24)_72%,rgba(8,18,21,0.1)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-t from-brand-950/70 to-transparent" />

        <div className="mx-auto w-full max-w-[1400px]">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-[720px]"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeHero.id}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <h1 className="max-w-[760px] whitespace-pre-line text-4xl font-semibold tracking-normal text-white sm:text-5xl md:text-6xl lg:text-7xl">
                  {activeHero.title}
                </h1>

                <p className="mt-6 max-w-[52ch] whitespace-pre-line text-base leading-relaxed text-white/78 md:text-lg">
                  {activeHero.description}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/appointment"
                className="group inline-flex items-center gap-2 rounded-full bg-brand-700 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-brand-950/20 transition-all duration-300 hover:bg-brand-600 active:scale-[0.98]"
              >
                Booking Sekarang
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/18 transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight size={14} weight="bold" />
                </span>
              </Link>
              <Link
                href="/layanan"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-medium text-white backdrop-blur-md transition-all duration-300 hover:bg-white/18 active:scale-[0.98]"
              >
                Lihat Layanan
              </Link>
            </div>
          </motion.div>
        </div>

        {visibleHeroSlides.length > 1 && (
          <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
            {visibleHeroSlides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Tampilkan slide ${index + 1}`}
                onClick={() => setCurrentHeroSlide(index)}
                className={cn(
                  "h-2.5 rounded-full transition-all duration-300",
                  index === currentHeroSlide ? "w-8 bg-white" : "w-2.5 bg-white/45 hover:bg-white/70"
                )}
              />
            ))}
          </div>
        )}
      </section>

      {/* ══════════════════════════════════════════════
          SECTION: STATS STRIP — Trust metrics
          Layout family: Metric counters (from ClinicHub)
          ══════════════════════════════════════════════ */}
      <section className="mx-auto max-w-[1400px] px-6 py-12 md:px-8 md:py-16">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-2 gap-6 rounded-[2.5rem] border border-brand-200/40 bg-white p-8 md:grid-cols-4 md:p-12"
        >
          {[
            { value: "8+", label: "Tahun melayani keluarga", icon: Buildings },
            { value: "12K+", label: "Pasien setiap tahun", icon: Users },
            { value: "4.8", label: "Rating kepuasan pasien", icon: Star },
            { value: "20+", label: "Dokter & terapis ahli", icon: ShieldCheck },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <stat.icon size={22} weight="duotone" className="mx-auto mb-2 text-brand-400" />
              <p className="text-3xl font-semibold tracking-tight text-brand-900 md:text-4xl">
                {stat.value}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════════
          SECTION: PROMO BANNERS — 3-column full-image grid
          Layout family: Grid cards (3 cols)
          ══════════════════════════════════════════════ */}
      {promos.length > 0 && (
        <section className="mx-auto max-w-[1400px] px-6 pb-24 md:px-8 md:pb-32">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mb-12 flex items-start gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-600">
                <Gift size={28} weight="duotone" />
              </div>
              <div>
                <h2 className="text-3xl font-semibold tracking-tight text-brand-900 md:text-4xl">Promo Spesial</h2>
                <p className="mt-2 text-base text-muted-foreground md:text-lg">Penawaran terbaik untuk perawatan Anda</p>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
            {promos.slice(0, 3).map((promo, i) => (
              <motion.div
                key={promo.id}
                initial={reduce ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link
                  href={promo.link_url || "/appointment"}
                  className="group relative block overflow-hidden rounded-[2rem]"
                >
                  <img
                    src={promo.image_url}
                    alt={promo.title}
                    className="w-full h-auto transition-transform duration-700 group-hover:scale-[1.02]"
                    loading="lazy"
                  />
                  <div className="absolute bottom-4 left-4 right-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/80 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm transition-colors group-hover:bg-black">
                      Booking Sekarang
                      <ArrowRight size={14} weight="bold" className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════
          SECTION: BENTO GRID — 4 Services
          Layout family: Asymmetrical Bento
          ══════════════════════════════════════════════ */}
      <section className="mx-auto max-w-[1400px] px-6 py-24 md:px-8 md:py-32">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16"
        >
          <span className="inline-flex rounded-full border border-brand-200 bg-white/60 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-brand-600">
            Keahlian Kami
          </span>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-brand-900 md:text-4xl">
            Layanan untuk Setiap Kebutuhan
          </h2>
          <p className="mt-3 max-w-[55ch] text-muted-foreground">
            Dari konsultasi medis hingga perawatan relaksasi premium — semua dalam satu tempat.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
         {categories.length === 0
           ? // Fallback hardcoded
             SERVICES.map((service, i) => (
               <motion.div
                 key={service.slug}
                 initial={reduce ? false : { opacity: 0, y: 24 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true, amount: 0.2 }}
                 transition={{ duration: 0.5, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
               >
                 <Link href={`/layanan/${service.slug}`} className="group relative block overflow-hidden rounded-[2rem]">
                   <img
                     src={`https://picsum.photos/seed/bomeka-${service.slug}/600/800`}
                     alt={service.title}
                     className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                     loading="lazy"
                   />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                   <div className="absolute bottom-0 left-0 right-0 p-5">
                     <h3 className="text-lg font-semibold text-white">{service.title}</h3>
                     <p className="mt-1 text-sm text-white/70 line-clamp-2">{service.subtitle}</p>
                   </div>
                 </Link>
               </motion.div>
             ))
           : categories.map((cat, i) => {
               const slug = CATEGORY_SLUGS[cat.category] || cat.category;
               return (
                 <motion.div
                   key={cat.id}
                   initial={reduce ? false : { opacity: 0, y: 24 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   viewport={{ once: true, amount: 0.2 }}
                   transition={{ duration: 0.5, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                 >
                   <Link href={`/layanan/${slug}`} className="group relative block overflow-hidden rounded-[2rem]">
                     <img
                       src={cat.image_url || `https://picsum.photos/seed/bomeka-${slug}/600/800`}
                       alt={cat.title}
                       className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                       loading="lazy"
                     />
                     <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                     <div className="absolute bottom-0 left-0 right-0 p-5">
                       <h3 className="text-lg font-semibold text-white">{cat.title}</h3>
                       <p className="mt-1 text-sm text-white/70 line-clamp-2">{cat.subtitle || ""}</p>
                     </div>
                   </Link>
                 </motion.div>
               );
             })}
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          SECTION: HOW IT WORKS — 3-step process
          Layout family: Horizontal step cards (from ClinicHub)
          ══════════════════════════════════════════════ */}
      <section className="bg-brand-50/40 py-24 md:py-32">
        <div className="mx-auto max-w-[1400px] px-6 md:px-8">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mb-16"
          >
            <h2 className="text-3xl font-semibold tracking-tight text-brand-900 md:text-4xl">
              Cara Mudah Memulai
            </h2>
            <p className="mt-3 max-w-[50ch] text-muted-foreground">
              Tiga langkah sederhana menuju kesehatan dan kesejahteraan Anda.
            </p>
          </motion.div>

          <div className="relative grid gap-8 md:grid-cols-3">
            {/* Connector line (desktop only) */}
            <div className="absolute top-14 left-[18%] right-[18%] hidden h-[2px] bg-brand-200 md:block" />

            {[
              {
                step: "01",
                title: "Booking Online",
                desc: "Pilih spesialis dan layanan yang Anda butuhkan, lalu pilih waktu yang sesuai langsung dari website kami.",
                icon: CalendarCheck,
              },
              {
                step: "02",
                title: "Kunjungi Klinik",
                desc: "Datang sesuai jadwal, check-in, dan dapatkan perawatan dari dokter atau terapis profesional kami.",
                icon: FirstAid,
              },
              {
                step: "03",
                title: "Perawatan Berkelanjutan",
                desc: "Kami terus memantau perkembangan Anda bahkan setelah treatment selesai, dengan follow-up yang terencana.",
                icon: Clock,
              },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={reduce ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex flex-col items-center text-center"
              >
                <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-700 text-white">
                  <item.icon size={24} weight="duotone" />
                </div>
                <p className="mt-5 text-xs font-medium uppercase tracking-[0.15em] text-brand-500">
                  Langkah {item.step}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-brand-900">{item.title}</h3>
                <p className="mt-3 max-w-[30ch] text-sm leading-relaxed text-muted-foreground">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          SECTION: WHY BOMEKA — 2-col grid with icons
          Layout family: Split feature grid
          ══════════════════════════════════════════════ */}
      <section className="mx-auto max-w-[1400px] px-6 py-24 md:px-8 md:py-32">
        <div className="grid items-center gap-16 md:grid-cols-2">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <h2 className="text-3xl font-semibold tracking-tight text-brand-900 md:text-4xl">
              Mengapa Bomeka?
            </h2>
            <p className="mt-4 max-w-[50ch] leading-relaxed text-muted-foreground">
              Kami menggabungkan layanan medis berkualitas dengan pengalaman spa premium — semuanya dalam satu lokasi yang dirancang untuk kenyamanan Anda.
            </p>

            <ul className="mt-10 space-y-6">
              {[
                { title: "Dokter & Terapis Berkualitas", desc: "Semua layanan ditangani oleh profesional bersertifikasi dengan pengalaman bertahun-tahun." },
                { title: "Fasilitas Modern & Higienis", desc: "Peralatan medis dan spa terkini dalam lingkungan yang steril dan nyaman." },
                { title: "Pelayanan Personal", desc: "Setiap pasien mendapatkan perhatian dan rencana perawatan yang disesuaikan." },
              ].map((item, i) => (
                <motion.li
                  key={item.title}
                  initial={reduce ? false : { opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="flex gap-4"
                >
                  <CheckCircle size={22} weight="duotone" className="mt-0.5 shrink-0 text-brand-500" />
                  <div>
                    <h3 className="font-medium text-brand-900">{item.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="rounded-[2.5rem] border border-brand-200/60 bg-white p-3">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[calc(2.5rem-0.75rem)]">
                <img
                  src="https://picsum.photos/seed/bomeka-clinic-room/800/600"
                  alt="Interior klinik Bomeka"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute inset-0 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          SECTION: NEWS & EVENTS — Grid cards
          Layout family: News cards grid
          ══════════════════════════════════════════════ */}
      <section className="bg-brand-50/40 py-24 md:py-32">
        <div className="mx-auto max-w-[1400px] px-6 md:px-8">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mb-12"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                <Newspaper size={20} weight="duotone" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-brand-900 md:text-3xl">News &amp; Events</h2>
                <p className="text-sm text-muted-foreground">Berita dan event terbaru dari Bomeka</p>
              </div>
            </div>
          </motion.div>

          {news.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Newspaper size={40} weight="duotone" className="mb-3 text-brand-200" />
              <p className="text-sm">Belum ada berita terbaru</p>
            </div>
          ) : (
            <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {news.slice(0, 4).map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={reduce ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    href={`/news/${item.slug || item.id}`}
                    className="group block overflow-hidden rounded-[2rem] bg-white border border-brand-200/40 transition-shadow hover:shadow-md"
                  >
                    <div className="aspect-[16/10] overflow-hidden">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" loading="lazy" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-brand-100 text-brand-300">
                          <Newspaper size={36} weight="duotone" />
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="font-semibold text-brand-900 line-clamp-2 group-hover:text-brand-700 transition-colors">{item.title}</h3>
                      {item.excerpt && <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{item.excerpt}</p>}
                      <p className="mt-3 text-xs text-brand-400">
                        {new Date(item.published_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Link
                href="/news"
                className="inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 transition-colors"
              >
                Lihat semua berita
                <ArrowRight size={14} weight="bold" />
              </Link>
            </div>
            </>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          SECTION: TESTIMONIALS — with stat highlight
          Layout family: Testimonial cards
          ══════════════════════════════════════════════ */}
      <section className="mx-auto max-w-[1400px] px-6 py-24 md:px-8 md:py-32">
        <div className="mb-16 grid gap-12 md:grid-cols-[1fr_2fr] md:items-end">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <h2 className="text-3xl font-semibold tracking-tight text-brand-900 md:text-4xl">
              Cerita Pasien
            </h2>
            <p className="mt-3 text-muted-foreground">
              Pengalaman nyata yang membuat kami terus melayani.
            </p>
            <div className="mt-6 flex items-center gap-4">
              <p className="text-4xl font-semibold tracking-tight text-brand-700">97%</p>
              <p className="max-w-[20ch] text-sm text-muted-foreground">
                Tingkat kepuasan pasien terhadap layanan kami
              </p>
            </div>
          </motion.div>

          <div className="grid gap-8 md:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <motion.blockquote
                key={t.name}
                initial={reduce ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col rounded-[2rem] border border-brand-200/40 bg-white p-8"
              >
                <div className="mb-4 flex gap-1">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} size={14} weight="fill" className="text-brand-400" />
                  ))}
                </div>
                <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="mt-6 flex items-center gap-3 border-t border-brand-100 pt-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <cite className="block text-sm font-medium not-italic text-brand-900">{t.name}</cite>
                    <span className="block text-xs text-muted-foreground">{t.role}</span>
                  </div>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          SECTION: FAQ — Accordion (from ClinicHub)
          Layout family: Accordion
          ══════════════════════════════════════════════ */}
      <section className="mx-auto max-w-[800px] px-6 py-24 md:px-8 md:py-32">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16"
        >
          <h2 className="text-3xl font-semibold tracking-tight text-brand-900 md:text-4xl">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="mt-3 text-muted-foreground">
            Semua yang perlu Anda ketahui tentang layanan kami.
          </p>
        </motion.div>

        <div className="space-y-3">
          {[
            { q: "Apakah saya bisa langsung datang tanpa booking?", a: "Kami menerima walk-in, namun sangat disarankan untuk booking terlebih dahulu agar Anda tidak menunggu lama dan mendapatkan slot yang diinginkan." },
            { q: "Bisakah saya booking untuk anggota keluarga lain?", a: "Tentu. Anda bisa membuat appointment untuk anggota keluarga lain melalui form booking kami. Cukup masukkan nama dan kontak mereka di form." },
            { q: "Apakah tersedia appointment di hari yang sama?", a: "Ya, kami menyediakan slot same-day appointment tergantung ketersediaan. Silakan cek jadwal real-time di halaman booking kami." },
            { q: "Berapa lama durasi konsultasi dokter?", a: "Durasi konsultasi dokter umum sekitar 30 menit. Untuk treatment estetik atau spa bervariasi antara 45-120 menit tergantung jenis layanan." },
            { q: "Apakah Bomeka menerima asuransi?", a: "Kami bekerja sama dengan beberapa provider asuransi. Silakan hubungi kami untuk informasi lebih lanjut mengenai coverage asuransi Anda." },
          ].map((faq, i) => (
            <FAQItem key={i} question={faq.q} answer={faq.a} index={i} reduce={reduce} />
          ))}
        </div>
      </section>

    </>
  );
}

function FAQItem({
  question,
  answer,
  index,
  reduce,
}: {
  question: string;
  answer: string;
  index: number;
  reduce: boolean | null;
}) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="overflow-hidden rounded-2xl border border-brand-200/40 bg-white"
    >
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-6 py-5 text-left"
      >
        <span className="pr-4 text-sm font-medium text-brand-900">{question}</span>
        <CaretDown
          size={16}
          weight="bold"
          className={cn("shrink-0 text-brand-400 transition-transform duration-300", open && "rotate-180")}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="px-6 pb-5 text-sm leading-relaxed text-muted-foreground">{answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
