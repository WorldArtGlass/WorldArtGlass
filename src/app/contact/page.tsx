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
  MapPin,
  Phone,
  Clock,
  CheckCircle2,
  Mail,
  ShieldCheck,
  Building2,
  ChevronRight,
  ExternalLink
} from "lucide-react";
import { usePageText, useSite } from "@/components/ContentProvider";

export default function ContactPage() {
  const site = useSite();
  const { t } = usePageText("contact");
  const serviceAreas = t.areas.split("\n").filter(Boolean);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Navbar />

      {/* Hero Header */}
      <section className="relative bg-[#0B1B2B] text-white overflow-hidden pt-28 sm:pt-36 pb-16 md:pb-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 z-0">
          <Image
            src={t.heroImage}
            alt="Contact World Art Glass Hyderabad"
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
              <span className="text-white">Contact &amp; Site Survey</span>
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
                href="#enquiry-section"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#D4AF37] via-[#E5C158] to-[#C5A059] text-slate-950 font-extrabold text-sm px-5 py-3 rounded-xl shadow-lg transition transform hover:-translate-y-0.5"
              >
                <span>Book Free Site Measurement</span>
              </a>
              <a
                href={site.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm px-5 py-3 rounded-xl shadow-lg transition"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>WhatsApp Senior Fabricator</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Info & Enquiry Form Grid */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8" id="enquiry-section">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column (5 cols): Contact Cards, Hours, GST */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <span className="text-xs uppercase tracking-wider font-bold text-[#C5A059]">
                {t.infoEyebrow}
              </span>
              <h2 className="text-2xl font-extrabold text-[#0B1B2B]">
                {t.infoTitle}
              </h2>

              <div className="space-y-4 text-xs sm:text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/15 text-[#C5A059] flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block text-slate-900 font-bold mb-0.5">Workshop &amp; Showroom Address:</strong>
                    <p className="text-slate-600 leading-relaxed">
                      {site.address}, India.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/15 text-[#C5A059] flex items-center justify-center shrink-0 mt-0.5">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block text-slate-900 font-bold mb-0.5">Official Direct Phones:</strong>
                    <p className="text-slate-600">
                      <a href={site.phoneHref} className="hover:text-[#C5A059] font-medium">{site.phone}</a>
                      {site.phone2 && (
                        <>
                          {" / "}
                          <a href={site.phone2Href} className="hover:text-[#C5A059] font-medium">{site.phone2}</a>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/15 text-[#C5A059] flex items-center justify-center shrink-0 mt-0.5">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block text-slate-900 font-bold mb-0.5">Official Email:</strong>
                    <p className="text-slate-600">
                      <a href={`mailto:${site.email}`} className="hover:text-[#C5A059] underline underline-offset-2">
                        {site.email}
                      </a>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/15 text-[#C5A059] flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block text-slate-900 font-bold mb-0.5">Business Working Hours:</strong>
                    <p className="text-slate-600">{site.hours}</p>
                    <p className="text-slate-500 text-xs">{site.hoursNote}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-2 border-t border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block text-slate-900 font-bold mb-0.5">GST Compliance:</strong>
                    <p className="text-slate-700 font-mono text-xs">GSTIN: {site.gstin}</p>
                    <p className="text-slate-500 text-[11px]">{t.gstNote}</p>
                  </div>
                </div>
              </div>

              {/* Direct Buttons */}
              <div className="pt-2 flex flex-col gap-2">
                <a
                  href={`${site.whatsappUrl}?text=Hi%20World%20Art%20Glass%2C%20I%20would%20like%20to%20book%20a%20free%20laser%20site%20measurement%20in%20Hyderabad.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs py-3 rounded-xl shadow transition"
                >
                  <WhatsAppIcon className="w-4 h-4" /> WhatsApp Now: {site.whatsapp}
                </a>
                <a
                  href={site.phoneHref}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#0B1B2B] hover:bg-[#17364b] text-white font-bold text-xs py-3 rounded-xl transition"
                >
                  <Phone className="w-4 h-4 text-[#D4AF37]" /> Call Direct: {site.phone}
                </a>
              </div>
            </div>

            {/* Service Coverage Areas Pill */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <h4 className="font-bold text-sm text-[#0B1B2B] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#C5A059]" /> {t.areasTitle}
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {serviceAreas.map((area, i) => (
                  <span
                    key={i}
                    className="bg-slate-100 text-slate-700 text-[11px] font-medium px-2.5 py-1 rounded-md border border-slate-200"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column (7 cols): Enquiry Form with Drawing/Photo Upload */}
          <div className="lg:col-span-7">
            <EnquiryForm
              defaultService="Office Glass Partitions"
              sourcePage="Official Contact Page"
              title={t.formTitle}
              subtitle={t.formSubtitle}
            />
          </div>

        </div>
      </section>

      {/* Verified Google Maps Embed Section */}
      <section className="py-12 bg-white px-4 sm:px-6 lg:px-8 border-t border-slate-200">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs uppercase tracking-wider font-bold text-[#C5A059]">
                {t.mapEyebrow}
              </span>
              <h3 className="text-2xl font-extrabold text-[#0B1B2B]">
                {t.mapTitle}
              </h3>
            </div>
            <a
              href={site.mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1B2B] hover:text-[#C5A059] transition"
            >
              <span>Open in Google Maps App</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="relative w-full h-[420px] rounded-2xl overflow-hidden border border-slate-300 shadow-lg bg-slate-100">
            <iframe
              src={site.mapEmbed}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="World Art Glass Hyderabad Google Maps Location"
            />
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
