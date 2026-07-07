import type { Metadata } from "next";
import { LoginPageWrapper } from "@/components/login-page-wrapper";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: "noindex, nofollow",
};

export default function Page() {
  return <LoginPageWrapper />;
}
