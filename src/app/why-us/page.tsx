"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar, { WhatsAppIcon } from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import EnquiryForm from "@/components/EnquiryForm";
import {
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Award,
  Zap,
  TrendingDown,
  Star,
  ChevronDown,
  FileText,
  BadgeCheck,
  Clock,
  Ruler,
  Layers,
  Building2,
  MapPin,
  Phone,
  Mail,
  ChevronRight
} from "lucide-react";
import { useContent, usePageText, useSite } from "@/components/ContentProvider";
import { fillText } from "@/data/highlights";

export default function WhyUsAboutPage() {
  const site = useSite();
  const { t } = usePageText("whyUs");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const { highlights } = useContent();
  const { testimonials } = highlights;
  const faqs = highlights.faqs.map(({ q, a }) => ({ q, a: fillText(a, { years: highlights.years, address: site.address }) }));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Navbar />

      {/* Hero Banner */}
      <section className="relative bg-[#0B1B2B] text-white overflow-hidden pt-28 sm:pt-36 pb-16 md:pb-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 z-0">
          <Image
            src={t.heroImage}
            alt="About World Art Glass Hyderabad"
            fill
            className="object-cover object-center opacity-30 mix-blend-luminosity"
            priority
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B2B] via-[#0B1B2B]/85 to-[#0B1B2B]/60 z-0"></div>

        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="max-w-3xl">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-xs font-semibold text-[#D4AF37] mb-4 uppercase tracking-wider">
              <Link href="/" className="hover:text-white transition">Home</Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-white">About Us &amp; Company Profile</span>
            </nav>

            <div className="inline-flex items-center gap-2 bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase mb-4 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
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
                href="#company-story"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#D4AF37] via-[#E5C158] to-[#C5A059] text-slate-950 font-extrabold text-sm px-5 py-3 rounded-xl shadow-lg transition transform hover:-translate-y-0.5"
              >
                <span>Read Our Heritage</span>
              </a>
              <a
                href={site.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm px-5 py-3 rounded-xl shadow-lg transition"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Chat with Senior Fabricator</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Metrics Bar */}
      <section className="bg-white border-b border-slate-200 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="p-4 border-r border-slate-100 last:border-none">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0B1B2B]">{highlights.years}</div>
            <div className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">{t.stat1Label}</div>
            <div className="text-[11px] text-[#C5A059] font-medium">{t.stat1Note}</div>
          </div>
          <div className="p-4 border-r border-slate-100 last:border-none">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0B1B2B]">{highlights.projects}</div>
            <div className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">{t.stat2Label}</div>
            <div className="text-[11px] text-[#C5A059] font-medium">{t.stat2Note}</div>
          </div>
          <div className="p-4 border-r border-slate-100 last:border-none">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0B1B2B]">{t.stat3Value}</div>
            <div className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">{t.stat3Label}</div>
            <div className="text-[11px] text-[#C5A059] font-medium">{t.stat3Note}</div>
          </div>
          <div className="p-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0B1B2B]">{highlights.rating} ★</div>
            <div className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">{t.stat4Label}</div>
            <div className="text-[11px] text-[#C5A059] font-medium">{t.stat4Note}</div>
          </div>
        </div>
      </section>

      {/* Company Heritage & Workshop Section */}
      <section id="company-story" className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs uppercase tracking-wider font-bold text-[#C5A059]">
              {t.storyEyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B1B2B] tracking-tight">
              {t.storyTitle}
            </h2>
            <div className="space-y-4 text-slate-700 text-sm sm:text-base leading-relaxed">
              <p>
                {t.storyText1}
              </p>
              <p>
                {t.storyText2}
              </p>
              <p>
                {t.storyText3}
              </p>
            </div>

            {/* GST and Contact Information Pill */}
            <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 text-xs text-slate-800 space-y-1">
              <p><strong className="text-slate-900">Official Company Name:</strong> World Art Glass</p>
              <p><strong className="text-slate-900">GST Registration:</strong> {site.gstin} (Full Tax Invoicing)</p>
              <p><strong className="text-slate-900">Registered Office &amp; Works:</strong> {site.address}.</p>
              <p><strong className="text-slate-900">Official Website:</strong> www.worldartglass.net • <strong className="text-slate-900">Email:</strong> {site.email}</p>
            </div>
          </div>

          {/* Workshop & Factory Imagery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative h-72 sm:h-80 rounded-2xl overflow-hidden shadow-xl bg-slate-900">
              <Image
                src={t.photo1}
                alt="World Art Glass Fabrication Workshop"
                fill
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
              <span className="absolute bottom-4 left-4 bg-[#0B1B2B]/90 text-[#D4AF37] text-xs font-bold px-3 py-1.5 rounded-full border border-[#D4AF37]/30 backdrop-blur-md">
                {t.photo1Caption}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="relative h-44 rounded-xl overflow-hidden shadow-sm bg-slate-900">
                <Image
                  src={t.photo2}
                  alt="Flagship Showroom Goshamahal"
                  fill
                  className="object-cover object-center"
                />
                <span className="absolute bottom-2 left-2 bg-black/60 text-white text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-sm">
                  {t.photo2Caption}
                </span>
              </div>
              <div className="relative h-44 rounded-xl overflow-hidden shadow-sm bg-slate-900">
                <Image
                  src={t.photo3}
                  alt="Glass Craftsmanship"
                  fill
                  className="object-cover object-center"
                />
                <span className="absolute bottom-2 left-2 bg-black/60 text-white text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-sm">
                  {t.photo3Caption}
                </span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 4 Pillars of Trust */}
      <section className="py-16 bg-[#0B1B2B] text-white px-4 sm:px-6 lg:px-8 border-y border-[#D4AF37]/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-wider font-bold text-[#D4AF37]">
              {t.pillarsEyebrow}
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              {t.pillarsTitle}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white/5 p-6 rounded-2xl border border-white/10 hover:border-[#D4AF37]/50 transition space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-base text-white">{t.pillar1Title}</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t.pillar1Text}
              </p>
            </div>

            <div className="bg-white/5 p-6 rounded-2xl border border-white/10 hover:border-[#D4AF37]/50 transition space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center">
                <Ruler className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-base text-white">{t.pillar2Title}</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t.pillar2Text}
              </p>
            </div>

            <div className="bg-white/5 p-6 rounded-2xl border border-white/10 hover:border-[#D4AF37]/50 transition space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center">
                <TrendingDown className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-base text-white">{t.pillar3Title}</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t.pillar3Text}
              </p>
            </div>

            <div className="bg-white/5 p-6 rounded-2xl border border-white/10 hover:border-[#D4AF37]/50 transition space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-base text-white">{t.pillar4Title}</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t.pillar4Text}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials & Reviews (Requirement #30) */}
      <section hidden={testimonials.length === 0} className="py-16 bg-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-wider font-bold text-[#C5A059]">
              {t.reviewsEyebrow}
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B1B2B] mt-1">
              {t.reviewsTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">
              {t.reviewsText}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonials.map((test, i) => (
              <div
                key={i}
                className="bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200 hover:border-[#D4AF37]/50 hover:shadow-md transition space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-[#D4AF37]">
                    {[...Array(test.rating)].map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-slate-700 text-xs sm:text-sm leading-relaxed italic">
                    &ldquo;{test.review}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-[#0B1B2B]">{test.name}</h4>
                    <p className="text-slate-500">{test.company} • {test.location}</p>
                  </div>
                  <span className="bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-md text-[11px] font-semibold">
                    {test.service}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs Accordion */}
      <section hidden={faqs.length === 0} className="py-16 bg-slate-50 px-4 sm:px-6 lg:px-8 border-t border-slate-200">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center">
            <span className="text-xs uppercase tracking-wider font-bold text-[#C5A059]">
              {t.faqEyebrow}
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B1B2B] mt-1">
              {t.faqTitle}
            </h3>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full text-left p-4 sm:p-5 font-bold text-sm text-[#0B1B2B] flex items-center justify-between gap-4 hover:bg-slate-50 transition"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#C5A059] shrink-0 transition-transform duration-200 ${
                      openFaq === index ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === index && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quote Form Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-100">
        <div className="max-w-4xl mx-auto">
          <EnquiryForm
            title={t.formTitle}
            subtitle={t.formSubtitle}
            sourcePage="About Us / Why Choose Us Page"
          />
        </div>
      </section>

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
