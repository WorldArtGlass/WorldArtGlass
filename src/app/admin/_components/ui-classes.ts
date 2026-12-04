// Shared class names, usable from server and client components.
export const goldGradient = "bg-gradient-to-br from-[#F3D98B] via-[#D4AF37] to-[#B8892B]";

export const panel = "rounded-2xl border border-slate-200/70 bg-white shadow-[0_6px_20px_rgba(11,27,43,0.08)]";
export const card = `${panel} p-4 sm:p-5`;

export const input =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 max-sm:text-[16px] placeholder:text-slate-400 outline-none transition focus:border-[#D4AF37] focus:ring-4 focus:ring-[#D4AF37]/20";

export const button =
  "inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";
export const primary = `${button} ${goldGradient} text-[#0B1B2B] shadow-md shadow-[#B8892B]/25 hover:brightness-105`;
export const secondary = `${button} bg-white border border-slate-300 text-slate-700 hover:border-[#D4AF37] hover:text-[#0B1B2B]`;
export const danger = `${button} bg-white border border-rose-200 text-rose-600 hover:bg-rose-50`;

/** Square button holding one icon. */
export const iconBtn =
  "grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-[#0B1B2B] transition cursor-pointer hover:border-[#D4AF37] hover:bg-[#F3D98B]/30 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-slate-200 disabled:hover:bg-white";

/** Buttons that sit on the dark page banner. */
export const bannerBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-[#0B1B2B]/70 px-4 py-2.5 text-sm font-bold text-white transition cursor-pointer hover:border-[#D4AF37] hover:text-[#D4AF37]";

/** Table look shared by every list screen. */
export const tableWrap = `${panel} overflow-x-auto`;
export const table = "w-full border-collapse text-sm";
export const thead = "bg-[#0B1B2B] text-white";
export const th = "px-4 py-3 text-left text-xs font-bold uppercase tracking-wider whitespace-nowrap";
export const tr = "border-t border-slate-100 transition hover:bg-amber-50/40";
export const td = "px-4 py-2.5 align-middle";
