"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Plus, Trash, PencilSimple, Newspaper, Image as ImageIcon } from "@phosphor-icons/react";

type NewsItem = {
  id: string;
  title: string;
  slug: string | null;
  excerpt: string | null;
  content: string | null;
  image_url: string | null;
  link_url: string | null;
  active: boolean;
  published_at: string;
};

const emptyForm = { title: "", slug: "", excerpt: "", content: "", image_url: "", link_url: "" };

export default function NewsPage() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<NewsItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const fetchItems = async () => {
    try {
      const res = await fetch("/api/admin/news");
      const json = await res.json();
      if (!json.error) setItems(json.data || []);
    } catch { toast.error("Gagal memuat data"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchItems(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setImagePreview(null);
    setShowModal(true);
  };

  const openEdit = (item: NewsItem) => {
    setEditing(item);
    setForm({
      title: item.title,
      slug: item.slug || "",
      excerpt: item.excerpt || "",
      content: item.content || "",
      image_url: item.image_url || "",
      link_url: item.link_url || "",
    });
    setImagePreview(item.image_url || null);
    setShowModal(true);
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
    if (!form.title.trim()) { toast.error("Judul wajib diisi"); return; }
    try {
      const res = await fetch("/api/admin/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing ? { id: editing.id, ...form } : form),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      toast.success(editing ? "Berita diperbarui" : "Berita ditambahkan");
      setShowModal(false);
      fetchItems();
    } catch (err: any) { toast.error(err.message || "Gagal menyimpan"); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus berita ini?")) return;
    try {
      const res = await fetch(`/api/admin/news?id=${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      toast.success("Berita dihapus");
      fetchItems();
    } catch (err: any) { toast.error(err.message || "Gagal menghapus"); }
  };

  const toggleActive = async (item: NewsItem) => {
    try {
      const res = await fetch("/api/admin/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, active: !item.active }),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      fetchItems();
    } catch (err: any) { toast.error(err.message || "Gagal update"); }
  };

  if (loading) return <div className="p-8 text-muted-foreground">Memuat...</div>;

  return (
    <div className="mx-auto max-w-5xl p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-900">News & Events</h1>
          <p className="mt-1 text-sm text-muted-foreground">Kelola berita dan event untuk ditampilkan di homepage</p>
        </div>
        <button onClick={openAdd} className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-black">
          <Plus size={16} weight="bold" />
          Tambah Berita
        </button>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
          <Newspaper size={48} weight="duotone" className="mb-4 text-brand-200" />
          <p className="text-lg font-medium">Belum ada berita</p>
          <p className="mt-1 text-sm">Klik "Tambah Berita" untuk memulai</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.id} className="rounded-2xl border border-brand-200/40 bg-white p-4">
              <div className="mb-3 aspect-[16/10] overflow-hidden rounded-xl bg-brand-50">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-brand-300">
                    <ImageIcon size={32} weight="duotone" />
                  </div>
                )}
              </div>
              <h3 className="font-semibold text-brand-900 line-clamp-2">{item.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{item.excerpt || "—"}</p>
              <div className="mt-3 flex items-center justify-between">
                <button
                  onClick={() => toggleActive(item)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${item.active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}
                >
                  {item.active ? "Aktif" : "Nonaktif"}
                </button>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(item)} className="rounded-lg p-1.5 text-brand-500 hover:bg-brand-50">
                    <PencilSimple size={14} weight="bold" />
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="rounded-lg p-1.5 text-red-500 hover:bg-red-50">
                    <Trash size={14} weight="bold" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-semibold text-brand-900">
              {editing ? "Edit Berita" : "Tambah Berita"}
            </h3>

            <label className="mb-4 block">
              <span className="mb-1.5 block text-sm font-medium text-brand-800">Gambar</span>
              <div className="relative">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="mb-2 h-36 w-full rounded-xl object-cover" />
                ) : (
                  <div className="mb-2 flex h-36 w-full items-center justify-center rounded-xl bg-brand-50 text-brand-300">
                    <ImageIcon size={36} weight="duotone" />
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handleImageUpload}
                  className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-gray-900 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white" />
              </div>
            </label>

            <label className="mb-4 block">
              <span className="mb-1.5 block text-sm font-medium text-brand-800">Judul</span>
              <input type="text" value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className="w-full rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20" />
            </label>

            <label className="mb-4 block">
              <span className="mb-1.5 block text-sm font-medium text-brand-800">Kutipan</span>
              <textarea rows={2} value={form.excerpt}
                onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                className="w-full rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20" />
            </label>

            <label className="mb-4 block">
              <span className="mb-1.5 block text-sm font-medium text-brand-800">Konten (isi berita)</span>
              <textarea rows={6} value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                className="w-full rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20" />
            </label>

            <label className="mb-4 block">
              <span className="mb-1.5 block text-sm font-medium text-brand-800">Slug (URL-friendly)</span>
              <input type="text" value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="auto-generated dari judul"
                className="w-full rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20" />
            </label>

            <label className="mb-6 block">
              <span className="mb-1.5 block text-sm font-medium text-brand-800">Link URL (opsional)</span>
              <input type="text" value={form.link_url} placeholder="https://..."
                onChange={(e) => setForm((f) => ({ ...f, link_url: e.target.value }))}
                className="w-full rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20" />
            </label>

            <div className="flex items-center gap-3">
              <button onClick={handleSave} className="flex-1 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-black">
                Simpan
              </button>
              <button onClick={() => setShowModal(false)} className="rounded-xl border border-brand-200 bg-white px-4 py-2.5 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-50">
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
