"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Plus, Trash, User, ShieldCheck } from "@phosphor-icons/react";

type AdminUser = {
  id: string;
  user_id: string;
  email: string;
  role: string;
  display_name: string;
  created_at: string;
};

const ROLES = [
  { value: "superadmin", label: "Superadmin", level: 99 },
  { value: "admin", label: "Admin", level: 70 },
  { value: "staff", label: "Staff", level: 40 },
  { value: "viewer", label: "Viewer", level: 10 },
];

const ROLE_COLORS: Record<string, string> = {
  superadmin: "bg-purple-50 text-purple-700 border-purple-200",
  admin: "bg-blue-50 text-blue-700 border-blue-200",
  staff: "bg-brand-50 text-brand-700 border-brand-200",
  viewer: "bg-gray-50 text-gray-600 border-gray-200",
};

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [currentRole, setCurrentRole] = useState<string | null>(null);
  const [form, setForm] = useState({ email: "", password: "", role: "staff" as string, display_name: "" });

  useEffect(() => {
    fetchUsers();
    fetchOwnRole();
  }, []);

  const fetchOwnRole = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", user.id).single();
      setCurrentRole(data?.role || null);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const json = await res.json();
      if (json.error) {
        toast.error("Gagal memuat data pengguna.");
      } else {
        setUsers(json.data || []);
      }
    } catch {
      toast.error("Gagal memuat data pengguna.");
    }
    setLoading(false);
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.error) {
        toast.error(json.error);
      } else {
        toast.success("User berhasil ditambahkan.");
        setShowAdd(false);
        setForm({ email: "", password: "", role: "staff", display_name: "" });
        fetchUsers();
      }
    } catch {
      toast.error("Gagal menambahkan user.");
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId, role: newRole }),
      });
      const json = await res.json();
      if (json.error) {
        toast.error(json.error);
      } else {
        toast.success("Role berhasil diupdate.");
        fetchUsers();
      }
    } catch {
      toast.error("Gagal mengupdate role.");
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm("Hapus user ini? Tindakan ini tidak bisa dibatalkan.")) return;
    try {
      const res = await fetch(`/api/admin/users?user_id=${encodeURIComponent(userId)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (json.error) {
        toast.error(json.error);
      } else {
        toast.success("User berhasil dihapus.");
        fetchUsers();
      }
    } catch {
      toast.error("Gagal menghapus user.");
    }
  };

  if (currentRole && currentRole !== "superadmin") {
    return (
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-brand-900">Manajemen User</h1>
        <div className="mt-8 rounded-[1.5rem] border border-brand-200/40 bg-white p-12">
          <div className="text-center">
            <ShieldCheck size={48} weight="duotone" className="mx-auto text-brand-300" />
            <p className="mt-4 text-lg font-medium text-brand-800">Akses Terbatas</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Hanya superadmin yang dapat mengelola pengguna.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-900">Manajemen User</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Kelola akses dan peran pengguna dashboard admin.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md ring-1 ring-black/10 transition-all duration-300 hover:bg-black active:scale-[0.98]"
        >
          <Plus size={16} weight="bold" />
          Tambah User
        </button>
      </div>

      {/* Add User Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <div className="w-full max-w-md rounded-[2rem] border border-brand-200/60 bg-white p-8">
            <h3 className="text-lg font-semibold text-brand-900">Tambah Admin User</h3>
            <form onSubmit={handleAddUser} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-800" htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-brand-400"
                  placeholder="admin@bomeka.id"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-800" htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-brand-400"
                  placeholder="Minimal 8 karakter"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-800" htmlFor="display_name">Nama Tampilan</label>
                <input
                  id="display_name"
                  type="text"
                  value={form.display_name}
                  onChange={(e) => setForm({ ...form, display_name: e.target.value })}
                  className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-brand-400"
                  placeholder="Dr. Anita"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-800" htmlFor="role">Role</label>
                <select
                  id="role"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-brand-400"
                >
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="flex-1 rounded-full border border-brand-200 bg-white py-2.5 text-sm font-medium text-brand-800 transition-colors hover:bg-brand-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-full bg-gray-900 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:bg-black active:scale-[0.98]"
                >
                  Tambah
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="mt-8 rounded-[1.5rem] border border-brand-200/40 bg-white p-6">
        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-brand-100" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="py-12 text-center">
            <User size={40} weight="duotone" className="mx-auto text-brand-300" />
            <p className="mt-3 text-sm text-muted-foreground">Belum ada admin user.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-brand-100 text-left text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">Nama</th>
                  <th className="pb-3 pr-4 font-medium">Email</th>
                  <th className="pb-3 pr-4 font-medium">Role</th>
                  <th className="pb-3 pr-4 font-medium">Tanggal Dibuat</th>
                  <th className="pb-3 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-brand-50">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                          {(user.display_name || user.email || "?").charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-brand-900">{user.display_name || "-"}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">{user.email}</td>
                    <td className="py-3 pr-4">
                      <select
                        value={user.role}
                        onChange={(e) => handleUpdateRole(user.user_id, e.target.value)}
                        className={cn(
                          "rounded-lg border px-2 py-1 text-xs font-medium outline-none transition-colors",
                          ROLE_COLORS[user.role] || ROLE_COLORS.viewer
                        )}
                      >
                        {ROLES.map((r) => (
                          <option key={r.value} value={r.value}>{r.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 pr-4 text-xs text-muted-foreground">
                      {new Date(user.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td className="py-3">
                      <button
                        onClick={() => handleDelete(user.user_id)}
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash size={16} weight="duotone" />
                      </button>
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
