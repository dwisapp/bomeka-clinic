"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Plus, Trash, PencilSimple, ToggleLeft, ToggleRight, ArrowUp, ArrowDown } from "@phosphor-icons/react";

type Promo = {
  id: string;
  title: string;
  image_url: string;
  link_url: string | null;
  active: boolean;
  sort_order: number;
  created_at: string;
};

const emptyForm = { title: "", image_url: "", link_url: "", active: true, sort_order: 0 };

export default function PromosPage() {
  const [promos, setPromos] = useState<Promo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [imageUploading, setImageUploading] = useState(false);

  useEffect(() => { fetchPromos(); }, []);

  const fetchPromos = async () => {
    try {
      const res = await fetch("/api/admin/promos");
      const json = await res.json();
      if (json.error) toast.error("Gagal memuat promo.");
      else setPromos(json.data || []);
    } catch { toast.error("Gagal memuat promo."); }
    setLoading(false);
  };

  const openAdd = () => { setEditingId(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (p: Promo) => { setEditingId(p.id); setForm({ title: p.title, image_url: p.image_url, link_url: p.link_url || "", active: p.active, sort_order: p.sort_order }); setShowModal(true); };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("Maksimal 2MB"); return; }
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
    if (!form.title || !form.image_url) { toast.error("Judul dan gambar wajib diisi."); return; }
    try {
      const method = editingId ? "PATCH" : "POST";
      const body = editingId ? { id: editingId, ...form } : form;
      const res = await fetch("/api/admin/promos", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json();
      if (json.error) toast.error(json.error);
      else { toast.success(editingId ? "Promo diupdate." : "Promo ditambahkan."); setShowModal(false); fetchPromos(); }
    } catch { toast.error("Gagal menyimpan."); }
  };

  const handleToggle = async (p: Promo) => {
    try {
      const res = await fetch("/api/admin/promos", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id, active: !p.active }) });
      const json = await res.json();
      if (json.error) toast.error(json.error);
      else { toast.success(p.active ? "Promo dinonaktifkan." : "Promo diaktifkan."); fetchPromos(); }
    } catch { toast.error("Gagal."); }
  };

  const handleDelete = async (p: Promo) => {
    if (!confirm(`Hapus "${p.title}"?`)) return;
    try {
      await fetch(`/api/admin/promos?id=${p.id}`, { method: "DELETE" });
      toast.success("Promo dihapus."); fetchPromos();
    } catch { toast.error("Gagal menghapus."); }
  };

  const handleMove = async (p: Promo, dir: number) => {
    const newOrder = (p.sort_order || 0) + dir;
    try {
      await fetch("/api/admin/promos", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id, sort_order: newOrder }) });
      fetchPromos();
    } catch { toast.error("Gagal."); }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-900">Banner Promo</h1>
          <p className="mt-1 text-sm text-muted-foreground">Kelola banner promo yang muncul di homepage.</p>
        </div>
        <button onClick={openAdd} className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-black active:scale-[0.98]">
          <Plus size={16} weight="bold" />Tambah Promo
        </button>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <div className="w-full max-w-lg rounded-[2rem] border border-brand-200/60 bg-white p-8">
            <h3 className="text-lg font-semibold text-brand-900">{editingId ? "Edit Promo" : "Tambah Promo"}</h3>
            <form onSubmit={handleSave} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-800">Judul</label>
                <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400" placeholder="Promo Spesial Lebaran" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-800">Link (opsional)</label>
                <input type="text" value={form.link_url} onChange={(e) => setForm({ ...form, link_url: e.target.value })}
                  className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400" placeholder="/layanan/klinik-estetik" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-800">Gambar</label>
                {form.image_url && (
                  <img src={form.image_url} alt="Preview" className="mb-3 h-32 w-full rounded-xl object-cover" />
                )}
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-black active:scale-[0.98]">
                  {imageUploading ? "Uploading..." : form.image_url ? "Ganti Gambar" : "Upload Gambar"}
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 rounded-full border border-brand-200 bg-white py-2.5 text-sm font-medium text-brand-800 hover:bg-brand-50">Batal</button>
                <button type="submit" className="flex-1 rounded-full bg-gray-900 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-black active:scale-[0.98]">{editingId ? "Update" : "Tambah"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="mt-8 rounded-[1.5rem] border border-brand-200/40 bg-white p-6">
        {loading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-20 animate-pulse rounded-xl bg-brand-100" />)}</div>
        ) : promos.length === 0 ? (
          <div className="py-12 text-center"><p className="text-sm text-muted-foreground">Belum ada promo.</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-brand-100 text-left text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">Gambar</th>
                  <th className="pb-3 pr-4 font-medium">Judul</th>
                  <th className="pb-3 pr-4 font-medium">Link</th>
                  <th className="pb-3 pr-4 font-medium">Urutan</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {promos.map((p) => (
                  <tr key={p.id} className="border-b border-brand-50 last:border-0">
                    <td className="py-3 pr-4">
                      <img src={p.image_url} alt={p.title} className="h-12 w-20 rounded-lg object-cover" />
                    </td>
                    <td className="py-3 pr-4 font-medium text-brand-900">{p.title}</td>
                    <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">{p.link_url || "-"}</td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-1">
                        <button onClick={() => handleMove(p, -1)} className="rounded p-0.5 text-muted-foreground hover:bg-brand-50"><ArrowUp size={12} /></button>
                        <span className="w-6 text-center text-xs">{p.sort_order}</span>
                        <button onClick={() => handleMove(p, 1)} className="rounded p-0.5 text-muted-foreground hover:bg-brand-50"><ArrowDown size={12} /></button>
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <button onClick={() => handleToggle(p)} className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium", p.active ? "border-green-200 bg-green-50 text-green-700" : "border-gray-200 bg-gray-50 text-gray-500")}>
                        {p.active ? <><ToggleRight size={14} weight="fill" />Aktif</> : <><ToggleLeft size={14} />Nonaktif</>}
                      </button>
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEdit(p)} className="rounded-lg p-2 text-muted-foreground hover:bg-brand-50 hover:text-brand-600"><PencilSimple size={16} /></button>
                        <button onClick={() => handleDelete(p)} className="rounded-lg p-2 text-muted-foreground hover:bg-red-50 hover:text-red-500"><Trash size={16} /></button>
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
