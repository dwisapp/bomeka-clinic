"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  ImageSquare,
  PencilSimple,
  Plus,
  ToggleLeft,
  ToggleRight,
  Trash,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type HeroSlide = {
  id: string;
  title: string;
  description: string;
  image_url: string;
  active: boolean;
  sort_order: number;
  created_at: string;
};

const emptyForm = {
  title: "",
  description: "",
  image_url: "",
  active: true,
  sort_order: 0,
};

export default function HeroSlidesPage() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [imageUploading, setImageUploading] = useState(false);

  async function fetchSlides() {
    try {
      const res = await fetch("/api/admin/hero-slides");
      const json = await res.json();
      if (json.error) toast.error("Gagal memuat hero slider.");
      else setSlides(json.data || []);
    } catch {
      toast.error("Gagal memuat hero slider.");
    }
    setLoading(false);
  }

  useEffect(() => {
    void Promise.resolve().then(fetchSlides);
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm, sort_order: slides.length });
    setShowModal(true);
  };

  const openEdit = (slide: HeroSlide) => {
    setEditingId(slide.id);
    setForm({
      title: slide.title,
      description: slide.description,
      image_url: slide.image_url,
      active: slide.active,
      sort_order: slide.sort_order,
    });
    setShowModal(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Maksimal 5MB");
      return;
    }
    setImageUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      setForm({ ...form, image_url: reader.result as string });
      setImageUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.image_url) {
      toast.error("Judul, deskripsi, dan gambar wajib diisi.");
      return;
    }
    try {
      const method = editingId ? "PATCH" : "POST";
      const body = editingId ? { id: editingId, ...form } : form;
      const res = await fetch("/api/admin/hero-slides", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (json.error) toast.error(json.error);
      else {
        toast.success(editingId ? "Hero slide diupdate." : "Hero slide ditambahkan.");
        setShowModal(false);
        fetchSlides();
      }
    } catch {
      toast.error("Gagal menyimpan.");
    }
  };

  const handleToggle = async (slide: HeroSlide) => {
    try {
      const res = await fetch("/api/admin/hero-slides", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: slide.id, active: !slide.active }),
      });
      const json = await res.json();
      if (json.error) toast.error(json.error);
      else {
        toast.success(slide.active ? "Hero slide dinonaktifkan." : "Hero slide diaktifkan.");
        fetchSlides();
      }
    } catch {
      toast.error("Gagal.");
    }
  };

  const handleMove = async (slide: HeroSlide, dir: number) => {
    try {
      await fetch("/api/admin/hero-slides", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: slide.id, sort_order: (slide.sort_order || 0) + dir }),
      });
      fetchSlides();
    } catch {
      toast.error("Gagal mengubah urutan.");
    }
  };

  const handleDelete = async (slide: HeroSlide) => {
    if (!confirm(`Hapus "${slide.title}"?`)) return;
    try {
      await fetch(`/api/admin/hero-slides?id=${slide.id}`, { method: "DELETE" });
      toast.success("Hero slide dihapus.");
      fetchSlides();
    } catch {
      toast.error("Gagal menghapus.");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-900">Hero Slider</h1>
          <p className="mt-1 text-sm text-muted-foreground">Kelola gambar, judul, dan deskripsi hero homepage.</p>
        </div>
        <button onClick={openAdd} className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-black active:scale-[0.98]">
          <Plus size={16} weight="bold" />Tambah Slide
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/30 px-4 py-8">
          <div className="w-full max-w-2xl rounded-[2rem] border border-brand-200/60 bg-white p-8">
            <h3 className="text-lg font-semibold text-brand-900">{editingId ? "Edit Hero Slide" : "Tambah Hero Slide"}</h3>
            <form onSubmit={handleSave} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-800">Judul</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
                  placeholder="Kesehatan Anda, di Tangan Para Ahli Terbaik."
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-800">Deskripsi</label>
                <textarea
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="min-h-28 w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
                  placeholder="Deskripsi hero homepage"
                />
              </div>
              <div className="grid gap-4 md:grid-cols-[1fr_140px]">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-brand-800">Gambar</label>
                  {form.image_url ? (
                    <img src={form.image_url} alt="Preview hero slide" className="mb-3 aspect-video w-full rounded-xl object-cover" />
                  ) : (
                    <div className="mb-3 flex aspect-video w-full items-center justify-center rounded-xl bg-brand-50 text-brand-300">
                      <ImageSquare size={40} weight="duotone" />
                    </div>
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-black active:scale-[0.98]">
                    {imageUploading ? "Uploading..." : form.image_url ? "Ganti Gambar" : "Upload Gambar"}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-brand-800">Urutan</label>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                    className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
                  />
                  <label className="mt-5 flex items-center gap-2 text-sm font-medium text-brand-800">
                    <input
                      type="checkbox"
                      checked={form.active}
                      onChange={(e) => setForm({ ...form, active: e.target.checked })}
                      className="h-4 w-4 rounded border-brand-200"
                    />
                    Aktif
                  </label>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 rounded-full border border-brand-200 bg-white py-2.5 text-sm font-medium text-brand-800 hover:bg-brand-50">Batal</button>
                <button type="submit" className="flex-1 rounded-full bg-gray-900 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-black active:scale-[0.98]">{editingId ? "Update" : "Tambah"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="mt-8 rounded-[1.5rem] border border-brand-200/40 bg-white p-6">
        {loading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-brand-100" />)}</div>
        ) : slides.length === 0 ? (
          <div className="py-12 text-center"><p className="text-sm text-muted-foreground">Belum ada hero slide.</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-brand-100 text-left text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">Gambar</th>
                  <th className="pb-3 pr-4 font-medium">Konten</th>
                  <th className="pb-3 pr-4 font-medium">Urutan</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {slides.map((slide) => (
                  <tr key={slide.id} className="border-b border-brand-50 last:border-0">
                    <td className="py-3 pr-4">
                      <img src={slide.image_url} alt={slide.title} className="h-16 w-28 rounded-lg object-cover" />
                    </td>
                    <td className="max-w-md py-3 pr-4">
                      <p className="font-medium text-brand-900 line-clamp-1">{slide.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground line-clamp-2">{slide.description}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-1">
                        <button onClick={() => handleMove(slide, -1)} className="rounded p-0.5 text-muted-foreground hover:bg-brand-50"><ArrowUp size={12} /></button>
                        <span className="w-6 text-center text-xs">{slide.sort_order}</span>
                        <button onClick={() => handleMove(slide, 1)} className="rounded p-0.5 text-muted-foreground hover:bg-brand-50"><ArrowDown size={12} /></button>
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <button onClick={() => handleToggle(slide)} className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium", slide.active ? "border-green-200 bg-green-50 text-green-700" : "border-gray-200 bg-gray-50 text-gray-500")}>
                        {slide.active ? <><ToggleRight size={14} weight="fill" />Aktif</> : <><ToggleLeft size={14} />Nonaktif</>}
                      </button>
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEdit(slide)} className="rounded-lg p-2 text-muted-foreground hover:bg-brand-50 hover:text-brand-600"><PencilSimple size={16} /></button>
                        <button onClick={() => handleDelete(slide)} className="rounded-lg p-2 text-muted-foreground hover:bg-red-50 hover:text-red-500"><Trash size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
