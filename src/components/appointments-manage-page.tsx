"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  Plus,
  Funnel,
  Calendar as CalendarIcon,
  Clock,
  X,
  CaretLeft,
  CaretRight,
  User,
  Phone,
  Note,
  Receipt,
  Hash,
  Image as ImageIcon,
} from "@phosphor-icons/react";

type Appointment = {
  id: string;
  booking_number: string | null;
  customer_id: string;
  customer_name?: string | null;
  customer_phone?: string | null;
  service_id: string;
  service_name?: string | null;
  staff_id: string | null;
  date: string;
  time_start: string;
  time_end: string;
  status: string;
  notes: string | null;
  payment_proof_url: string | null;
  created_at: string;
};

type Service = {
  id: string;
  category: string;
  name: string;
  duration_min: number;
  price: number;
  active: boolean;
};

type Customer = {
  id: string;
  name: string;
  phone: string;
};

const STATUS_OPTIONS = [
  { value: "all", label: "Semua Status" },
  { value: "pending_payment", label: "Menunggu Pembayaran" },
  { value: "awaiting_verification", label: "Menunggu Verifikasi" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Dikonfirmasi" },
  { value: "in-progress", label: "Sedang Berlangsung" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Dibatalkan" },
  { value: "no-show", label: "Tidak Hadir" },
];

const STATUS_COLORS: Record<string, string> = {
  pending_payment: "bg-orange-50 text-orange-700 border-orange-200",
  awaiting_verification: "bg-purple-50 text-purple-700 border-purple-200",
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  "in-progress": "bg-brand-50 text-brand-700 border-brand-200",
  completed: "bg-green-50 text-green-700 border-green-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
  "no-show": "bg-gray-50 text-gray-600 border-gray-200",
};

const STATUS_LABELS: Record<string, string> = {
  pending_payment: "Menunggu Pembayaran",
  awaiting_verification: "Menunggu Verifikasi",
  pending: "Pending",
  confirmed: "Dikonfirmasi",
  "in-progress": "Sedang Berlangsung",
  completed: "Selesai",
  cancelled: "Dibatalkan",
  "no-show": "Tidak Hadir",
};

// Format date as YYYY-MM-DD
const toDateStr = (d: Date) => d.toISOString().split("T")[0];
const todayStr = toDateStr(new Date());

// Get start of current week (Monday)
function getMonday(d: Date) {
  const m = new Date(d);
  const day = m.getDay();
  m.setDate(m.getDate() - (day === 0 ? 6 : day - 1));
  return m;
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"calendar" | "list">("list");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [showAdd, setShowAdd] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()));
  const [form, setForm] = useState({
    customer_id: "",
    customer_name: "",
    customer_phone: "",
    service_id: "",
    date: todayStr,
    time_start: "",
    notes: "",
  });

  useEffect(() => {
    Promise.all([fetchAppointments(), fetchServices(), fetchCustomers()]);
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await fetch("/api/appointments");
      const json = await res.json();
      if (json.error) toast.error("Gagal memuat appointment.");
      else setAppointments(json.data || []);
    } catch {
      toast.error("Gagal memuat appointment.");
    }
    setLoading(false);
  };

  const fetchServices = async () => {
    try {
      const res = await fetch("/api/admin/services");
      const json = await res.json();
      if (!json.error) setServices((json.data || []).filter((s: Service) => s.active));
    } catch {}
  };

  const fetchCustomers = async () => {
    try {
      // Use anon key for simple customer fetch
      const res = await fetch("/api/appointments"); // temp — customers would need own API
      // For now we just load appointments; customers come from the booking form
    } catch {}
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Status diupdate.");
      fetchAppointments();
    } catch {
      toast.error("Gagal update status.");
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.service_id || !form.date || !form.time_start) {
      toast.error("Service, tanggal, dan waktu wajib diisi.");
      return;
    }

    // Create customer first if name provided
    let customerId = form.customer_id;
    if (!customerId && form.customer_name) {
      try {
        const res = await fetch("/api/appointments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            // Will be handled by the appointments POST handler
            customer_name: form.customer_name,
            customer_phone: form.customer_phone,
          }),
        });
      } catch {}
    }

    try {
      const service = services.find((s) => s.id === form.service_id);
      const duration = service?.duration_min || 30;
      const timeEnd = addMinutes(form.time_start, duration);

      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: customerId || "00000000-0000-0000-0000-000000000000",
          service_id: form.service_id,
          date: form.date,
          time_start: form.time_start,
          time_end: timeEnd,
          status: "confirmed",
          notes: form.notes,
        }),
      });
      const json = await res.json();
      if (json.error) {
        toast.error(json.error);
      } else {
        toast.success("Appointment berhasil dibuat.");
        setShowAdd(false);
        setForm({ customer_id: "", customer_name: "", customer_phone: "", service_id: "", date: todayStr, time_start: "", notes: "" });
        fetchAppointments();
      }
    } catch {
      toast.error("Gagal membuat appointment.");
    }
  };

  // Week navigation
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  const prevWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() - 7);
    setWeekStart(d);
  };

  const nextWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 7);
    setWeekStart(d);
  };

  // Filter appointments
  const filtered = appointments.filter((a) => {
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    if (view === "list" && selectedDate && a.date !== selectedDate) return false;
    return true;
  });

  // Count per day for calendar
  const countsByDate: Record<string, number> = {};
  appointments.forEach((a) => {
    countsByDate[a.date] = (countsByDate[a.date] || 0) + 1;
  });

  const getServiceName = (apt: Appointment) => apt.service_name || services.find((s) => s.id === apt.service_id)?.name || "-";
  const getCustomerName = (apt: Appointment) => apt.customer_name || apt.customer_id?.slice(0, 8) + "..." || "-";

  const stats = {
    total: appointments.length,
    today: appointments.filter((a) => a.date === todayStr).length,
    pending: appointments.filter((a) => a.status === "pending").length,
    completed: appointments.filter((a) => a.status === "completed").length,
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-900">Appointment</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Kelola semua appointment pasien.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:bg-black active:scale-[0.98]"
          >
            <Plus size={16} weight="bold" />
            Appointment Baru
          </button>
        </div>
      </div>

      {/* Stats Mini */}
      <div className="mt-6 grid grid-cols-4 gap-3">
        {[
          { label: "Total", value: stats.total, color: "text-brand-900" },
          { label: "Hari Ini", value: stats.today, color: "text-brand-600" },
          { label: "Pending", value: stats.pending, color: "text-yellow-600" },
          { label: "Selesai", value: stats.completed, color: "text-green-600" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-brand-200/40 bg-white p-4 text-center">
            <p className={cn("text-2xl font-semibold", s.color)}>{s.value}</p>
            <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      {/* Toolbar: view toggle + filters */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="flex rounded-full border border-brand-200/60 bg-white p-1">
          <button
            onClick={() => setView("list")}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-medium transition-colors",
              view === "list" ? "bg-brand-100 text-brand-800" : "text-muted-foreground hover:text-brand-700"
            )}
          >
            List
          </button>
          <button
            onClick={() => setView("calendar")}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-medium transition-colors",
              view === "calendar" ? "bg-brand-100 text-brand-800" : "text-muted-foreground hover:text-brand-700"
            )}
          >
            Kalender
          </button>
        </div>

        {view === "list" && (
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-full border border-brand-200/60 bg-white px-4 py-1.5 text-xs font-medium text-brand-800 outline-none"
          />
        )}

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-full border border-brand-200/60 bg-white px-4 py-1.5 text-xs font-medium text-brand-800 outline-none"
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* Calendar View */}
      {view === "calendar" && (
        <div className="mt-6 rounded-[1.5rem] border border-brand-200/40 bg-white p-6">
          {/* Week nav */}
          <div className="mb-6 flex items-center justify-between">
            <button onClick={prevWeek} className="rounded-lg p-2 text-muted-foreground hover:bg-brand-50">
              <CaretLeft size={18} weight="bold" />
            </button>
            <p className="text-sm font-medium text-brand-800">
              {weekDays[0].toLocaleDateString("id-ID", { day: "numeric", month: "short" })} –{" "}
              {weekDays[6].toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
            </p>
            <button onClick={nextWeek} className="rounded-lg p-2 text-muted-foreground hover:bg-brand-50">
              <CaretRight size={18} weight="bold" />
            </button>
          </div>

          {/* Week grid */}
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((day) => {
              const ds = toDateStr(day);
              const isToday = ds === todayStr;
              const count = countsByDate[ds] || 0;
              const isSelected = ds === selectedDate;
              return (
                <button
                  key={ds}
                  onClick={() => { setSelectedDate(ds); setView("list"); }}
                  className={cn(
                    "rounded-2xl p-3 text-center transition-colors",
                    isToday && "ring-2 ring-brand-400 ring-inset",
                    isSelected ? "bg-brand-100" : "hover:bg-brand-50"
                  )}
                >
                  <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"][day.getDay()]}
                  </p>
                  <p className={cn("mt-1 text-lg font-semibold", isToday ? "text-brand-700" : "text-brand-900")}>
                    {day.getDate()}
                  </p>
                  {count > 0 && (
                    <div className="mx-auto mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-semibold text-white">
                      {count}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* List View — filtered by date */}
      {view === "list" && (
        <div className="mt-6 rounded-[1.5rem] border border-brand-200/40 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-medium text-brand-900">
              {selectedDate === todayStr
                ? "Appointment Hari Ini"
                : new Date(selectedDate + "T00:00").toLocaleDateString("id-ID", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
            </h3>
            <span className="text-xs text-muted-foreground">{filtered.length} appointment</span>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-xl bg-brand-100" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center">
              <CalendarIcon size={40} weight="duotone" className="mx-auto text-brand-300" />
              <p className="mt-3 text-sm text-muted-foreground">
                Tidak ada appointment{statusFilter !== "all" ? ` dengan status "${STATUS_LABELS[statusFilter]}"` : ""} di tanggal ini.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-brand-100 text-left text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    <th className="pb-3 pr-4 font-medium">No. Booking</th>
                    <th className="pb-3 pr-4 font-medium">Waktu</th>
                    <th className="pb-3 pr-4 font-medium">Pasien</th>
                    <th className="pb-3 pr-4 font-medium">Layanan</th>
                    <th className="pb-3 pr-4 font-medium">Status</th>
                    <th className="pb-3 font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((apt) => (
                    <tr key={apt.id} className="border-b border-brand-50 last:border-0">
                      <td className="py-3 pr-4 font-mono text-xs font-medium text-brand-700">
                        {apt.booking_number || apt.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-brand-800">
                        {apt.time_start?.slice(0, 5)} – {apt.time_end?.slice(0, 5)}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-brand-900">{getCustomerName(apt)}</p>
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">{getServiceName(apt)}</td>
                      <td className="py-3 pr-4">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                            STATUS_COLORS[apt.status] || STATUS_COLORS.pending
                          )}
                        >
                          {STATUS_LABELS[apt.status] || apt.status}
                        </span>
                      </td>
                      <td className="py-3">
                        <select
                          value={apt.status}
                          onChange={(e) => updateStatus(apt.id, e.target.value)}
                          className="rounded-lg border border-brand-200/60 bg-white px-2 py-1 text-xs outline-none"
                        >
                          {Object.entries(STATUS_LABELS).map(([k, l]) => (
                            <option key={k} value={k}>{l}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* All Appointments (unfiltered) */}
      <div className="mt-8 rounded-[1.5rem] border border-brand-200/40 bg-white p-6">
        <h3 className="mb-6 text-lg font-medium text-brand-900">Semua Appointment</h3>
        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-brand-100" />
            ))}
          </div>
        ) : appointments.filter((a) => statusFilter === "all" || a.status === statusFilter).length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-muted-foreground">Belum ada appointment.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-brand-100 text-left text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">No. Booking</th>
                  <th className="pb-3 pr-4 font-medium">Tanggal</th>
                  <th className="pb-3 pr-4 font-medium">Pasien</th>
                  <th className="pb-3 pr-4 font-medium">Layanan</th>
                  <th className="pb-3 pr-4 font-medium">Waktu</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {appointments
                  .filter((a) => statusFilter === "all" || a.status === statusFilter)
                  .slice(0, 50)
                  .map((apt) => (
                    <tr key={apt.id} className="border-b border-brand-50 last:border-0 cursor-pointer hover:bg-brand-50/50 transition-colors" onClick={() => setSelectedAppointment(apt)}>
                      <td className="py-3 pr-4 font-mono text-xs font-medium text-brand-700">
                        {apt.booking_number || apt.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">
                        {new Date(apt.date).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-brand-900">{getCustomerName(apt)}</p>
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">{getServiceName(apt)}</td>
                      <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">
                        {apt.time_start?.slice(0, 5)}
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          value={apt.status}
                          onChange={(e) => updateStatus(apt.id, e.target.value)}
                          className={cn(
                            "rounded-lg border px-2 py-1 text-xs font-medium outline-none",
                            STATUS_COLORS[apt.status] || STATUS_COLORS.pending
                          )}
                        >
                          {Object.entries(STATUS_LABELS).map(([k, l]) => (
                            <option key={k} value={k}>{l}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3">
                        <button
                          onClick={() => setSelectedAppointment(apt)}
                          className="rounded-lg px-2 py-1 text-xs text-brand-600 transition-colors hover:bg-brand-50"
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Appointment Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <div className="w-full max-w-lg rounded-[2rem] border border-brand-200/60 bg-white p-8">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-brand-900">Appointment Baru</h3>
              <button onClick={() => setShowAdd(false)} className="rounded-lg p-1 text-muted-foreground hover:bg-brand-50">
                <X size={18} weight="bold" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-800">Nama Pasien</label>
                <input
                  type="text"
                  required
                  value={form.customer_name}
                  onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
                  placeholder="Nama lengkap pasien"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-800">No. Telepon</label>
                <input
                  type="tel"
                  value={form.customer_phone}
                  onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                  className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
                  placeholder="0812-3456-7890"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-800">Layanan</label>
                <select
                  required
                  value={form.service_id}
                  onChange={(e) => setForm({ ...form, service_id: e.target.value })}
                  className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
                >
                  <option value="">Pilih layanan...</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.duration_min} mnt — Rp {s.price.toLocaleString("id-ID")})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-brand-800">Tanggal</label>
                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-brand-800">Jam Mulai</label>
                  <input
                    type="time"
                    required
                    value={form.time_start}
                    onChange={(e) => setForm({ ...form, time_start: e.target.value })}
                    className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-800">Catatan</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={2}
                  className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400"
                  placeholder="Opsional..."
                />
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
                  Buat Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" onClick={() => setSelectedAppointment(null)}>
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[2rem] border border-brand-200/60 bg-white p-8 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-brand-900">Detail Appointment</h3>
                {selectedAppointment.booking_number && (
                  <p className="mt-0.5 font-mono text-sm font-medium text-brand-600">{selectedAppointment.booking_number}</p>
                )}
              </div>
              <button onClick={() => setSelectedAppointment(null)} className="rounded-lg p-2 text-muted-foreground hover:bg-brand-50">
                <X size={18} weight="bold" />
              </button>
            </div>

            <div className="space-y-5">
              {/* Status badge */}
              <div className="flex items-center gap-2">
                <span className={cn("inline-flex rounded-full border px-3 py-1 text-xs font-medium", STATUS_COLORS[selectedAppointment.status] || STATUS_COLORS.pending)}>
                  {STATUS_LABELS[selectedAppointment.status] || selectedAppointment.status}
                </span>
                <select
                  value={selectedAppointment.status}
                  onChange={(e) => { updateStatus(selectedAppointment.id, e.target.value); setSelectedAppointment({ ...selectedAppointment, status: e.target.value }); }}
                  className="rounded-lg border border-brand-200/60 bg-white px-2 py-1 text-xs outline-none"
                >
                  {Object.entries(STATUS_LABELS).map(([k, l]) => (
                    <option key={k} value={k}>{l}</option>
                  ))}
                </select>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-4 rounded-2xl bg-brand-50/40 p-4">
                <div className="flex items-start gap-3">
                  <CalendarIcon size={18} weight="duotone" className="mt-0.5 text-brand-500 shrink-0" />
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">Tanggal</p>
                    <p className="mt-0.5 text-sm font-medium text-brand-900">
                      {new Date(selectedAppointment.date).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock size={18} weight="duotone" className="mt-0.5 text-brand-500 shrink-0" />
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">Waktu</p>
                    <p className="mt-0.5 text-sm font-medium text-brand-900">
                      {selectedAppointment.time_start?.slice(0, 5)} – {selectedAppointment.time_end?.slice(0, 5)} WIB
                    </p>
                  </div>
                </div>
              </div>

              {/* Customer info */}
              <div className="rounded-2xl border border-brand-200/40 p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <User size={18} weight="duotone" className="mt-0.5 text-brand-500 shrink-0" />
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">Pasien</p>
                    <p className="mt-0.5 text-sm font-medium text-brand-900">{selectedAppointment.customer_name || getCustomerName(selectedAppointment)}</p>
                  </div>
                </div>
                {selectedAppointment.customer_phone && (
                  <div className="flex items-start gap-3">
                    <Phone size={18} weight="duotone" className="mt-0.5 text-brand-500 shrink-0" />
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">Telepon</p>
                      <p className="mt-0.5 text-sm font-medium text-brand-900">{selectedAppointment.customer_phone}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Service */}
              <div className="rounded-2xl border border-brand-200/40 p-4">
                <div className="flex items-start gap-3">
                  <Receipt size={18} weight="duotone" className="mt-0.5 text-brand-500 shrink-0" />
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">Layanan</p>
                    <p className="mt-0.5 text-sm font-medium text-brand-900">{getServiceName(selectedAppointment)}</p>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {selectedAppointment.notes && (
                <div className="rounded-2xl border border-brand-200/40 p-4">
                  <div className="flex items-start gap-3">
                    <Note size={18} weight="duotone" className="mt-0.5 text-brand-500 shrink-0" />
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">Catatan</p>
                      <p className="mt-0.5 text-sm text-brand-800">{selectedAppointment.notes}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Proof */}
              {selectedAppointment.payment_proof_url && (
                <div className="rounded-2xl border border-brand-200/40 p-4">
                  <div className="flex items-start gap-3 mb-3">
                    <ImageIcon size={18} weight="duotone" className="mt-0.5 text-brand-500 shrink-0" />
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">Bukti Pembayaran</p>
                    </div>
                  </div>
                  <img
                    src={selectedAppointment.payment_proof_url}
                    alt="Bukti Pembayaran"
                    className="w-full rounded-xl border border-brand-100 object-cover max-h-64"
                  />
                </div>
              )}

              {/* Metadata */}
              <div className="rounded-2xl bg-brand-50/40 p-4">
                <div className="flex items-start gap-3">
                  <Hash size={18} weight="duotone" className="mt-0.5 text-brand-400 shrink-0" />
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">ID Appointment</p>
                    <p className="mt-0.5 font-mono text-xs text-brand-500">{selectedAppointment.id}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Dibuat: {new Date(selectedAppointment.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setSelectedAppointment(null)}
                className="flex-1 rounded-full border border-brand-200 bg-white py-2.5 text-sm font-medium text-brand-800 transition-colors hover:bg-brand-50"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function addMinutes(time: string, mins: number): string {
  const [h, m] = time.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m + mins, 0, 0);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
