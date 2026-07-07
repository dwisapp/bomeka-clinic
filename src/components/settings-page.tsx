"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [qrImage, setQrImage] = useState("");
  const [logoImage, setLogoImage] = useState("");
  const [saving, setSaving] = useState(false);

  async function fetchSettings() {
    try {
      const res = await fetch("/api/admin/settings");
      const json = await res.json();
      if (!json.error) {
        setSettings(json.data || {});
        setQrImage(json.data?.qris_image || "");
        setLogoImage(json.data?.clinic_logo || "");
    }
    } catch { toast.error("Gagal memuat pengaturan."); }
    setLoading(false);
  }

  useEffect(() => {
    void Promise.resolve().then(fetchSettings);
  }, []);

  const handleSave = async (key: string, value: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      const json = await res.json();
      if (json.error) toast.error(json.error);
      else {
        toast.success("Pengaturan disimpan.");
        setSettings({ ...settings, [key]: value });
      }
    } catch { toast.error("Gagal menyimpan."); }
    setSaving(false);
  };

  const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("Maksimal 2MB"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setQrImage(base64);
      handleSave("qris_image", base64);
    };
    reader.readAsDataURL(file);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Maksimal 5MB"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setLogoImage(base64);
      handleSave("clinic_logo", base64);
    };
    reader.readAsDataURL(file);
  };

  const fields = [
    { key: "clinic_name", label: "Nama Klinik" },
    { key: "clinic_address", label: "Alamat" },
    { key: "clinic_phone", label: "Telepon" },
    { key: "appointment_price", label: "Biaya Booking (Rp)" },
    { key: "bank_name", label: "Nama Bank" },
    { key: "bank_account", label: "No. Rekening" },
    { key: "bank_holder", label: "Atas Nama" },
  ];

  if (loading) return <div className="space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-brand-100" />)}</div>;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-900">Pengaturan</h1>
          <p className="mt-1 text-sm text-muted-foreground">Kelola informasi klinik dan QRIS.</p>
        </div>
      </div>

      <div className="mt-8 space-y-8">
        {/* Logo Upload */}
        <div className="rounded-[1.5rem] border border-brand-200/40 bg-white p-6">
          <h3 className="mb-6 text-lg font-medium text-brand-900">Logo Klinik</h3>
          <p className="mb-4 text-sm text-muted-foreground">Upload logo yang akan tampil di navbar dan footer.</p>

          {logoImage && (
            <div className="mb-4 inline-flex rounded-2xl border border-brand-200/60 bg-white p-4">
              <img src={logoImage} alt="Logo klinik" className="h-24 w-48 object-contain" />
            </div>
          )}

          <div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gray-900 px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-black active:scale-[0.98]">
              {logoImage ? "Ganti Logo" : "Upload Logo"}
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
          </div>
        </div>

        {/* Text settings */}
        <div className="rounded-[1.5rem] border border-brand-200/40 bg-white p-6">
          <h3 className="mb-6 text-lg font-medium text-brand-900">Informasi Klinik</h3>
          <div className="space-y-4">
            {fields.map((f) => (
              <div key={f.key}>
                <label className="mb-1.5 block text-sm font-medium text-brand-800">{f.label}</label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={settings[f.key] || ""}
                    onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })}
                    className="flex-1 rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
                  />
                  <button
                    onClick={() => handleSave(f.key, settings[f.key] || "")}
                    disabled={saving}
                    className="rounded-full bg-gray-900 px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-black active:scale-[0.98] disabled:opacity-50"
                  >
                    Simpan
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* QRIS Upload */}
        <div className="rounded-[1.5rem] border border-brand-200/40 bg-white p-6">
          <h3 className="mb-6 text-lg font-medium text-brand-900">QRIS Pembayaran</h3>
          <p className="mb-4 text-sm text-muted-foreground">Upload gambar QRIS yang akan ditampilkan di halaman pembayaran.</p>
          
          {qrImage && (
            <div className="mb-4 inline-block rounded-2xl border border-brand-200/60 bg-white p-4">
              <img src={qrImage} alt="QRIS" className="h-48 w-48 object-contain" />
            </div>
          )}

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gray-900 px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-black active:scale-[0.98]">
            {qrImage ? "Ganti QRIS" : "Upload QRIS"}
            <input type="file" accept="image/*" onChange={handleQrUpload} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
}
