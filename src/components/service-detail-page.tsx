"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Clock,
  CurrencyCircleDollar,
  CheckCircle,
  Stethoscope,
  Sparkle,
  Heart,
  Flower,
  ArrowLeft,
} from "@phosphor-icons/react";
import type { SERVICES as ServicesType } from "@/lib/constants";
import { SITE } from "@/lib/constants";

type Service = (typeof ServicesType)[number];

const serviceIcons: Record<string, React.ComponentType<any>> = {
  Stethoscope,
  Sparkle,
  Heart,
  Flower,
};

export default function ServiceDetailPage({ service }: { service: Service }) {
  const reduce = useReducedMotion();
  const Icon = serviceIcons[service.icon] || Stethoscope;

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[60dvh] items-center overflow-hidden pt-24 pb-16">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-[-10%] top-[-10%] h-[400px] w-[400px] rounded-full bg-brand-50/60 blur-[100px]" />
        </div>

        <div className="mx-auto w-full max-w-[1400px] px-6 md:px-8">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <Link
              href="/layanan"
              className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-brand-700"
            >
              <ArrowLeft size={14} weight="bold" />
              Semua Layanan
            </Link>

            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-600">
              <Icon size={28} weight="duotone" />
            </div>

            <h1 className="text-4xl font-semibold tracking-tighter text-brand-900 md:text-5xl">
              {service.title}
            </h1>
            <p className="mt-4 max-w-[55ch] text-lg leading-relaxed text-muted-foreground">
              {service.longDescription}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <Clock size={16} weight="duotone" className="text-brand-500" />
                {service.duration}
              </span>
              <span className="flex items-center gap-2">
                <CurrencyCircleDollar size={16} weight="duotone" className="text-brand-500" />
                {service.priceRange}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Service Features */}
      <section className="mx-auto max-w-[1400px] px-6 py-24 md:px-8 md:py-32">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16"
        >
          <h2 className="text-3xl font-semibold tracking-tight text-brand-900 md:text-4xl">
            Daftar Treatment
          </h2>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2">
          {service.features.map((feature, i) => (
            <motion.div
              key={feature.name}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.5,
                delay: i * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex items-start gap-4 rounded-[1.5rem] border border-brand-200/40 bg-white p-6 transition-colors hover:border-brand-200/80"
            >
              <CheckCircle size={20} weight="duotone" className="mt-0.5 shrink-0 text-brand-500" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-medium text-brand-900">{feature.name}</h3>
                  <span className="shrink-0 text-sm font-medium text-brand-600">{feature.price}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{feature.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-900 py-24 md:py-32">
        <div className="mx-auto max-w-[800px] px-6 text-center md:px-8">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <h2 className="text-3xl font-semibold tracking-tight text-brand-50 md:text-4xl">
              Booking {service.title} Sekarang
            </h2>
            <p className="mx-auto mt-4 max-w-[52ch] leading-relaxed text-brand-200">
              Jadwalkan sesi treatment Anda dan dapatkan pengalaman premium di Bomeka.
            </p>
            <div className="mt-8">
              <Link
                href="/appointment"
                className="group inline-flex items-center gap-2 rounded-full bg-brand-50 px-6 py-3 text-sm font-medium text-brand-900 transition-all duration-300 hover:bg-white active:scale-[0.98]"
              >
                Booking Sekarang
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-200/50 transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight size={14} weight="bold" />
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
