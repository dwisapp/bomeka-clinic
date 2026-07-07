"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Plus, Trash, PencilSimple, ToggleLeft, ToggleRight } from "@phosphor-icons/react";

type Service = {
  id: string;
  category: string;
  name: string;
  duration_min: number;
  price: number;
  description: string;
  image_url: string | null;
  active: boolean;
  created_at: string;
};

const CATEGORIES = [
  { value: "klinik-umum", label: "Klinik Umum" },
  { value: "klinik-estetik", label: "Klinik Estetik" },
  { value: "mommy-baby-spa", label: "Mommy & Baby Spa" },
  { value: "body-spa-wellness", label: "Body Spa & Wellness" },
];

const CATEGORY_COLORS: Record<string, string> = {
  "klinik-umum": "bg-blue-50 text-blue-700 border-blue-200",
  "klinik-estetik": "bg-purple-50 text-purple-700 border-purple-200",
  "mommy-baby-spa": "bg-pink-50 text-pink-700 border-pink-200",
  "body-spa-wellness": "bg-green-50 text-green-700 border-green-200",
};

const emptyForm = {
  category: "klinik-umum",
  name: "",
  duration_min: 30,
  price: 0,
  description: "",
  image_url: "",
};

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const res = await fetch("/api/admin/services");
      const json = await res.json();
      if (json.error) toast.error("Gagal memuat data layanan.");
      else setServices(json.data || []);
    } catch {
      toast.error("Gagal memuat data layanan.");
    }
    setLoading(false);
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (s: Service) => {
    setEditingId(s.id);
    setForm({
      category: s.category,
      name: s.name,
      duration_min: s.duration_min,
      price: s.price,
      description: s.description || "",
      image_url: s.image_url || "",
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = editingId ? "PATCH" : "POST";
      const body = editingId ? { id: editingId, ...form } : form;
      const res = await fetch("/api/admin/services", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (json.error) {
        toast.error(json.error);
      } else {
        toast.success(editingId ? "Layanan berhasil diupdate." : "Layanan berhasil ditambahkan.");
        setShowModal(false);
        fetchServices();
      }
    } catch {
      toast.error("Gagal menyimpan layanan.");
    }
  };

  const handleToggle = async (s: Service) => {
    try {
      const res = await fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: s.id, active: !s.active }),
      });
      const json = await res.json();
      if (json.error) toast.error(json.error);
      else {
        toast.success(s.active ? "Layanan dinonaktifkan." : "Layanan diaktifkan.");
        fetchServices();
      }
    } catch {
      toast.error("Gagal mengubah status.");
    }
  };

  const handleDelete = async (s: Service) => {
    if (!confirm(`Hapus "${s.name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/services?id=${encodeURIComponent(s.id)}`, { method: "DELETE" });
      const json = await res.json();
      if (json.error) toast.error(json.error);
      else {
        toast.success("Layanan berhasil dihapus.");
        fetchServices();
      }
    } catch {
      toast.error("Gagal menghapus layanan.");
    }
  };

  const formatPrice = (p: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(p);

  // Group by category
  const grouped = CATEGORIES.map((cat) => ({
    ...cat,
    items: services.filter((s) => s.category === cat.value),
  }));

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-900">Manajemen Service</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Kelola layanan yang tersedia untuk booking pasien.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:bg-black active:scale-[0.98]"
        >
          <Plus size={16} weight="bold" />
          Tambah Service
        </button>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <div className="w-full max-w-lg rounded-[2rem] border border-brand-200/60 bg-white p-8">
            <h3 className="text-lg font-semibold text-brand-900">
              {editingId ? "Edit Service" : "Tambah Service"}
            </h3>
            <form onSubmit={handleSave} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-800">Kategori</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-800">Nama Service</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
                  placeholder="Konsultasi Dokter Umum"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-brand-800">Durasi (menit)</label>
                  <input
                    type="number"
                    required
                    min={5}
                    step={5}
                    value={form.duration_min}
                    onChange={(e) => setForm({ ...form, duration_min: parseInt(e.target.value) || 0 })}
                    className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-brand-800">Harga (Rp)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    step={10000}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: parseInt(e.target.value) || 0 })}
                    className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-800">Deskripsi</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
                  placeholder="Deskripsi singkat layanan..."
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-full border border-brand-200 bg-white py-2.5 text-sm font-medium text-brand-800 transition-colors hover:bg-brand-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-full bg-gray-900 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:bg-black active:scale-[0.98]"
                >
                  {editingId ? "Update" : "Tambah"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Services grouped by category */}
      {loading ? (
        <div className="mt-8 space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-2xl bg-brand-100" />
          ))}
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {grouped.map((group) => (
            <div key={group.value}>
              <div className="mb-3 flex items-center gap-3">
                <span
                  className={cn(
                    "inline-flex rounded-full border px-3 py-0.5 text-[11px] font-medium uppercase tracking-[0.12em]",
                    CATEGORY_COLORS[group.value]
                  )}
                >
                  {group.label}
                </span>
                <span className="text-xs text-muted-foreground">{group.items.length} service</span>
              </div>

              {group.items.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Belum ada service di kategori ini.
                </p>
              ) : (
                <div className="overflow-hidden rounded-[1.5rem] border border-brand-200/40 bg-white">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-brand-100 text-left text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                        <th className="px-6 py-4 font-medium">Nama</th>
                        <th className="px-6 py-4 font-medium">Durasi</th>
                        <th className="px-6 py-4 font-medium">Harga</th>
                        <th className="px-6 py-4 font-medium">Status</th>
                        <th className="px-6 py-4 font-medium text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.items.map((s) => (
                        <tr key={s.id} className="border-b border-brand-50 last:border-0">
                          <td className="px-6 py-4">
                            <p className="font-medium text-brand-900">{s.name}</p>
                            {s.description && (
                              <p className="mt-0.5 max-w-[40ch] truncate text-xs text-muted-foreground">
                                {s.description}
                              </p>
                            )}
                          </td>
                          <td className="px-6 py-4 font-mono text-xs text-muted-foreground">
                            {s.duration_min} mnt
                          </td>
                          <td className="px-6 py-4 text-xs text-brand-900">
                            {formatPrice(s.price)}
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => handleToggle(s)}
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                                s.active
                                  ? "border-green-200 bg-green-50 text-green-700 hover:bg-green-100"
                                  : "border-gray-200 bg-gray-50 text-gray-500 hover:bg-gray-100"
                              )}
                            >
                              {s.active ? (
                                <ToggleRight size={14} weight="fill" />
                              ) : (
                                <ToggleLeft size={14} />
                              )}
                              {s.active ? "Aktif" : "Nonaktif"}
                            </button>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => openEdit(s)}
                                className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-brand-50 hover:text-brand-600"
                              >
                                <PencilSimple size={16} />
                              </button>
                              <button
                                onClick={() => handleDelete(s)}
                                className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-500"
                              >
                                <Trash size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
