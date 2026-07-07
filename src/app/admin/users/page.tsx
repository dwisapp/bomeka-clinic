import type { Metadata } from "next";
import UsersPage from "@/components/users-page";

export const metadata: Metadata = {
  title: "Manajemen User",
  robots: "noindex, nofollow",
};

export default function Page() {
  return <UsersPage />;
}
