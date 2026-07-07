"use client";

import { useState } from "react";
import { AdminSidebar } from "@/components/admin-sidebar";
import { List } from "@phosphor-icons/react";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-[100dvh] bg-brand-50/30">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 p-6 md:p-8">
        <button
          onClick={() => setSidebarOpen(true)}
          className="mb-6 rounded-xl border border-brand-200/60 bg-white p-2 md:hidden"
        >
          <List size={20} weight="bold" />
        </button>
        {children}
      </div>
    </div>
  );
}
