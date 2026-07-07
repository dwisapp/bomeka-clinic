"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import {
  Calendar as CalendarIcon,
  Clock,
  CurrencyCircleDollar,
  Users,
} from "@phosphor-icons/react";
import { SERVICES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type Appointment = {
  id: string;
  customer_name?: string;
  customer_phone?: string;
  service_name?: string;
  date: string;
  time_start: string;
  time_end: string;
  status: string;
  notes?: string | null;
};

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  "in-progress": "bg-brand-50 text-brand-700 border-brand-200",
  completed: "bg-green-50 text-green-700 border-green-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
  "no-show": "bg-gray-50 text-gray-700 border-gray-200",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Dikonfirmasi",
  "in-progress": "Sedang Berlangsung",
  completed: "Selesai",
  cancelled: "Dibatalkan",
  "no-show": "Tidak Hadir",
};

export default function DashboardPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await fetch("/api/appointments");
      const json = await res.json();
      if (json.error) {
        toast.error("Gagal memuat data appointment.");
      } else {
        setAppointments(json.data || []);
      }
    } catch {
      toast.error("Gagal memuat data appointment.");
    }
    setLoading(false);
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Status berhasil diupdate.");
      fetchAppointments();
    } catch {
      toast.error("Gagal update status.");
    }
  };

  const today = new Date().toISOString().split("T")[0];
  const todayAppointments = appointments.filter((a) => a.date === today);
  const stats = {
    total: appointments.length,
    today: todayAppointments.length,
    completed: appointments.filter((a) => a.status === "completed").length,
    pending: appointments.filter((a) => a.status === "pending").length,
  };

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-brand-900">Dashboard Overview</h1>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Appointment", value: stats.total, icon: CalendarIcon },
            { label: "Hari Ini", value: stats.today, icon: Clock },
            { label: "Selesai", value: stats.completed, icon: Users },
            { label: "Pending", value: stats.pending, icon: CurrencyCircleDollar },
          ].map((stat) => (
            <div key={stat.label} className="rounded-[1.25rem] border border-brand-200/40 bg-white p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                  <stat.icon size={20} weight="duotone" />
                </div>
                <div>
                  <p className="text-2xl font-semibold text-brand-900">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Appointment Table */}
        <div className="mt-8 rounded-[1.5rem] border border-brand-200/40 bg-white p-6">
          <h3 className="mb-6 text-lg font-medium text-brand-900">Appointment Hari Ini</h3>

          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-xl bg-brand-100" />
              ))}
            </div>
          ) : todayAppointments.length === 0 ? (
            <div className="py-12 text-center">
              <CalendarIcon size={40} weight="duotone" className="mx-auto text-brand-300" />
              <p className="mt-3 text-sm text-muted-foreground">Belum ada appointment hari ini.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-brand-100 text-left text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    <th className="pb-3 pr-4 font-medium">Pasien</th>
                    <th className="pb-3 pr-4 font-medium">Layanan</th>
                    <th className="pb-3 pr-4 font-medium">Waktu</th>
                    <th className="pb-3 pr-4 font-medium">Status</th>
                    <th className="pb-3 font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {todayAppointments.map((apt) => (
                    <tr key={apt.id} className="border-b border-brand-50">
                      <td className="py-3 pr-4">
                        <p className="font-medium text-brand-900">{apt.customer_name || "-"}</p>
                        <p className="text-xs text-muted-foreground">{apt.customer_phone || "-"}</p>
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">{apt.service_name || SERVICES[0]?.title || "-"}</td>
                      <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">
                        {apt.time_start?.slice(0, 5)} - {apt.time_end?.slice(0, 5)}
                      </td>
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
                          {Object.entries(STATUS_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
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

        {/* All Appointments */}
        <div className="mt-8 rounded-[1.5rem] border border-brand-200/40 bg-white p-6">
          <h3 className="mb-6 text-lg font-medium text-brand-900">Semua Appointment</h3>
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-xl bg-brand-100" />
              ))}
            </div>
          ) : appointments.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-muted-foreground">Belum ada appointment.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-brand-100 text-left text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    <th className="pb-3 pr-4 font-medium">Tanggal</th>
                    <th className="pb-3 pr-4 font-medium">Pasien</th>
                    <th className="pb-3 pr-4 font-medium">Layanan</th>
                    <th className="pb-3 pr-4 font-medium">Waktu</th>
                    <th className="pb-3 pr-4 font-medium">Status</th>
                    <th className="pb-3 font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.slice(0, 20).map((apt) => (
                    <tr key={apt.id} className="border-b border-brand-50">
                      <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">
                        {new Date(apt.date).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-brand-900">{apt.customer_name || "-"}</p>
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">{apt.service_name || "-"}</td>
                      <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">
                        {apt.time_start?.slice(0, 5)}
                      </td>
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
                          {Object.entries(STATUS_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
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
    </>
  );
}
