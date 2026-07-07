import { SERVICES } from "@/lib/constants";
import { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = {
  title: "Layanan",
  description: "Jelajahi empat pilar layanan Bomeka — dari klinik umum hingga body spa dan wellness premium.",
};

export default function LayananListPage() {
  return (
    <section className="mx-auto max-w-[1400px] px-6 pt-24 pb-16 md:px-8">
      <div className="py-16 md:py-24">
        <h1 className="text-4xl font-semibold tracking-tight text-brand-900 md:text-5xl">
          Layanan Kami
        </h1>
        <p className="mt-4 max-w-[55ch] text-lg leading-relaxed text-muted-foreground">
          Empat pilar layanan premium dalam satu tempat — dari konsultasi medis hingga perawatan relaksasi.
        </p>
      </div>

      <div className="grid gap-6 pb-24 md:grid-cols-2">
        {SERVICES.map((service) => (
          <Link
            key={service.slug}
            href={`/layanan/${service.slug}`}
            className="group block rounded-[2rem] border border-brand-200/40 bg-white p-8 transition-colors hover:border-brand-200/80"
          >
            <h2 className="text-xl font-semibold tracking-tight text-brand-900">
              {service.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {service.subtitle}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground line-clamp-2">
              {service.description}
            </p>
            <div className="mt-6 flex items-center gap-2 text-sm font-medium text-brand-600 group-hover:text-brand-700">
              <span>Lihat detail</span>
              <ArrowRight size={14} weight="bold" className="transition-transform duration-300 group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
