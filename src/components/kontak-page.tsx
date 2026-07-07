"use client";

import { SITE } from "@/lib/constants";
import { motion, useReducedMotion } from "motion/react";
import {
  MapPin,
  Phone,
  Envelope,
  Clock,
  WhatsappLogo,
} from "@phosphor-icons/react";
import Link from "next/link";

export default function KontakPage() {
  const reduce = useReducedMotion();

  return (
    <section className="mx-auto max-w-[1400px] px-6 pt-24 pb-16 md:px-8">
      <div className="grid gap-16 py-16 md:grid-cols-2 md:py-24">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="inline-flex rounded-full border border-brand-200 bg-white/60 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-brand-600">
            Hubungi Kami
          </span>
          <h1 className="mt-6 text-4xl font-semibold tracking-tighter text-brand-900 md:text-5xl">
            Kontak
          </h1>
          <p className="mt-6 max-w-[55ch] leading-relaxed text-muted-foreground">
            Kunjungi klinik kami atau hubungi kami melalui berbagai saluran yang tersedia. Tim kami siap membantu Anda.
          </p>

          <div className="mt-10 space-y-6">
            {[
              { icon: MapPin, label: "Alamat", value: SITE.address },
              { icon: Phone, label: "Telepon", value: SITE.phone, href: `tel:${SITE.phone}` },
              { icon: Envelope, label: "Email", value: SITE.email, href: `mailto:${SITE.email}` },
              {
                icon: Clock,
                label: "Jam Operasional",
                value: "Senin - Sabtu: 08:00 - 20:00 WIB\nMinggu: 09:00 - 17:00 WIB",
              },
            ].map((item) => (
              <div key={item.label} className="flex gap-4">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                  <item.icon size={18} weight="duotone" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.15em] text-brand-500">
                    {item.label}
                  </p>
                  {"href" in item ? (
                    <Link href={item.href!} className="mt-1 block text-sm text-muted-foreground transition-colors hover:text-brand-700">
                      {item.value}
                    </Link>
                  ) : (
                    <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{item.value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Link
              href={`https://wa.me/${SITE.phone.replace(/[^0-9]/g, "")}`}
              target="_blank"
              className="group inline-flex items-center gap-2 rounded-full bg-brand-700 px-6 py-3 text-sm font-medium text-white transition-all duration-300 hover:bg-brand-800 active:scale-[0.98]"
            >
              <WhatsappLogo size={18} weight="duotone" />
              Chat via WhatsApp
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="rounded-[2.5rem] border border-brand-200/60 bg-brand-50/40 p-3">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[calc(2.5rem-0.75rem)] bg-brand-100">
              <img
                src="https://picsum.photos/seed/bomeka-maps-location/800/600"
                alt="Lokasi Bomeka"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <div className="pointer-events-none absolute inset-0 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="rounded-2xl bg-white/90 px-6 py-4 text-center shadow-sm backdrop-blur-md">
                  <p className="text-sm font-medium text-brand-900">Bomeka Clinic</p>
                  <p className="text-xs text-muted-foreground">{SITE.address}</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
