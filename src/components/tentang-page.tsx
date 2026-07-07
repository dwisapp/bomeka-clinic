"use client";

import { motion, useReducedMotion } from "motion/react";
import { TEAM, SITE } from "@/lib/constants";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";

export default function TentangPage() {
  const reduce = useReducedMotion();
  return (
    <>
      <section className="mx-auto max-w-[1400px] px-6 pt-24 pb-16 md:px-8">
        <div className="grid items-center gap-16 py-16 md:grid-cols-2 md:py-24">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="inline-flex rounded-full border border-brand-200 bg-white/60 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-brand-600">
              Cerita Kami
            </span>
            <h1 className="mt-6 text-4xl font-semibold tracking-tighter text-brand-900 md:text-5xl">
              Tentang Bomeka
            </h1>
            <p className="mt-6 max-w-[55ch] leading-relaxed text-muted-foreground">
              Bomeka hadir dari keyakinan sederhana: layanan kesehatan dan wellness seharusnya tidak terpisah. Kami menggabungkan klinik medis berkualitas dengan spa premium dalam satu lokasi yang dirancang untuk kenyamanan Anda dan keluarga.
            </p>
            <p className="mt-4 max-w-[55ch] leading-relaxed text-muted-foreground">
              Sejak 2018, kami telah melayani ribuan pasien dan pelanggan dengan standar tertinggi — dari konsultasi dokter umum hingga perawatan estetik, dari baby spa hingga wellness retreat.
            </p>
            <p className="mt-4 max-w-[55ch] leading-relaxed text-muted-foreground">
              Filosofi kami sederhana: setiap orang yang melangkah ke Bomeka harus keluar merasa lebih baik — secara fisik dan mental.
            </p>
          </motion.div>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="rounded-[2.5rem] border border-brand-200/60 bg-brand-50/40 p-3">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[calc(2.5rem-0.75rem)]">
                <img
                  src="https://picsum.photos/seed/bomeka-team-photo/800/1000"
                  alt="Tim Bomeka"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute inset-0 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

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
              Tim Profesional
            </h2>
            <p className="mt-3 max-w-[50ch] text-muted-foreground">
              Dipimpin oleh tenaga medis dan terapis bersertifikasi yang berdedikasi untuk kesejahteraan Anda.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((member, i) => (
              <motion.div
                key={member.name}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-[1.5rem] border border-brand-200/40 bg-white p-6"
              >
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-xl font-semibold text-brand-600">
                  {member.name.charAt(0)}
                </div>
                <h3 className="font-medium text-brand-900">{member.name}</h3>
                <p className="mt-1 text-sm text-brand-500">{member.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{member.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand-900 py-24 md:py-32">
        <div className="mx-auto max-w-[800px] px-6 text-center md:px-8">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <h2 className="text-3xl font-semibold tracking-tight text-brand-50 md:text-4xl">
              Mulai Perjalanan Kesehatan Anda
            </h2>
            <p className="mx-auto mt-4 max-w-[52ch] leading-relaxed text-brand-200">
              Kunjungi Bomeka dan rasakan layanan premium yang dirancang untuk Anda dan keluarga.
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
