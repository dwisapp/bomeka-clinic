"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { loginAction } from "@/app/admin/login/actions";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await loginAction(formData);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Login berhasil.");
      router.push("/admin/dashboard");
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-[100dvh] items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-brand-900">
            Bomeka Admin
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Masuk untuk mengelola dashboard.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brand-800" htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-brand-400 focus:ring-1 focus:ring-brand-400"
              placeholder="Masukkan email"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brand-800" htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full rounded-xl border border-brand-200/60 bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-brand-400 focus:ring-1 focus:ring-brand-400"
              placeholder="Password"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-gray-900 py-3 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:bg-black active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? "Masuk..." : "Masuk"}
          </button>
        </form>
      </div>
    </div>
  );
}
