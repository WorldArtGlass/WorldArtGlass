"use client";

import React, { useActionState, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Images, Loader2, Lock, Mail, ShieldCheck, Video, Wrench } from "lucide-react";
import { signIn } from "@/app/admin/actions";

const features = [
  { icon: Images, text: "Gallery albums and site photos" },
  { icon: Video, text: "Execution videos and categories" },
  { icon: Wrench, text: "Projects and service pages" },
];

const field =
  "w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#C5A059] focus:bg-white focus:ring-4 focus:ring-[#D4AF37]/15";
const fieldIcon = "pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400";

function Logo({ className, align = "object-left" }: { className: string; align?: string }) {
  return (
    <div className={`relative ${className}`}>
      <Image src="/images/world_art_glass_official_logo.png" alt="World Art Glass Hyderabad" fill priority className={`object-contain ${align}`} />
    </div>
  );
}

export default function LoginPage() {
  const [state, action, pending] = useActionState(signIn, null);
  // Controlled so the email stays filled in after a wrong password.
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1.1fr_1fr]">
      {/* Brand panel (large screens) */}
      <section className="relative hidden overflow-hidden bg-[#0B1B2B] text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <Image src="/images/hero_luxury_terrace_v2.jpg" alt="" fill priority sizes="55vw" className="object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B2B] via-[#0B1B2B]/80 to-[#0B1B2B]/40" />

        <Logo className="z-10 h-16 w-64" />

        <div className="relative z-10 max-w-md">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#D4AF37]">Website Dashboard</p>
          <h2 className="text-3xl font-extrabold leading-tight xl:text-4xl">Manage your website in one place</h2>
          <ul className="mt-8 space-y-3">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-slate-200">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#D4AF37]">
                  <Icon className="h-4 w-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-slate-400">Architectural glass solutions in Hyderabad since 2007</p>
      </section>

      {/* Form */}
      <section className="flex flex-col items-center justify-center bg-[#0B1B2B] px-4 py-10 lg:bg-white lg:px-10">
        <Logo className="mb-8 h-16 w-60 lg:hidden" align="object-center" />

        <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl sm:p-8 lg:p-0 lg:shadow-none">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0B1B2B]">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500">Sign in to continue to the dashboard.</p>

          <form action={action} className="mt-7 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-bold text-slate-700">
                Email
              </label>
              <div className="relative">
                <Mail className={fieldIcon} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoFocus
                  autoComplete="username"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={field}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-bold text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className={fieldIcon} />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className={`${field} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-2 text-slate-400 hover:text-[#0B1B2B]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {state?.error && !pending && (
              <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {state.error}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E5C158] to-[#C5A059] py-3.5 text-sm font-extrabold text-[#0B1B2B] shadow-lg shadow-[#D4AF37]/25 transition hover:brightness-105 disabled:cursor-wait disabled:opacity-70"
            >
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              {pending ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Authorised staff only
          </p>
          <Link href="/" className="mt-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0B1B2B]">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to website
          </Link>
        </div>
      </section>
    </main>
  );
}
