import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Inject x-pathname header so Server Components can read the current path
 * without relying on client-side window.location. Used by admin layout
 * to avoid redirect loops on /admin/login.
 */
export default function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set("x-pathname", request.nextUrl.pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: "/admin/:path*",
};
