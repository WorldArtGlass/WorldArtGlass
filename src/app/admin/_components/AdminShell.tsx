"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Building2, Contact, FileText, Gauge, Globe, Images, Inbox, LayoutTemplate, Menu, Power, Tags, Video, Wrench, X } from "lucide-react";
import { GoldRibbon } from "./decor";
import { goldGradient } from "./ui-classes";

const menu = [
  {
    title: "",
    items: [
      { href: "/admin", label: "Dashboard", icon: Gauge },
      { href: "/admin/leads", label: "Contact Leads", icon: Inbox },
    ],
  },
  {
    title: "Gallery",
    items: [
      { href: "/admin/gallery", label: "Photo Albums", icon: Images },
      { href: "/admin/videos", label: "Site Videos", icon: Video },
      { href: "/admin/categories", label: "Categories", icon: Tags },
    ],
  },
  {
    title: "Website pages",
    items: [
      { href: "/admin/pages", label: "Page Text & Images", icon: FileText },
      { href: "/admin/highlights", label: "Home & Why Us", icon: LayoutTemplate },
      { href: "/admin/content/project", label: "Projects", icon: Building2 },
      { href: "/admin/content/service", label: "Services", icon: Wrench },
      { href: "/admin/settings", label: "Contact & Social", icon: Contact },
    ],
  },
];

type Props = { email: string; newLeads: number; logoutAction: () => Promise<void>; children: React.ReactNode };

export default function AdminShell({ email, newLeads, logoutAction, children }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // The page behind the open menu should not scroll with it.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="sticky top-0 z-30 flex items-center justify-between bg-[#0B1B2B] px-4 py-3 text-white lg:hidden">
        <span className="font-extrabold text-[#D4AF37]">World Art Glass</span>
        <button type="button" aria-label="Open menu" onClick={() => setOpen(true)} className="relative rounded-lg border border-white/25 p-2">
          <Menu className="h-5 w-5" />
          {newLeads > 0 && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-rose-500" />}
        </button>
      </div>

      {open && <button type="button" aria-label="Close menu" className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 max-w-[85vw] flex-col border-r border-[#D4AF37]/20 bg-gradient-to-b from-[#07121e] via-[#0B1B2B] to-[#07121e] text-white transition-transform lg:visible lg:translate-x-0 lg:rounded-r-2xl ${
          open ? "translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex shrink-0 items-center justify-between px-5 pt-5">
          <Link href="/admin" onClick={() => setOpen(false)} className="block">
            <span className="relative block h-14 w-44">
              <Image src="/images/world_art_glass_official_logo.png" alt="World Art Glass" fill priority sizes="176px" className="object-contain object-left" />
            </span>
            <span className="mt-1 block text-xs font-bold uppercase tracking-[0.24em] text-white/60">Admin Panel</span>
          </Link>
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="rounded-lg p-1.5 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>
        <GoldRibbon className="h-6 shrink-0" />

        <nav aria-label="Admin" className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
          {menu.map((group) => (
            <div key={group.title || "top"} className="mb-4">
              {group.title && (
                <p className="mx-3 mb-2 border-b border-white/15 pb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-white/50">{group.title}</p>
              )}
              <ul className="space-y-1">
                {group.items.map(({ href, label, icon: Icon }) => {
                  const active = href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-semibold transition ${
                          active ? `${goldGradient} text-[#0B1B2B] shadow-[0_0_20px_rgba(212,175,55,0.35)]` : "text-white/85 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <Icon className="h-5 w-5 shrink-0" strokeWidth={1.8} />
                        {label}
                        {href === "/admin/leads" && newLeads > 0 && (
                          <span className="ml-auto rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold leading-none text-white">
                            {newLeads} new
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <GoldRibbon className="h-5 shrink-0 -scale-x-100" />
        <div className="shrink-0 space-y-3 px-4 pb-4 pt-1">
          <p className="flex items-center gap-3" title={email}>
            <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#F3D98B] font-bold uppercase text-[#0B1B2B]">
              {email.charAt(0)}
            </span>
            <span className="min-w-0 truncate text-xs text-white/80">{email}</span>
          </p>
          <div className="flex gap-2">
            <a href="/gallery" target="_blank" className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37] py-2 text-xs font-bold transition hover:bg-[#D4AF37]/15">
              <Globe className="h-4 w-4" aria-hidden="true" /> Website
              <ArrowUpRight className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
            </a>
            <form action={logoutAction} className="flex-1">
              <button className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/25 py-2 text-xs font-bold transition hover:border-rose-400 hover:text-rose-300">
                <Power className="h-4 w-4" /> Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="min-w-0 lg:pl-64">
        <main className="mx-auto w-full max-w-7xl space-y-5 px-3 py-3 sm:px-5 sm:py-5">{children}</main>
      </div>
    </div>
  );
}
