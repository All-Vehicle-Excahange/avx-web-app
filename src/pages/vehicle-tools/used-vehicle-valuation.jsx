"use client";
import React, { useState } from "react";
import VehicleToolLayout from "@/components/features/vehicleTools/VehicleToolLayout";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { getVehicleValuation } from "@/services/vehicleLookup.service";
import {
  TrendingUp,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Gauge,
  ShieldCheck,
  Check,
  CreditCard,
  FileText,
  Landmark,
  Leaf,
  Loader2,
  RotateCcw,
  Sparkles,
  Tag,
} from "lucide-react";

// Top services navigation row
const TOP_SERVICES = [
  {
    id: "rc-details",
    title: "RC Details",
    icon: CreditCard,
    href: "/vehicle-tools/rc-check",
    iconColor: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  },
  {
    id: "e-challan",
    title: "E-Challan Check",
    icon: FileText,
    href: "/vehicle-tools/e-challan-check",
    iconColor: "text-rose-400 bg-rose-500/10 border-rose-500/20",
  },
  {
    id: "finance-check",
    title: "Finance & Loan",
    icon: Landmark,
    href: "/vehicle-tools/finance-check",
    iconColor: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  },
  {
    id: "insurance-check",
    title: "Insurance Check",
    icon: ShieldCheck,
    href: "/vehicle-tools/insurance-check",
    iconColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    id: "puc-fitness",
    title: "PUC & Fitness",
    icon: Leaf,
    href: "/vehicle-tools/puc-fitness-check",
    iconColor: "text-teal-400 bg-teal-500/10 border-teal-500/20",
  },
];

const SEO_FAQS = [
  {
    question: "How is my used vehicle valuation calculated?",
    answer:
      "Reecomm's valuation engine uses your vehicle's registration number to fetch RTO specifications, manufacturing year, fuel type, and ownership history, combined with kilometres driven to compute a real-time fair market resale price range.",
  },
  {
    question: "Is Reecomm's vehicle valuation free?",
    answer:
      "Yes, checking your vehicle's estimated market value is free for registered users within the daily lookup limit.",
  },
  {
    question: "Why does odometer reading (kms driven) matter?",
    answer:
      "Mileage directly reflects mechanical wear. Vehicles driven below the typical annual average command higher resale prices within the recommended market range.",
  },
  {
    question: "What is the difference between Recommended Range and On-Road Price?",
    answer:
      "On-Road Price (ORP) shows the original new-vehicle price reference, while the Recommended Price Range shows what buyers and dealers are currently paying in the used market for your vehicle's age and mileage.",
  },
];

function formatINR(val) {
  const num = Number(val);
  if (!num || isNaN(num)) return "N/A";
  return `₹${num.toLocaleString("en-IN")}`;
}

