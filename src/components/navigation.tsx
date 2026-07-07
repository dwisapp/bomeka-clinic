"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  Phone,
  WhatsappLogo,
  List,
  X,
} from "@phosphor-icons/react";
import { NAV_LINKS, SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Navigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});
  const reduce = useReducedMotion();
  const logo = siteSettings.clinic_logo;
  const phone = siteSettings.clinic_phone || SITE.phone;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (!json.error) setSiteSettings(json.data || {});
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    queueMicrotask(() => setOpen(false));
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 flex justify-center transition-all duration-500",
          scrolled ? "pt-3" : "pt-6"
        )}
      >
        <nav
          className={cn(
            "mx-auto flex w-max items-center gap-8 rounded-full border px-6 py-2 backdrop-blur-xl transition-all duration-500",
            scrolled
              ? "border-brand-200/60 bg-white/80 shadow-sm"
              : "border-brand-200/40 bg-white/70"
          )}
        >
          <Link href="/" className="flex shrink-0 items-center" aria-label="Bomeka beranda">
            {logo ? (
              <img
                src={logo}
                alt="Bomeka"
                className="h-16 w-auto object-contain"
              />
            ) : (
              <span className="text-lg font-semibold tracking-tight text-brand-800">
                {siteSettings.clinic_name || SITE.name}
              </span>
            )}
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-300",
                  pathname === link.href
                    ? "bg-brand-100 text-brand-800"
                    : "text-muted-foreground hover:bg-brand-50/80 hover:text-brand-800"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              href={`https://wa.me/${phone.replace(/[^0-9]/g, "")}`}
              target="_blank"
              className="text-brand-500 transition-colors hover:text-brand-700"
              aria-label="Chat via WhatsApp"
            >
              <WhatsappLogo size={20} weight="duotone" />
            </Link>
            <Link
              href={`tel:${phone}`}
              className="flex items-center gap-1.5 text-brand-500 transition-colors hover:text-brand-700"
            >
              <Phone size={16} weight="duotone" />
              <span className="text-sm font-medium">{phone}</span>
            </Link>
            <Link
              href="/appointment"
              className="ml-2 rounded-full bg-gray-900 px-5 py-2 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:bg-black active:scale-[0.98]"
            >
              Booking
            </Link>
          </div>

          <button
            onClick={() => setOpen(!open)}
            className="flex items-center justify-center rounded-full p-1.5 text-brand-700 transition-colors hover:bg-brand-50 md:hidden"
            aria-label={open ? "Tutup menu" : "Buka menu"}
          >
            {open ? <X size={22} weight="bold" /> : <List size={22} weight="bold" />}
          </button>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-8 bg-white/95 backdrop-blur-2xl md:hidden"
          >
            {NAV_LINKS.map((link, i) => (
              <motion.div
                key={link.href}
                initial={reduce ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: i * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <Link
                  href={link.href}
                  className={cn(
                    "text-2xl font-medium tracking-tight transition-colors",
                    pathname === link.href
                      ? "text-brand-700"
                      : "text-muted-foreground"
                  )}
                >
                  {link.label}
                </Link>
              </motion.div>
            ))}
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: NAV_LINKS.length * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <Link
                href="/appointment"
                className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-8 py-3 text-base font-semibold text-white shadow-md"
              >
                Booking Sekarang
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
