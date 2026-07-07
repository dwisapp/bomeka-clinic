"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { PencilSimple, Image as ImageIcon } from "@phosphor-icons/react";

type Category = {
  id: string;
  category: string;
  title: string;
  subtitle: string | null;
  image_url: string | null;
  active: boolean;
  sort_order: number;
};

const CATEGORY_LABELS: Record<string, string> = {
  "klinik-umum": "Klinik Umum",
  "klinik-estetik": "Klinik Estetik",
  "mommy-baby-spa": "Mommy & Baby Spa",
  "body-spa-wellness": "Body Spa & Wellness",
};

export default function ServiceCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({ title: "", subtitle: "", image_url: "" });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/admin/service-categories");
      const json = await res.json();
      if (!json.error) setCategories(json.data || []);
    } catch {
      toast.error("Gagal memuat data kategori");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({ title: cat.title, subtitle: cat.subtitle || "", image_url: cat.image_url || "" });
    setImagePreview(cat.image_url || null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setForm((f) => ({ ...f, image_url: base64 }));
      setImagePreview(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!editing) return;
    try {
      const res = await fetch("/api/admin/service-categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editing.id, ...form }),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      toast.success("Kategori berhasil disimpan");
      setEditing(null);
      fetchCategories();
    } catch (err: any) {
      toast.error(err.message || "Gagal menyimpan");
    }
  };

  if (loading) return <div className="p-8 text-muted-foreground">Memuat...</div>;

  return (
    <div className="mx-auto max-w-5xl p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-brand-900">Kategori Layanan</h1>
        <p className="mt-1 text-sm text-muted-foreground">Atur gambar, judul, dan deskripsi untuk setiap kategori layanan di homepage</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="rounded-2xl border border-brand-200/40 bg-white p-5 transition-shadow hover:shadow-sm"
          >
            {/* Image preview */}
            <div className="mb-4 aspect-[16/10] overflow-hidden rounded-xl bg-brand-50">
              {cat.image_url ? (
                <img src={cat.image_url} alt={cat.title} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-brand-300">
                  <ImageIcon size={40} weight="duotone" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="mb-1 inline-flex rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-medium text-brand-600">
              {CATEGORY_LABELS[cat.category] || cat.category}
            </div>
            <h3 className="mt-2 text-lg font-semibold text-brand-900">{cat.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{cat.subtitle || "—"}</p>

            {/* Edit button */}
            <button
              onClick={() => openEdit(cat)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-gray-900 px-3.5 py-1.5 text-sm font-medium text-white shadow-md transition-colors hover:bg-black"
            >
              <PencilSimple size={14} weight="bold" />
              Edit
            </button>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-semibold text-brand-900">
              Edit {CATEGORY_LABELS[editing.category]}
            </h3>

            {/* Image */}
            <label className="mb-4 block">
              <span className="mb-1.5 block text-sm font-medium text-brand-800">Gambar</span>
              <div className="relative">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="mb-2 h-40 w-full rounded-xl object-cover" />
                ) : (
                  <div className="mb-2 flex h-40 w-full items-center justify-center rounded-xl bg-brand-50 text-brand-300">
                    <ImageIcon size={40} weight="duotone" />
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-gray-900 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white"
                />
              </div>
            </label>

            {/* Title */}
            <label className="mb-4 block">
              <span className="mb-1.5 block text-sm font-medium text-brand-800">Judul</span>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className="w-full rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </label>

            {/* Subtitle */}
            <label className="mb-6 block">
              <span className="mb-1.5 block text-sm font-medium text-brand-800">Deskripsi</span>
              <textarea
                rows={3}
                value={form.subtitle}
                onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
                className="w-full rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </label>

            <div className="flex items-center gap-3">
              <button
                onClick={handleSave}
                className="flex-1 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-black"
              >
                Simpan
              </button>
              <button
                onClick={() => { setEditing(null); setImagePreview(null); }}
                className="rounded-xl border border-brand-200 bg-white px-4 py-2.5 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-50"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
