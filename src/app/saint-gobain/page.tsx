import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import Navbar, { WhatsAppIcon } from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import EnquiryForm from "@/components/EnquiryForm";
import {
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Award,
  Layers,
  Building2,
  FileText,
  Phone,
  Ruler,
  HelpCircle,
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { getPageText, getSettings } from "@/lib/content";
import { jsonLdHtml, siteInfo } from "@/lib/site";

export const metadata: Metadata = {
  title: "Genuine Saint-Gobain Glass Dealer & Fabricator in Hyderabad | World Art Glass",
  description:
    "Authorized supplier and fabricator of 100% genuine Saint-Gobain Toughened Glass, Planilaque Lacquered Glass, ExtraClear Diamant, and Solar Control Glass in Hyderabad.",
  keywords: [
    "Saint-Gobain Glass Dealer in Hyderabad",
    "Toughened Glass Supplier in Hyderabad",
    "Lacquered Glass Supplier in Hyderabad",
    "Glass Company in Hyderabad",
    "Office Glass Partition Contractor"
  ],
};

export default async function SaintGobainPage() {
  const site = siteInfo(await getSettings());
  const { t, items } = await getPageText("saintGobain");
  const products = items.products.map(({ name, category, thicknesses, desc, image, features }) => ({
    name,
    category,
    thicknesses,
    desc,
    image,
    features: (features ?? "").split("\n").filter(Boolean),
  }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Genuine Saint-Gobain Architectural Glass Hyderabad",
    description:
      "Direct supplier and fabricator of 100% genuine Saint-Gobain Toughened Glass, Planilaque Lacquered, Diamant Extra-Clear, and Solar Control Antelio in Hyderabad.",
    brand: {
      "@type": "Brand",
      name: "Saint-Gobain",
    },
    provider: {
      "@type": "HomeAndConstructionBusiness",
      name: "World Art Glass Hyderabad",
      telephone: site.phoneNumber,
      url: "https://www.worldartglass.net",
    },
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }}
      />
      <Navbar />

      {/* Hero Header */}
      <section className="relative bg-[#0B1B2B] text-white overflow-hidden pt-28 sm:pt-36 pb-16 md:pb-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 z-0">
          <Image
            src={t.heroImage}
            alt="Saint-Gobain Glass Hyderabad"
            fill
            className="object-cover object-center opacity-30 mix-blend-luminosity"
            priority
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B2B] via-[#0B1B2B]/85 to-[#0B1B2B]/60 z-0"></div>

        <div className="relative z-10 max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs font-semibold text-[#D4AF37] mb-4 uppercase tracking-wider">
            <Link href="/" className="hover:text-white transition">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-white">Saint-Gobain Glass Solutions</span>
          </nav>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase mb-4 backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5" />
              {t.heroBadge}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight mb-4">
              {t.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed mb-6">
              {t.heroText}
            </p>

            <div className="flex flex-wrap gap-3">
              <a
                href="#products-section"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#D4AF37] via-[#E5C158] to-[#C5A059] text-slate-950 font-extrabold text-sm px-5 py-3 rounded-xl shadow-lg transition transform hover:-translate-y-0.5"
              >
                <span>View Available Products</span>
              </a>
              <a
                href={`${site.whatsappUrl}?text=Hi%20World%20Art%20Glass%2C%20I%20want%20to%20verify%20and%20purchase%20genuine%20Saint-Gobain%20toughened%20glass%20in%20Hyderabad.`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm px-5 py-3 rounded-xl shadow-lg transition"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Inquire on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Authenticity Verification Guide (Requirement #24: Honest, compliant) */}
      <section className="py-12 bg-white px-4 sm:px-6 lg:px-8 border-b border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="bg-[#0B1B2B] text-white rounded-2xl p-6 sm:p-8 border border-[#D4AF37]/35 shadow-xl grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-1 border-b md:border-b-0 md:border-r border-white/15 pb-4 md:pb-0 md:pr-6">
              <div className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-1">
                {t.verifyEyebrow}
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                {t.verifyTitle}
              </h2>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                {t.verifyText}
              </p>
            </div>

            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-1.5">
                <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center font-bold text-sm">
                  1
                </div>
                <h4 className="font-bold text-white text-sm">{t.step1Title}</h4>
                <p className="text-slate-300 leading-relaxed">
                  {t.step1Text}
                </p>
              </div>

              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-1.5">
                <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center font-bold text-sm">
                  2
                </div>
                <h4 className="font-bold text-white text-sm">{t.step2Title}</h4>
                <p className="text-slate-300 leading-relaxed">
                  {t.step2Text}
                </p>
              </div>

              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-1.5">
                <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center font-bold text-sm">
                  3
                </div>
                <h4 className="font-bold text-white text-sm">{t.step3Title}</h4>
                <p className="text-slate-300 leading-relaxed">
                  {t.step3Text}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Saint-Gobain Product Showcase */}
      <section id="products-section" className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs uppercase tracking-wider font-bold text-[#C5A059]">
              {t.productsEyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1B2B] mt-1">
              {t.productsTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">
              {t.productsText}
            </p>
          </div>

          <div className="space-y-8">
            {products.map((prod, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition grid grid-cols-1 lg:grid-cols-12 items-center"
              >
                {/* Image */}
                <div className="lg:col-span-4 relative h-64 sm:h-72 lg:h-full min-h-[260px] bg-slate-900">
                  <Image
                    src={prod.image}
                    alt={prod.name}
                    fill
                    className="object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  <span className="absolute bottom-3 left-3 bg-[#0B1B2B]/90 text-[#D4AF37] border border-[#D4AF37]/40 text-xs font-bold px-3 py-1 rounded-full backdrop-blur-md">
                    {prod.category}
                  </span>
                </div>

                {/* Details */}
                <div className="lg:col-span-8 p-6 sm:p-8 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xl sm:text-2xl font-bold text-[#0B1B2B]">
                      {prod.name}
                    </h3>
                    <span className="text-xs font-semibold bg-slate-100 text-slate-800 px-3 py-1 rounded-lg border border-slate-200">
                      Thickness: {prod.thicknesses}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {prod.desc}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                    {prod.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <span className="text-xs text-slate-500 font-medium">
                      Direct Wholesale &amp; Custom Turnkey Installation
                    </span>
                    <a
                      href={`${site.whatsappUrl}?text=Hi%20World%20Art%20Glass%2C%20I%20am%20interested%20in%20pricing%20for%20${encodeURIComponent(prod.name)}.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold px-4 py-2 rounded-xl shadow transition"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5" />
                      <span>Get Instant Estimate</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Quote Form with Drawing Upload */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-100">
        <div className="max-w-4xl mx-auto">
          <EnquiryForm
            title={t.formTitle}
            subtitle={t.formSubtitle}
            sourcePage="Saint-Gobain Glass Dedicated Page"
          />
        </div>
      </section>

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
