"use client";
import React, { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FooterLink from "@/components/layout/FooterLink";
import Layout from "@/components/layout/Layout";
import VehicleServiceAppBanner from "@/components/features/vehicleTools/VehicleServiceAppBanner";
import {
  FileText,
  CreditCard,
  Landmark,
  ShieldCheck,
  Leaf,
  TrendingUp,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  Shield,
  Users,
  Zap,
} from "lucide-react";

export const VEHICLE_TOOLS_NAV = [
  {
    id: "e-challan",
    title: "E-Challan Check",
    shortTitle: "E-Challan",
    href: "/vehicle-tools/e-challan-check",
    icon: FileText,
    color: "from-white/10 to-transparent",
    badgeColor: "text-white/80 bg-white/10 border-white/15",
    desc: "Check pending traffic challans & violations",
  },
  {
    id: "rc-check",
    title: "RC Check",
    shortTitle: "RC Check",
    href: "/vehicle-tools/rc-check",
    icon: CreditCard,
    color: "from-white/10 to-transparent",
    badgeColor: "text-white/80 bg-white/10 border-white/15",
    desc: "Registration date, specs & ownership status",
  },
  {
    id: "finance-check",
    title: "Finance & Loan",
    shortTitle: "Finance Check",
    href: "/vehicle-tools/finance-check",
    icon: Landmark,
    color: "from-white/10 to-transparent",
    badgeColor: "text-white/80 bg-white/10 border-white/15",
    desc: "Check bank hypothecation & NOC status",
  },
  {
    id: "insurance-check",
    title: "Insurance Check",
    shortTitle: "Insurance",
    href: "/vehicle-tools/insurance-check",
    icon: ShieldCheck,
    color: "from-white/10 to-transparent",
    badgeColor: "text-white/80 bg-white/10 border-white/15",
    desc: "Policy validity, provider & expiry alerts",
  },
  {
    id: "puc-fitness",
    title: "PUC & Fitness",
    shortTitle: "PUC & Fitness",
    href: "/vehicle-tools/puc-fitness-check",
    icon: Leaf,
    color: "from-white/10 to-transparent",
    badgeColor: "text-white/80 bg-white/10 border-white/15",
    desc: "Pollution certificate & fitness validity",
  },
  {
    id: "valuation",
    title: "Vehicle Valuation",
    shortTitle: "Valuation",
    href: "/vehicle-tools/used-vehicle-valuation",
    icon: TrendingUp,
    color: "from-white/10 to-transparent",
    badgeColor: "text-white/80 bg-white/10 border-white/15",
    desc: "Estimate used car & bike market resale price",
  },
];

export default function VehicleToolLayout({
  activeToolId,
  title,
  metaTitle,
  metaDescription,
  canonicalUrl,
  badgeText = "Reecomm Vehicle Utility Ecosystem",
  heading,
  subheading,
  children,
  faqs = [],
  hideHero = false,
  maxWidth = "max-w-5xl",
  hideDefaultTrustBadges = false,
  hideDefaultFaqs = false,
  hideDefaultCta = true,
  hideAppBanner = false,
}) {
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  return (
    <>
      <Head>
        <title>{metaTitle || `${title} — Reecomm Vehicle Tools`}</title>
        <meta
          name="description"
          content={
            metaDescription ||
            `${title} online on Reecomm. Fast, free vehicle checks and ownership intelligence across India.`
          }
        />
        {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={metaTitle || title} />
        <meta
          property="og:description"
          content={metaDescription || subheading}
        />
        <meta property="og:image" content="https://www.reecomm.com/logo/logo1.webp" />
        {canonicalUrl && (
          <meta property="og:url" content={canonicalUrl} />
        )}
        {Array.isArray(faqs) && faqs.length > 0 && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: faqs.map((faq) => ({
                  "@type": "Question",
                  name: faq.question || faq.q || "",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: faq.answer || faq.a || "",
                  },
                })),
              }),
            }}
          />
        )}
        {canonicalUrl && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebApplication",
                name: metaTitle || title,
                url: canonicalUrl,
                applicationCategory: "UtilitiesApplication",
                operatingSystem: "Any",
                offers: {
                  "@type": "Offer",
                  price: "0",
                  priceCurrency: "INR",
                },
                description:
                  metaDescription ||
                  subheading ||
                  `${title} online on Reecomm.`,
              }),
            }}
          />
        )}
      </Head>

      <div className="min-h-screen bg-transparent text-[#fffef7] flex flex-col font-secondary">
        <Navbar scrolled={true} />

        {/* HERO HEADER */}
        {!hideHero && (
          <section className="relative pt-24 pb-8 sm:pt-28 sm:pb-12 px-4 overflow-hidden">
            <div className="absolute inset-0 bg-radial from-white/5 via-transparent to-transparent pointer-events-none" />
            <div className="max-w-5xl mx-auto relative z-10 text-center">
              {/* Breadcrumb */}
              <nav className="flex items-center justify-center gap-2 text-xs text-white/50 mb-3 select-none">
                <Link prefetch={false} href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
                <ChevronRight className="w-3.5 h-3.5" />
                <Link
                  href="/vehicle-tools"
                  className="text-white/70 hover:text-white transition-colors"
                >
                  Vehicle Tools
                </Link>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-white font-medium">{title}</span>
              </nav>

              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white/90 mb-3 backdrop-blur-md shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {badgeText}
              </div>

              {/* Title & Subheading */}
              <h1 className="text-2xl sm:text-4xl md:text-5xl font-semibold text-white tracking-tight drop-shadow-md mb-2.5 font-primary">
                {heading || title}
              </h1>
              <p className="text-xs sm:text-sm md:text-base text-white/70 max-w-2xl mx-auto leading-relaxed">
                {subheading}
              </p>

              {/* QUICK TOOL SWITCHER TABS */}
              <div className="mt-6 flex items-center justify-center flex-wrap gap-2 sm:gap-2.5">
                {VEHICLE_TOOLS_NAV.map((tool) => {
                  const isActive = tool.id === activeToolId;
                  const Icon = tool.icon;
                  return (
                    <Link
                      key={tool.id}
                      href={tool.href}
                      className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 cursor-pointer ${
                        isActive
                          ? "bg-white text-neutral-950 shadow-lg shadow-black/40 border border-white"
                          : "bg-white/10 hover:bg-white/15 text-white/80 hover:text-white border border-white/15"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{tool.shortTitle}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* MAIN TOOL BODY */}
        <main className={`flex-1 ${maxWidth} w-full mx-auto ${maxWidth.includes("px-") ? "" : "px-4"} ${hideHero ? "pt-16 sm:pt-16" : "py-6 sm:py-10"}`}>
          {children}

          {/* TRUST BADGES ROW */}
          {!hideDefaultTrustBadges && (
            <div className="mt-12 pt-8 border-t border-white/15 grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/[0.07] border border-white/15 backdrop-blur-md">
                <div className="p-2.5 rounded-xl bg-white/10 text-white/90 shrink-0">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Verified Vehicles</h4>
                  <p className="text-xs text-white/60 mt-0.5">
                    Pre-inspected vehicle listings backed by real documentation.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/[0.07] border border-white/15 backdrop-blur-md">
                <div className="p-2.5 rounded-xl bg-white/10 text-white/90 shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Trusted Consultants</h4>
                  <p className="text-xs text-white/60 mt-0.5">
                    Connect with licensed auto experts in Gujarat &amp; across India.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/[0.07] border border-white/15 backdrop-blur-md">
                <div className="p-2.5 rounded-xl bg-white/10 text-white/90 shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Complete Support</h4>
                  <p className="text-xs text-white/60 mt-0.5">
                    From RC verification to ownership transfer &amp; fair market resale.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* FAQS SECTION - COMPACT / NORMAL SMALL THEME DESIGN */}
          {!hideDefaultFaqs && faqs && faqs.length > 0 && (
            <section className="mt-10 pt-6 border-t border-white/10 space-y-3">
              <div className="text-left w-full mb-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-white/90 text-[11px] font-mono font-semibold uppercase mb-1.5">
                  <span>FAQ</span>
                </div>
                <h2 className="text-lg sm:text-xl font-semibold text-white font-primary mb-1">
                  Frequently Asked Questions
                </h2>
                <p className="text-xs text-white/60">
                  Everything you need to know about this vehicle check.
                </p>
              </div>

              <div className="space-y-2 max-w-full">
                {faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg sm:rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-xl overflow-hidden transition-all duration-200 hover:border-white/20"
                  >
                    <button
                      onClick={() => toggleFaq(idx)}
                      className="w-full py-2.5 px-3.5 sm:py-3 sm:px-4 flex items-center justify-between text-left text-xs sm:text-sm font-semibold text-white/90 hover:text-white cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-white/50 transition-transform duration-200 shrink-0 ml-3 ${
                          openFaqIndex === idx ? "rotate-180 text-white" : ""
                        }`}
                      />
                    </button>
                    {openFaqIndex === idx && (
                      <div className="px-3.5 pb-3 pt-1.5 sm:px-4 sm:pb-3.5 sm:pt-2 text-xs text-white/70 border-t border-white/5 leading-relaxed font-normal">
                        {faq.a}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* CONTEXTUAL REECOMM MARKETPLACE CTA BANNER */}
          {!hideDefaultCta && (
            <section className="mt-12 rounded-3xl p-6 sm:p-8 relative overflow-hidden bg-white/[0.04] border border-white/15 shadow-2xl backdrop-blur-xl">
              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="text-center md:text-left">
                  <span className="text-xs uppercase tracking-wider text-white/60 font-semibold">
                    Buy Smart • Sell Fair
                  </span>
                  <h3 className="text-xl sm:text-2xl font-semibold text-white font-primary mt-1">
                    Looking to buy or sell a used vehicle?
                  </h3>
                  <p className="text-xs sm:text-sm text-white/70 mt-2 max-w-xl">
                    Explore verified car and bike listings on Reecomm or list your vehicle to reach thousands of genuine buyers with zero hassle.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full sm:w-auto">
                  <Link
                    href="/search"
                    className="w-full sm:w-auto text-center px-6 py-3 rounded-full bg-white hover:bg-white/90 text-neutral-950 text-xs sm:text-sm font-semibold shadow-lg transition-all duration-300 cursor-pointer"
                  >
                    Explore Vehicles
                  </Link>
                  <Link
                    href="/become-seller"
                    className="w-full sm:w-auto text-center px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white border border-white/20 text-xs sm:text-sm font-semibold transition-all duration-300 cursor-pointer"
                  >
                    Sell Your Vehicle
                  </Link>
                </div>
              </div>
            </section>
          )}
        </main>

        {!hideAppBanner && <VehicleServiceAppBanner />}

        <FooterLink />
        <Footer />
      </div>
    </>
  );
}

