import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { Toaster } from "@/components/ui/sonner";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center px-6">
        <div className="max-w-md">
          <p className="text-lg font-medium text-brand-800">Supabase Belum Dikonfigurasi</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Atur <code className="rounded bg-muted px-1.5 py-0.5 text-xs">NEXT_PUBLIC_SUPABASE_URL</code> dan{' '}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di{' '}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs">.env.local</code> terlebih dahulu.
          </p>
        </div>
      </div>
    );
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} },
  });
  const { data: { user } } = await supabase.auth.getUser();

  const pathname = (await headers()).get("x-pathname") || "";
  const isLoginPage = pathname.startsWith("/admin/login");

  if (!user && !isLoginPage) redirect("/admin/login");

  // Login page renders without sidebar
  if (isLoginPage) return <>{children}</>;

  return (
    <AdminShell>
      <Toaster position="top-right" richColors />
      {children}
    </AdminShell>
  );
}
