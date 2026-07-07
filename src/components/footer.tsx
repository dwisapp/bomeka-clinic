"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Phone, Envelope, MapPin, WhatsappLogo, InstagramLogo } from "@phosphor-icons/react";
import { SITE, SERVICES } from "@/lib/constants";

export function Footer() {
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});
  const logo = siteSettings.clinic_logo;
  const phone = siteSettings.clinic_phone || SITE.phone;
  const address = siteSettings.clinic_address || SITE.address;

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (!json.error) setSiteSettings(json.data || {});
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="border-t border-brand-100 bg-brand-50/50">
      <div className="mx-auto max-w-[1400px] px-6 py-24 md:px-8">
        <div className="grid grid-cols-1 gap-16 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center" aria-label="Bomeka beranda">
              {logo ? (
                <img
                  src={logo}
                  alt="Bomeka"
                  className="h-32 w-auto object-contain"
                />
              ) : (
                <span className="text-xl font-semibold tracking-tight text-brand-800">
                  {siteSettings.clinic_name || SITE.name}
                </span>
              )}
            </Link>
            <p className="mt-4 max-w-[32ch] text-sm leading-relaxed text-muted-foreground">
              {SITE.description}
            </p>
            <div className="mt-6 flex items-center gap-4">
              <Link
                href={`https://wa.me/${phone.replace(/[^0-9]/g, "")}`}
                target="_blank"
                className="rounded-full bg-brand-100 p-2.5 text-brand-600 transition-colors hover:bg-brand-200"
                aria-label="WhatsApp"
              >
                <WhatsappLogo size={18} weight="duotone" />
              </Link>
              <Link
                href="#"
                className="rounded-full bg-brand-100 p-2.5 text-brand-600 transition-colors hover:bg-brand-200"
                aria-label="Instagram"
              >
                <InstagramLogo size={18} weight="duotone" />
              </Link>
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-500">
              Layanan
            </p>
            <ul className="mt-5 space-y-3">
              {SERVICES.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/layanan/${s.slug}`}
                    className="text-sm text-muted-foreground transition-colors hover:text-brand-700"
                  >
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-500">
              Halaman
            </p>
            <ul className="mt-5 space-y-3">
              <li>
                <Link href="/tentang" className="text-sm text-muted-foreground transition-colors hover:text-brand-700">
                  Tentang
                </Link>
              </li>
              <li>
                <Link href="/kontak" className="text-sm text-muted-foreground transition-colors hover:text-brand-700">
                  Kontak
                </Link>
              </li>
              <li>
                <Link href="/appointment" className="text-sm text-muted-foreground transition-colors hover:text-brand-700">
                  Booking
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-500">
              Kontak
            </p>
            <ul className="mt-5 space-y-4">
              <li className="flex items-start gap-3">
                <MapPin size={16} className="mt-0.5 shrink-0 text-brand-400" weight="duotone" />
                <span className="text-sm text-muted-foreground">{address}</span>
              </li>
              <li>
                <Link
                  href={`tel:${phone}`}
                  className="flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-brand-700"
                >
                  <Phone size={16} className="shrink-0 text-brand-400" weight="duotone" />
                  {phone}
                </Link>
              </li>
              <li>
                <Link
                  href={`mailto:${SITE.email}`}
                  className="flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-brand-700"
                >
                  <Envelope size={16} className="shrink-0 text-brand-400" weight="duotone" />
                  {SITE.email}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-20 border-t border-brand-100 pt-8">
          <p className="text-center text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Bomeka. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </div>
    </footer>
  );
}
