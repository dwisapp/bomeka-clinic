"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  CalendarCheck,
  Gear,
  SignOut,
  Layout,
  X,
  ShieldCheck,
  Stethoscope,
  Gift,
  ImageSquare,
  SquaresFour,
  Newspaper,
  CalendarPlus,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Overview", icon: Layout, roles: ["superadmin", "admin", "staff", "viewer"] },
  { href: "/admin/appointments", label: "Appointment", icon: CalendarCheck, roles: ["superadmin", "admin", "staff"] },
  { href: "/admin/services", label: "Manajemen Service", icon: Stethoscope, roles: ["superadmin", "admin"] },
  { href: "/admin/service-categories", label: "Kategori Layanan", icon: SquaresFour, roles: ["superadmin", "admin"] },
  { href: "/admin/hero-slides", label: "Hero Slider", icon: ImageSquare, roles: ["superadmin", "admin"] },
  { href: "/admin/promos", label: "Banner Promo", icon: Gift, roles: ["superadmin", "admin"] },
  { href: "/admin/news", label: "News & Events", icon: Newspaper, roles: ["superadmin", "admin"] },
  { href: "/admin/events", label: "Events", icon: CalendarPlus, roles: ["superadmin", "admin"] },
  { href: "/admin/users", label: "Manajemen User", icon: ShieldCheck, roles: ["superadmin"] },
  { href: "/admin/settings", label: "Pengaturan", icon: Gear, roles: ["superadmin", "admin"] },
];

export function AdminSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        (async () => {
          try {
            const { data: roleData } = await supabase
              .from("user_roles")
              .select("role")
              .eq("user_id", data.user.id)
              .maybeSingle();
            setRole(roleData?.role || "staff");
          } catch {
            setRole("staff");
          }
        })();
      }
    });
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  // Saat role masih null (loading), tampilkan semua menu.
  // Setiap halaman punya guard sendiri untuk non-superadmin.
  const visibleItems = NAV_ITEMS.filter((item) => {
    if (role === null) return true;
    return item.roles.includes(role);
  });

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-black/30 md:hidden" onClick={onClose} />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 border-r border-brand-200/60 bg-white transition-transform duration-300 md:relative md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-brand-800">Bomeka Admin</h2>
              {role && (
                <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.12em] text-brand-500">
                  {role}
                </p>
              )}
            </div>
            <button onClick={onClose} className="rounded-lg p-1 text-muted-foreground hover:bg-brand-50 md:hidden">
              <X size={20} weight="bold" />
            </button>
          </div>

          <nav className="mt-10 flex-1 space-y-1">
            {visibleItems.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <button
                  key={item.href}
                  onClick={() => {
                    router.push(item.href);
                    onClose();
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-brand-100 text-brand-800"
                      : "text-muted-foreground hover:bg-brand-50 hover:text-brand-700"
                  )}
                >
                  <item.icon size={18} weight={active ? "duotone" : "regular"} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-brand-100 pt-4">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <SignOut size={18} weight="duotone" />
              Keluar
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
