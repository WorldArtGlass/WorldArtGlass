import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-ui min-h-screen bg-slate-100 text-slate-900">{children}</div>;
}
