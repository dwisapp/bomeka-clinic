"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  ArrowRight, ArrowLeft, CheckCircle, Calendar, Clock,
  User, Phone as PhoneIcon, Envelope, Stethoscope, Sparkle, Heart, Flower,
  CreditCard, Upload,
} from "@phosphor-icons/react";
import { SERVICES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const serviceIcons: Record<string, React.ComponentType<any>> = { Stethoscope, Sparkle, Heart, Flower };

const steps = [
  { key: "service", label: "Layanan" },
  { key: "schedule", label: "Jadwal" },
  { key: "info", label: "Data Diri" },
  { key: "payment", label: "Pembayaran" },
  { key: "confirm", label: "Konfirmasi" },
];

const TIME_SLOTS = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
  "17:00", "17:30", "18:00", "18:30", "19:00",
];

export default function AppointmentPage() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [selectedService, setSelectedService] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [formData, setFormData] = useState({ name: "", phone: "", email: "", notes: "" });
  const [loading, setLoading] = useState(false);
  const [paymentProof, setPaymentProof] = useState<File | null>(null);
  const [paymentPreview, setPaymentPreview] = useState("");
  const [settings, setSettings] = useState<Record<string, string>>({});

  const currentService = SERVICES.find((s) => s.slug === selectedService);

  useEffect(() => {
    fetch("/api/admin/settings").then(r => r.json()).then(j => {
      if (!j.error) setSettings(j.data || {});
    }).catch(() => {});
  }, []);

  const getDates = () => {
    const dates: string[] = [];
    const start = new Date(); start.setDate(start.getDate() + 1);
    for (let i = 0; i < 14; i++) {
      const d = new Date(start); d.setDate(d.getDate() + i);
      if (d.getDay() !== 0) dates.push(d.toISOString().split("T")[0]);
    }
    return dates;
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  };

  const handleNext = () => {
    if (step === 0 && !selectedService) { toast.error("Pilih layanan terlebih dahulu"); return; }
    if (step === 1 && (!selectedDate || !selectedTime)) { toast.error("Pilih tanggal dan waktu"); return; }
    if (step === 2 && (!formData.name || !formData.phone)) { toast.error("Nama dan nomor telepon wajib diisi"); return; }
    if (step === 3 && !paymentProof) { toast.error("Upload bukti pembayaran terlebih dahulu"); return; }
    setStep((s) => s + 1);
  };

  const handlePaymentProof = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Maksimal 5MB"); return; }
    setPaymentProof(file);
    setPaymentPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let paymentProofUrl = "";
      if (paymentProof) {
        const fd = new FormData();
        fd.append("file", paymentProof);
        const uploadRes = await fetch("/api/payment/upload", { method: "POST", body: fd });
        const uploadJson = await uploadRes.json();
        if (uploadJson.url) paymentProofUrl = uploadJson.url;
      }

      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: formData.name,
          customer_phone: formData.phone,
          service_id: selectedService,
          date: selectedDate,
          time_start: selectedTime,
          time_end: selectedTime,
          status: "awaiting_verification",
          notes: formData.notes || null,
          payment_proof_url: paymentProofUrl,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Booking berhasil! Pembayaran Anda akan diverifikasi.");
      setStep(5);
    } catch {
      toast.error("Gagal membuat booking.");
    } finally { setLoading(false); }
  };

  const price = parseInt(settings.appointment_price || "50000");
  const qrisImage = settings.qris_image || "";

  return (
    <section className="mx-auto max-w-[800px] px-6 pt-24 pb-16 md:px-8">
      <div className="py-16 md:py-24">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="inline-flex rounded-full border border-brand-200 bg-white/60 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-brand-600">Booking</span>
          <h1 className="mt-6 text-4xl font-semibold tracking-tighter text-brand-900 md:text-5xl">Buat Appointment</h1>
          <p className="mt-4 max-w-[50ch] text-muted-foreground">Jadwalkan kunjungan Anda dalam 5 langkah mudah.</p>
        </motion.div>

        {/* Progress */}
        {step < 5 && (
          <div className="mt-12 flex flex-wrap items-center gap-2">
            {steps.map((s, i) => (
              <div key={s.key} className="flex items-center gap-2">
                <div className={cn("flex h-8 items-center gap-2 rounded-full px-3 text-xs font-medium transition-colors", i <= step ? "bg-brand-100 text-brand-700" : "bg-muted text-muted-foreground")}>
                  <span className="flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold">
                    {i < step ? <CheckCircle size={14} weight="fill" /> : i + 1}
                  </span>
                  <span className="hidden sm:inline">{s.label}</span>
                </div>
                {i < steps.length - 1 && <div className="hidden h-px w-3 bg-brand-200 sm:block" />}
              </div>
            ))}
          </div>
        )}

        <div className="mt-12">
          <AnimatePresence mode="wait">
            {/* Step 0: Select Service */}
            {step === 0 && (
              <motion.div key="service" initial={reduce ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="space-y-4">
                {SERVICES.map((svc) => {
                  const Icon = serviceIcons[svc.icon] || Stethoscope;
                  return (
                    <button key={svc.slug} onClick={() => setSelectedService(svc.slug)}
                      className={cn(
                        "flex w-full items-start gap-4 rounded-[1.5rem] border p-6 text-left transition-all relative",
                        selectedService === svc.slug ? "border-brand-500 bg-brand-100 ring-1 ring-brand-400/50 shadow-sm" : "border-brand-200/40 bg-white hover:border-brand-200/80"
                      )}>
                      {selectedService === svc.slug && (
                        <div className="absolute right-5 top-5 flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-white">
                          <CheckCircle size={14} weight="fill" />
                        </div>
                      )}
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-600">
                        <Icon size={24} weight="duotone" />
                      </div>
                      <div>
                        <h3 className="text-lg font-medium text-brand-900">{svc.title}</h3>
                        <p className="mt-1 text-sm text-muted-foreground">{svc.subtitle}</p>
                        <p className="mt-2 text-xs text-brand-500">{svc.duration} · {svc.priceRange}</p>
                      </div>
                    </button>
                  );
                })}
              </motion.div>
            )}

            {/* Step 1: Schedule */}
            {step === 1 && (
              <motion.div key="schedule" initial={reduce ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="space-y-8">
                <div>
                  <h3 className="mb-4 flex items-center gap-2 text-lg font-medium text-brand-900"><Calendar size={20} weight="duotone" className="text-brand-500" />Pilih Tanggal</h3>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {getDates().map((date) => (
                      <button key={date} onClick={() => { setSelectedDate(date); setSelectedTime(""); }}
                        className={cn("rounded-xl border px-4 py-3 text-center text-sm transition-all", selectedDate === date ? "border-brand-600 bg-brand-100 text-brand-900 shadow-sm font-medium" : "border-brand-200/40 bg-white text-muted-foreground hover:border-brand-200/80")}>
                        {formatDate(date).split(",")[0]}<br /><span className="text-xs opacity-60">{formatDate(date).split(",")[1]}</span>
                      </button>
                    ))}
                  </div>
                </div>
                {selectedDate && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                    <h3 className="mb-4 flex items-center gap-2 text-lg font-medium text-brand-900"><Clock size={20} weight="duotone" className="text-brand-500" />Pilih Waktu</h3>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                      {TIME_SLOTS.map((time) => (
                        <button key={time} onClick={() => setSelectedTime(time)}
                          className={cn("rounded-lg border px-3 py-2 text-center text-sm transition-all", selectedTime === time ? "border-brand-600 bg-brand-100 text-brand-900 shadow-sm font-medium" : "border-brand-200/40 bg-white text-muted-foreground hover:border-brand-200/80")}>{time}</button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Step 2: Info */}
            {step === 2 && (
              <motion.div key="info" initial={reduce ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="space-y-5">
                {[{ key: "name", label: "Nama Lengkap", icon: User, type: "text" }, { key: "phone", label: "Nomor Telepon", icon: PhoneIcon, type: "tel" }, { key: "email", label: "Email (opsional)", icon: Envelope, type: "email" }].map((f) => (
                  <div key={f.key}>
                    <label className="mb-1.5 block text-sm font-medium text-brand-800">{f.label}</label>
                    <div className="relative">
                      <f.icon size={16} weight="duotone" className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input type={f.type} required={f.key !== "email"} value={formData[f.key as keyof typeof formData]}
                        onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                        className="w-full rounded-xl border border-brand-200/60 bg-white py-3 pl-11 pr-4 text-sm outline-none placeholder:text-muted-foreground/60 focus:border-brand-400" placeholder={f.label} />
                    </div>
                  </div>
                ))}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-brand-800">Catatan (opsional)</label>
                  <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} rows={3}
                    className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none placeholder:text-muted-foreground/60 focus:border-brand-400" placeholder="Keluhan atau permintaan khusus..." />
                </div>
              </motion.div>
            )}

            {/* Step 3: Payment */}
            {step === 3 && (
              <motion.div key="payment" initial={reduce ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="space-y-6">
                <div className="rounded-[2rem] border border-brand-200/60 bg-white p-8">
                  <h3 className="flex items-center gap-2 text-lg font-medium text-brand-900"><CreditCard size={20} weight="duotone" className="text-brand-500" />Pembayaran</h3>
                  <p className="mt-2 text-sm text-muted-foreground">Biaya booking: <strong>Rp {price.toLocaleString("id-ID")}</strong></p>

                  {settings.bank_name && (
                    <div className="mt-4 rounded-xl bg-brand-50/60 p-4 text-sm">
                      <p><span className="text-muted-foreground">Bank:</span> <strong>{settings.bank_name}</strong></p>
                      <p><span className="text-muted-foreground">No. Rek:</span> <strong className="font-mono">{settings.bank_account}</strong></p>
                      <p><span className="text-muted-foreground">Atas Nama:</span> <strong>{settings.bank_holder}</strong></p>
                    </div>
                  )}

                  {qrisImage ? (
                    <div className="mt-6 flex flex-col items-center">
                      <p className="mb-3 text-sm font-medium text-brand-800">Scan QRIS:</p>
                      <img src={qrisImage} alt="QRIS" className="h-48 w-48 rounded-2xl border border-brand-100" />
                    </div>
                  ) : (
                    <div className="mt-6 flex flex-col items-center rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/30 p-8">
                      <CreditCard size={32} weight="duotone" className="text-brand-400" />
                      <p className="mt-3 text-sm text-muted-foreground">QRIS belum tersedia. Transfer manual ke rekening di atas.</p>
                    </div>
                  )}
                </div>

                <div className="rounded-[2rem] border border-brand-200/60 bg-white p-8">
                  <h3 className="flex items-center gap-2 text-lg font-medium text-brand-900"><Upload size={20} weight="duotone" className="text-brand-500" />Upload Bukti</h3>
                  <p className="mt-2 text-sm text-muted-foreground">Upload screenshot bukti transfer.</p>
                  <label className="mt-4 flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-brand-200 px-6 py-8 transition-colors hover:border-brand-400 hover:bg-brand-50/20">
                    {paymentPreview ? (
                      <img src={paymentPreview} alt="Preview" className="h-32 w-auto rounded-xl object-cover" />
                    ) : (
                      <>
                        <Upload size={28} weight="duotone" className="text-brand-400" />
                        <span className="text-sm font-medium text-brand-600">Klik untuk upload</span>
                        <span className="text-xs text-muted-foreground">JPG, PNG, max 5MB</span>
                      </>
                    )}
                    <input type="file" accept="image/*" onChange={handlePaymentProof} className="hidden" />
                  </label>
                  {paymentProof && <p className="mt-2 text-xs text-brand-600">{paymentProof.name}</p>}
                </div>
              </motion.div>
            )}

            {/* Step 4: Confirm */}
            {step === 4 && (
              <motion.div key="confirm" initial={reduce ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
                <div className="rounded-[2rem] border border-brand-200/60 bg-white p-8">
                  <h3 className="text-lg font-medium text-brand-900">Ringkasan Booking</h3>
                  <div className="mt-6 space-y-3">
                    {[
                      { label: "Layanan", value: currentService?.title },
                      { label: "Tanggal", value: formatDate(selectedDate) },
                      { label: "Waktu", value: `${selectedTime} WIB` },
                      { label: "Nama", value: formData.name },
                      { label: "Telepon", value: formData.phone },
                      formData.email ? { label: "Email", value: formData.email } : null,
                      { label: "Biaya", value: `Rp ${price.toLocaleString("id-ID")}` },
                      { label: "Pembayaran", value: "✓ Bukti terupload" },
                    ].filter(Boolean).map((item: any) => (
                      <div key={item.label} className="flex items-baseline justify-between gap-4">
                        <span className="text-sm text-muted-foreground">{item.label}</span>
                        <span className="text-sm font-medium text-brand-900 text-right">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Success */}
            {step === 5 && (
              <motion.div key="success" initial={reduce ? false : { opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="flex flex-col items-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600"><CheckCircle size={40} weight="duotone" /></div>
                <h2 className="mt-6 text-2xl font-semibold text-brand-900">Booking Berhasil!</h2>
                <p className="mt-3 max-w-[42ch] text-center text-muted-foreground">
                  Pembayaran Anda akan diverifikasi. Kami akan hubungi <strong>{formData.phone}</strong> setelah dikonfirmasi.
                </p>
                <div className="mt-8 rounded-2xl bg-brand-50/60 px-6 py-4 text-center">
                  <p className="text-sm text-brand-700">Status: <span className="font-medium">Menunggu Verifikasi</span></p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Nav buttons */}
        {step < 5 && (
          <div className="mt-10 flex items-center justify-between">
            {step > 0 ? (
              <button onClick={() => setStep((s) => s - 1)} className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-5 py-2.5 text-sm font-medium text-brand-800 transition-all hover:bg-brand-50 active:scale-[0.98]">
                <ArrowLeft size={14} weight="bold" />Kembali
              </button>
            ) : <div />}
            {step < 4 ? (
              <button onClick={handleNext} className="group inline-flex items-center gap-2 rounded-full bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-black active:scale-[0.98]">
                Selanjutnya <ArrowRight size={14} weight="bold" className="transition-transform group-hover:translate-x-0.5" />
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={loading} className="rounded-full bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-black active:scale-[0.98] disabled:opacity-50">
                {loading ? "Menyimpan..." : "Konfirmasi Booking"}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