export default function UsedVehicleValuationPage() {
  const [regNo, setRegNo] = useState("");
  const [kmsDriven, setKmsDriven] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  const handleValuation = async (e) => {
    e.preventDefault();
    const cleanReg = (regNo || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    const cleanKms = Number(String(kmsDriven || "").replace(/[^0-9]/g, ""));

    if (!cleanReg || cleanReg.length < 5) {
      setError("Please enter a valid vehicle registration number (e.g., GJ08CM9580).");
      return;
    }

    if (!kmsDriven || isNaN(cleanKms) || cleanKms < 0) {
      setError("Please enter valid kilometres driven.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const resJson = await getVehicleValuation({
        regNo: cleanReg,
        kmsDriven: cleanKms,
      });

      const priceComp =
        resJson?.data?.priceComponent || resJson?.priceComponent;

      if (!resJson || resJson.success === false || !priceComp) {
        throw new Error(
          resJson?.message || "Could not calculate valuation for this vehicle.",
        );
      }

      setResult({
        regNo: cleanReg,
        kmsDriven: cleanKms,
        priceComponent: priceComp,
      });

      setTimeout(() => {
        const el = document.getElementById("valuation-report-section");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } catch (err) {
      console.error("Valuation lookup error:", err);
      setError(
        err?.message ||
        "Unable to fetch vehicle valuation at the moment. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const pc = result?.priceComponent;

  return (
    <VehicleToolLayout
      activeToolId="valuation"
      title="Used Vehicle Valuation"
      metaTitle="Used Car & Bike Valuation Online — Estimate Resale Price | Reecomm"
      metaDescription="Check the fair market resale value of your used car online by registration number and kilometres driven on Reecomm."
      canonicalUrl="https://www.reecomm.com/vehicle-tools/used-vehicle-valuation"
      hideHero={true}
      maxWidth="w-full max-w-none px-0"
      hideDefaultTrustBadges={true}
      hideDefaultFaqs={true}
      hideDefaultCta={true}
    >
      <div className="container mx-auto px-4 lg:px-0 pt-1 pb-14 space-y-8 font-secondary text-[#fffef7]">
        {/* ================= HERO SEARCH SECTION ================= */}
        <section className="relative w-full">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs sm:text-sm text-white/50 mb-4 select-none font-medium">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <Link href="/vehicle-tools" className="hover:text-white transition-colors">
              Vehicle Tools
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-white font-semibold">Vehicle Valuation</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white/90 mb-3.5 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Real-Time Market Valuation • Instant Resale Estimate</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-white tracking-tight leading-[1.15] font-primary drop-shadow-md">
                Check Used Vehicle <br className="hidden sm:inline" />
                Valuation Online
              </h1>

              <div className="w-20 h-1 bg-gradient-to-r from-fourth to-fourth/30 rounded-full my-4" />

              <p className="text-sm sm:text-base text-white/75 max-w-xl mb-5 leading-relaxed font-normal">
                Enter your vehicle registration number and kilometres driven to get an instant
                market-backed recommended selling price range and original on-road benchmark.
              </p>

              <div className="space-y-3 text-sm sm:text-base text-white/90 font-medium">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>Recommended Min, Average &amp; Max Resale Range</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>Original On-Road Price (ORP) Depreciation Benchmark</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>Mileage-Adjusted Valuation for Buyers &amp; Sellers</span>
                </div>
              </div>
            </div>

            {/* Right Column: Search Card */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-b from-white/[0.09] to-white/[0.04] border border-white/20 backdrop-blur-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.7)] text-white w-full max-w-md relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />

                <h2 className="text-xl font-semibold text-white mb-4 font-primary">
                  Get Vehicle Valuation
                </h2>

                <form onSubmit={handleValuation} className="space-y-4">
                  {/* Registration Number Input */}
                  <div>
                    <label className="text-xs font-semibold text-white/60 mb-1.5 block">
                      Registration Number
                    </label>
                    <div className="relative flex items-center bg-white/10 hover:bg-white/[0.13] focus-within:bg-white/[0.16] border border-white/25 focus-within:border-fourth focus-within:ring-2 focus-within:ring-fourth/20 rounded-2xl px-3 py-2.5 transition-all shadow-inner">
                      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-fourth text-white rounded-md text-[10px] font-extrabold tracking-wider select-none shrink-0 shadow-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-white/90" />
                        <span>IND</span>
                      </div>

                      <input
                        type="text"
                        value={regNo}
                        onChange={(e) => {
                          setRegNo(e.target.value.toUpperCase());
                          if (error) setError("");
                        }}
                        placeholder="GJ 08 CM 9580"
                        maxLength={14}
                        className="w-full pl-3 pr-8 py-1.5 text-base sm:text-lg font-semibold text-white placeholder-white/40 font-mono uppercase tracking-wider bg-transparent focus:outline-none"
                      />

                      {regNo && (
                        <button
                          type="button"
                          onClick={() => {
                            setRegNo("");
                            setResult(null);
                          }}
                          className="text-white/50 hover:text-white p-1 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Kilometres Driven Input */}
                  <div>
                    <label className="text-xs font-semibold text-white/60 mb-1.5 block">
                      Kilometres Driven (Odometer)
                    </label>
                    <div className="relative flex items-center bg-white/10 hover:bg-white/[0.13] focus-within:bg-white/[0.16] border border-white/25 focus-within:border-fourth focus-within:ring-2 focus-within:ring-fourth/20 rounded-2xl px-3.5 py-2.5 transition-all shadow-inner">
                      <Gauge className="w-4 h-4 text-fourth shrink-0" />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={7}
                        value={kmsDriven}
                        onChange={(e) => {
                          setKmsDriven(e.target.value.replace(/\D/g, ""));
                          if (error) setError("");
                        }}
                        placeholder="45000"
                        className="w-full pl-3 pr-2 py-1 text-base font-semibold text-white placeholder-white/40 font-mono bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <span className="text-xs font-semibold text-white/50 shrink-0">
                        km
                      </span>
                    </div>
                  </div>

                  {error && (
                    <p className="text-xs font-semibold text-rose-400 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{error}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-2xl bg-fourth hover:bg-blue-600 active:scale-[0.99] disabled:opacity-60 text-white font-semibold text-base transition-all duration-200 flex items-center justify-center cursor-pointer shadow-sm"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-white" />
                        <span>Calculating Valuation...</span>
                      </div>
                    ) : (
                      <span>Get Valuation</span>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* ================= TOP SERVICES ROW ================= */}
        <section>
          <h2 className="text-xl sm:text-2xl font-semibold text-white mb-4 font-primary">
            Top Services
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {TOP_SERVICES.map((serv) => {
              const Icon = serv.icon;
              return (
                <Link
                  key={serv.id}
                  href={serv.href}
                  className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.06] hover:bg-white/[0.10] border border-white/15 hover:border-fourth/30 backdrop-blur-xl shadow-xs hover:shadow-lg transition-all duration-300 group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl border ${serv.iconColor} shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-semibold text-white group-hover:text-white/80 transition-colors">
                      {serv.title}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/50 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </Link>
              );
            })}
          </div>
        </section>

        {/* ================= VALUATION RESULTS SECTION (SINGLE CLEAN BOX) ================= */}
        {result && pc && (
          <section
            id="valuation-report-section"
            className="scroll-mt-24 p-5 sm:p-8 rounded-2xl border border-white/15 bg-white/[0.05] backdrop-blur-xl shadow-xl space-y-6 animate-fade-up"
          >
            {/* Top Status & Reset Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span> • Vehicle Valuation</span>
              </div>
              <button
                type="button"
                onClick={() => setResult(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white/85 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>New Search</span>
              </button>
            </div>

            {/* Hero Price Row */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-white/10">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center px-3 py-1 rounded-lg bg-[#fefefe] text-slate-950 font-mono font-bold text-xs sm:text-sm tracking-wider">
                    {result.regNo}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/75">
                    <Gauge className="w-3.5 h-3.5 text-fourth" />
                    <span>{result.kmsDriven.toLocaleString("en-IN")} km</span>
                  </span>
                  {pc.avgValText && (
                    <span className="text-xs font-semibold text-emerald-400 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{pc.avgValText} Market Demand</span>
                    </span>
                  )}
                </div>

                <div>
                  <span className="text-[11px] uppercase font-semibold text-white/50 tracking-wider block">
                    {pc.cardHeading || "Recommended Price Range"}
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-primary tracking-tight mt-0.5">
                    {pc.minVal} <span className="text-white/40 font-normal">–</span> {pc.maxVal}
                  </h2>
                </div>
              </div>

              <div className="lg:text-right">
                <span className="text-[11px] uppercase tracking-wider text-white/50 block">
                  Original On-Road Price
                </span>
                <span className="text-xl sm:text-2xl font-bold text-white mt-0.5 block">
                  {pc.orp || "N/A"}
                </span>
                <span className="text-xs text-white/45 font-mono block">
                  {formatINR(pc.onRoadPrice)}
                </span>
              </div>
            </div>

            {/* Visual Range Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-white/60">
                <span>Min: {pc.minVal}</span>
                <span className="text-fourth">Sweet Spot: {pc.avgVal}</span>
                <span>Max: {pc.maxVal}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                <div className="h-full w-full rounded-full bg-gradient-to-r from-amber-400 via-fourth to-emerald-400" />
              </div>
            </div>

            {/* Clean 3-Column Price Breakdown (No Extra Boxes) */}
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10 pt-2">
              <div className="py-3 md:py-0 md:pr-6 space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-white/50 font-semibold block">
                  Minimum Fair ({pc.minValText || "Good"})
                </span>
                <p className="text-xl font-bold text-white">{pc.minVal}</p>
                <p className="text-xs text-white/45 font-mono">{formatINR(pc.minP)}</p>
              </div>

              <div className="py-3 md:py-0 md:px-6 space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-fourth font-bold block">
                  Recommended Average
                </span>
                <p className="text-2xl font-extrabold text-fourth">{pc.avgVal}</p>
                <p className="text-xs text-white/55 font-mono">{formatINR(pc.avgP)}</p>
              </div>

              <div className="py-3 md:py-0 md:pl-6 space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-emerald-400/90 font-semibold block">
                  Maximum Market Value
                </span>
                <p className="text-xl font-bold text-white">{pc.maxVal}</p>
                <p className="text-xs text-white/45 font-mono">{formatINR(pc.maxP)}</p>
              </div>
            </div>

            {/* Quick-Sell Floor Footer Line */}
            {pc.lowerLimitPrice && (
              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="text-white/60">
                  Floor / Quick-Sell Lower Limit Reference
                </span>
                <span className="font-mono font-bold text-white">
                  {formatINR(pc.lowerLimitPrice)}
                </span>
              </div>
            )}
          </section>
        )}

        {/* ================= STATIC EDUCATIONAL & FAQ SECTIONS (HIDDEN WHEN RESULT IS ACTIVE) ================= */}
        {!result && (
          <>
            <section className="bg-white/[0.05] border border-white/15 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-md space-y-6">
              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-fourth/15 via-fourth/5 to-white/[0.03] border border-fourth/30">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-fourth/20 text-fourth shrink-0 mt-0.5 border border-fourth/30 shadow-sm">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-white font-primary">
                      How Reecomm Vehicle Valuation Works
                    </h3>
                    <p className="text-xs sm:text-sm text-white/70 mt-1.5 leading-relaxed font-normal">
                      Our valuation engine combines official RTO registration records, manufacturer
                      depreciation curves, original on-road pricing, and odometer mileage to give
                      buyers and sellers a transparent, data-backed resale price range.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-xl bg-white/[0.04] border border-white/10">
                  <div className="p-2.5 w-fit rounded-xl bg-fourth/15 text-fourth mb-3 border border-fourth/25">
                    <Tag className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-semibold text-white">On-Road Benchmark</h4>
                  <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                    Compares current resale value against the vehicle&apos;s original on-road price.
                  </p>
                </div>

                <div className="p-5 rounded-xl bg-white/[0.04] border border-white/10">
                  <div className="p-2.5 w-fit rounded-xl bg-fourth/15 text-fourth mb-3 border border-fourth/25">
                    <Gauge className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-semibold text-white">Mileage Adjusted</h4>
                  <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                    Factors in actual kilometres driven so low-mileage vehicles get accurate upside.
                  </p>
                </div>

                <div className="p-5 rounded-xl bg-white/[0.04] border border-white/10">
                  <div className="p-2.5 w-fit rounded-xl bg-fourth/15 text-fourth mb-3 border border-fourth/25">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-semibold text-white">Recommended Range</h4>
                  <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                    Provides minimum, average, and maximum resale values for confident negotiation.
                  </p>
                </div>
              </div>
            </section>

            {/* FAQs */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-fourth text-xs font-mono font-semibold uppercase tracking-wider">
                <HelpCircle className="w-4 h-4" />
                <span>Frequently Asked Questions</span>
              </div>
              <div className="space-y-3">
                {SEO_FAQS.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl bg-white/[0.05] border border-white/15 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-white/[0.04] transition-colors cursor-pointer"
                      >
                        <span className="text-sm sm:text-base font-semibold text-white pr-4">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-white/60 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180 text-white" : ""
                            }`}
                        />
                      </button>
                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden border-t border-white/5 bg-black/30"
                          >
                            <p className="px-5 pb-4.5 pt-3 text-xs sm:text-sm text-white/70 leading-relaxed font-normal">
                              {faq.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </VehicleToolLayout>
  );
}

UsedVehicleValuationPage.fullWidth = true;
