// Page banner, status badge and wave decorations. No hooks, so both server and
// client components can use them.
import React from "react";
import Image from "next/image";
import { LayoutGrid, Table2, type LucideIcon } from "lucide-react";
import { goldGradient, panel } from "./ui-classes";

type BannerProps = {
  icon?: LucideIcon;
  title: string;
  gold?: string;
  text?: string;
  children?: React.ReactNode;
};

/** Dark banner at the top of a screen. `gold` is the part of the title shown in gold. */
export function PageBanner({ icon: Icon, title, gold, text, children }: BannerProps) {
  return (
    <header className="relative isolate flex min-h-32 flex-wrap items-center justify-between gap-4 overflow-hidden rounded-2xl bg-[#0B1B2B] px-4 py-5 text-white shadow-lg sm:px-7">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 -z-10 w-full opacity-20 md:w-3/5 md:opacity-70 md:[mask-image:linear-gradient(to_right,transparent,black_45%,black_75%,transparent)]"
      >
        <Image src="/images/hero_luxury_terrace_v2.jpg" alt="" fill priority sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
      </div>
      <div className="flex min-w-0 items-center gap-4">
        {Icon && (
          <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-[#0B1B2B] shadow-[0_0_22px_rgba(212,175,55,0.45)] max-sm:hidden ${goldGradient}`}>
            <Icon className="h-7 w-7" aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0 break-words">
          <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl">
            {title} {gold && <span className="text-[#D4AF37]">{gold}</span>}
          </h1>
          {text && <p className="mt-1 text-sm text-white/80">{text}</p>}
        </div>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

/** A filled swell with a fine line, for the bottom corner of a card. Colour follows "text-*". */
export function SoftWave({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 50" preserveAspectRatio="none" className={`pointer-events-none absolute bottom-0 right-0 ${className}`}>
      <path d="M0,50 C55,48 85,34 125,20 C155,10 180,10 200,14 L200,50 Z" fill="currentColor" opacity="0.13" />
      <path d="M0,50 C55,48 85,34 125,20 C155,10 180,10 200,14" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.55" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function GoldRibbon({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 270 40" preserveAspectRatio="none" className={`pointer-events-none block w-full text-[#D4AF37] ${className}`}>
      <path d="M0,18 C60,34 130,38 190,20 C220,10 245,6 270,10" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.8" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function StatusBadge({ published, className = "" }: { published: boolean; className?: string }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-sm ${published ? "bg-emerald-500 text-white" : "bg-slate-700 text-white"} ${className}`}>
      {published ? "Visible" : "Hidden"}
    </span>
  );
}

type StatProps = { icon: LucideIcon; label: string; value: number; active?: boolean };

/** Inside of a count card. */
export function StatContent({ icon: Icon, label, value, active }: StatProps) {
  return (
    <>
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${active ? `${goldGradient} text-[#0B1B2B]` : "bg-[#0B1B2B] text-[#D4AF37]"}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-2xl font-extrabold leading-tight text-[#0B1B2B]">{value}</span>
        <span className="block text-xs text-slate-500">{label}</span>
      </span>
    </>
  );
}

/** A count card that only shows a number. */
export function StatCard(stat: StatProps) {
  return (
    <div className={`${panel} flex items-center gap-3 p-3 sm:p-4`}>
      <StatContent {...stat} />
    </div>
  );
}

/** A count card that doubles as a list filter. */
export function FilterStat({ onClick, ...stat }: StatProps & { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={stat.active}
      onClick={onClick}
      className={`${panel} flex cursor-pointer items-center gap-3 p-3 text-left transition hover:border-[#D4AF37] sm:p-4 ${
        stat.active ? "!border-[#D4AF37] ring-2 ring-[#D4AF37]/30" : ""
      }`}
    >
      <StatContent {...stat} />
    </button>
  );
}

export type ListView = "table" | "grid";

export function ViewToggle({ view, onChange }: { view: ListView; onChange: (view: ListView) => void }) {
  const options = [
    { key: "table" as const, label: "Table", icon: Table2 },
    { key: "grid" as const, label: "Grid", icon: LayoutGrid },
  ];
  return (
    <div role="group" aria-label="View" className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
      {options.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          type="button"
          aria-pressed={view === key}
          onClick={() => onChange(key)}
          className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold transition ${
            view === key ? "bg-[#0B1B2B] text-[#D4AF37] shadow" : "text-slate-600 hover:text-[#0B1B2B]"
          }`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" /> {label}
        </button>
      ))}
    </div>
  );
}
