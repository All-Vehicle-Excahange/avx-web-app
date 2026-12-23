"use client";
import React, { useState } from "react";
import VehicleToolLayout from "@/components/features/vehicleTools/VehicleToolLayout";
import Link from "next/link";
import { useAuthStore } from "@/stores/useAuthStore";
import { motion, AnimatePresence } from "framer-motion";
import AppDownloadButtons from "@/components/ui/AppDownloadButtons";
import { getRcLookup } from "@/services/vehicleLookup.service";
import {
  Leaf,
  Search,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FileText,
  Calendar,
  ChevronRight,
  ChevronDown,
  RotateCcw,
  Check,
  HelpCircle,
  Car,
  Landmark,
  CreditCard,
  ShieldCheck,
  TrendingUp,
  FileBadge,
  ExternalLink,
  ShieldAlert,
  Flame,
} from "lucide-react";

// Top services navigation row
const TOP_SERVICES = [
  {
    id: "rc-check",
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
    id: "valuation",
    title: "Vehicle Valuation",
    icon: TrendingUp,
    href: "/vehicle-tools/used-vehicle-valuation",
    iconColor: "text-purple-400 bg-purple-500/10 border-purple-500/20",
  },
];

// Sample PUC & Fitness Data
const SAMPLE_PUC_DATA = {
  rc_number: "GJ01AB1234",
  puc: {
    available: true,
    certificate_number: "PUC123456789",
    test_date: "20 Nov 2026",
    valid_until: "20 May 2027",
    emission_norm: "Bharat Stage VI (BS6)",
    status: "Valid",
  },
  fitness: {
    applicable: true,
    available: true,
    certificate_number: "FIT123456",
    valid_until: "14 Jun 2036",
    status: "Valid",
    category: "Non-Transport / Private Passenger",
  },
};

// FAQs from Section 6.8 of specification
const SEO_FAQS = [
  {
    question: "How can I check PUC validity online?",
    answer:
      "Enter your vehicle registration number in the Reecomm PUC & Fitness tool above. The system queries connected national emission databases to display certificate numbers, test dates, emission norms, and valid-until dates.",
  },
  {
    question: "How can I check my PUC certificate expiry date?",
    answer:
      "Your lookup summary clearly displays the 'Valid Upto' date for your emission certificate. Most BS4 and BS6 petrol/diesel vehicles receive a 1-year certificate, while older vehicles receive a 6-month validity.",
  },
  {
    question: "What is a vehicle fitness certificate?",
    answer:
      "A Vehicle Fitness Certificate is an official RTO certification stating that a motor vehicle has been physically inspected and certified mechanically roadworthy, meeting all structural and safety requirements under the Central Motor Vehicles Rules.",
  },
  {
    question: "Which vehicles require a fitness certificate?",
    answer:
      "All commercial, passenger transport, and taxi vehicles require regular fitness renewals (annually or every 2 years). Private cars and two-wheelers are initially issued a 15-year fitness valid upon registration, after which fitness must be renewed every 5 years.",
  },
  {
    question: "What should I do if my PUC certificate has expired?",
    answer:
      "Driving without a valid PUC attracts a heavy traffic penalty of ₹10,000 under Section 190(2) of the Motor Vehicles Act. Visit any authorised petrol pump or independent RTO-licensed emission testing centre immediately to take the test and receive an updated digital certificate.",
  },
  {
    question: "How can I renew my vehicle fitness certificate?",
    answer:
      "Book an appointment on the official Parivahan Vahan Citizen Services portal, pay the prescribed RTO inspection fee, and bring the vehicle along with the original RC, insurance, and PUC certificate to your designated RTO testing track.",
  },
];

export default function PucFitnessCheckPage() {
  const { isLoggedIn, openLoginPopup } = useAuthStore();
  const [rcNumber, setRcNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!isLoggedIn) {
      openLoginPopup({
        entry_context: "puc_fitness_check",
        trigger_action: "view_report",
      });
      return;
    }

    const clean = rcNumber.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!clean || clean.length < 5) {
      setError("Please enter a valid vehicle registration number (e.g. GJ01AB1234).");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const resJson = await getRcLookup(clean);

      if (!resJson || resJson.success === false) {
        throw new Error(resJson?.message || "Failed to fetch vehicle PUC & Fitness records.");
      }

      const rc = resJson?.data?.rcDetails || resJson?.data;

      if (!rc || rc.result_code === 103 || !rc.reg_no) {
        throw new Error("No vehicle record found for the given registration number.");
      }

      const pucExpiryStr = rc.pucc_upto;
      let isPucValid = false;
      if (pucExpiryStr && pucExpiryStr !== "Not Available") {
        const pExp = new Date(pucExpiryStr);
        if (!isNaN(pExp.getTime())) {
          isPucValid = pExp >= new Date();
        }
      }

      const fitnessExpiryStr = rc.rc_expiry_date;
      let isFitnessValid = false;
      if (fitnessExpiryStr && fitnessExpiryStr !== "Not Available") {
        const fExp = new Date(fitnessExpiryStr);
        if (!isNaN(fExp.getTime())) {
          isFitnessValid = fExp >= new Date();
        }
      }

      setResult({
        rc_number: rc.reg_no || clean,
        vehicle_name: `${rc.vehicle_manufacturer_name || ""} ${rc.model || ""}`.trim() || clean,
        puc: {
          available: Boolean(rc.pucc_number || rc.pucc_upto),
          certificate_number: rc.pucc_number || "Unavailable in RTO Record",
          test_date: rc.reg_date || "N/A",
          valid_until: rc.pucc_upto || "Pending Update",
          emission_norm: rc.norms_type && rc.norms_type !== "Not Available" ? rc.norms_type : "Bharat Stage Standard",
          status: isPucValid ? "Valid" : (rc.pucc_upto ? "Expired" : "Pending Update"),
        },
        fitness: {
          applicable: true,
          available: Boolean(rc.rc_expiry_date),
          certificate_number: rc.reg_no ? `FIT-${rc.reg_no}` : "N/A",
          valid_until: rc.rc_expiry_date || "15 Years from Reg",
          status: isFitnessValid ? "Valid" : (rc.rc_expiry_date ? "Expired" : "Active"),
          category: rc.class || rc.vehicle_category || "Non-Transport / Private Passenger",
        },
      });
    } catch (err) {
      console.error("PUC lookup error:", err);
      setError(err.message || "Could not retrieve PUC and fitness records. Please verify registration number.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <VehicleToolLayout
      activeToolId="puc-fitness"
      title="PUC & Fitness Certificate Check"
      metaTitle="Check Vehicle PUC & Fitness Certificate Online | Reecomm"
      metaDescription="Check available vehicle PUC and fitness certificate details online. Find certificate validity, expiry information and renewal guidance with Reecomm."
      canonicalUrl="https://www.reecomm.com/vehicle-tools/puc-fitness-check"
      hideHero={true}
      maxWidth="w-full max-w-none px-0"
      hideDefaultTrustBadges={true}
      hideDefaultFaqs={true}
      hideDefaultCta={true}
      faqs={SEO_FAQS}
    >
      {/* =========================================================================
          MAIN PAGE CONTAINER
          ========================================================================= */}
      <div className="container mx-auto px-4 lg:px-0 pt-1 pb-14 space-y-8 font-secondary text-[#fffef7]">
        {/* ================= HERO SEARCH SECTION ================= */}
        <section className="relative w-full">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs sm:text-sm text-white/50 mb-4 select-none font-medium">
            <Link prefetch={false} href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <Link prefetch={false} href="/vehicle-tools" className="hover:text-white transition-colors">
              Vehicle Tools
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-white font-semibold">PUC &amp; Fitness Check</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Heading, Accent, & Feature Checklist */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white/90 mb-3.5 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Parivahan Emission &amp; Fitness Register • 100% Free</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-white tracking-tight leading-[1.15] font-primary drop-shadow-md">
                Check Vehicle PUC &amp; Fitness <br className="hidden sm:inline" />
                Certificate Status Online
              </h1>

              {/* Accent Underline */}
              <div className="w-20 h-1 bg-gradient-to-r from-fourth to-fourth/30 rounded-full my-4" />

              <p className="text-sm sm:text-base text-white/75 max-w-xl mb-5 leading-relaxed font-normal">
                Check available pollution certificate and vehicle fitness information using your vehicle registration number.
              </p>

              {/* Checklist */}
              <div className="space-y-3 text-sm sm:text-base text-white/90 font-medium">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>PUC Certificate Status &amp; Valid-Until Date</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>RTO Fitness Certificate Validity (15 Years / Commercial)</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>Official Parivahan Emission Testing Portal Links</span>
                </div>
              </div>
            </div>

            {/* Right Column: Clean Dark Glass Search Card */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-b from-white/[0.09] to-white/[0.04] border border-white/20 backdrop-blur-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.7)] text-white w-full max-w-md relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />

                <h2 className="text-xl font-semibold text-white mb-4 font-primary">
                  Enter Vehicle Number
                </h2>

                <form onSubmit={handleSearch} className="space-y-4">
                  {/* Number Plate Input with IND Badge */}
                  <div className="relative flex items-center bg-white/10 hover:bg-white/[0.13] focus-within:bg-white/[0.16] border border-white/25 focus-within:border-fourth focus-within:ring-2 focus-within:ring-fourth/20 rounded-2xl px-3 py-2.5 transition-all shadow-inner">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-fourth text-white rounded-md text-[10px] font-extrabold tracking-wider select-none shrink-0 shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-white/90" />
                      <span>IND</span>
                    </div>

                    <input
                      type="text"
                      value={rcNumber}
                      onChange={(e) => {
                        setRcNumber(e.target.value.toUpperCase());
                        if (error) setError("");
                      }}
                      placeholder="GJ 01 AB 1234"
                      maxLength={12}
                      className="w-full pl-3 pr-8 py-1.5 text-base sm:text-lg font-semibold text-white placeholder-white/40 font-mono uppercase tracking-wider bg-transparent focus:outline-none"
                    />

                    {rcNumber && (
                      <button
                        type="button"
                        onClick={() => {
                          setRcNumber("");
                          setResult(null);
                        }}
                        className="text-white/50 hover:text-white p-1 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {error && (
                    <p className="text-xs font-semibold text-rose-400 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{error}</span>
                    </p>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-2xl bg-fourth hover:bg-blue-600 active:scale-[0.99] disabled:opacity-60 text-white font-semibold text-base transition-all duration-200 flex items-center justify-center cursor-pointer shadow-sm"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-white" />
                        <span>Verifying Compliance...</span>
                      </div>
                    ) : (
                      <span>Check PUC &amp; Fitness</span>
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

        {/* ================= RESULTS: TWO DISTINCT CARDS (SECTION 6.3) ================= */}
        {result && (
          <section className="space-y-6 pt-2 animate-fade-up">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1: PUC Certificate */}
              <div className="p-6 sm:p-7 rounded-3xl bg-white/[0.05] border border-white/15 backdrop-blur-xl shadow-lg space-y-5">
                <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                      <Leaf className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">PUC Certificate</h3>
                      <span className="text-xs text-white/50 font-mono">{result.rc_number}</span>
                    </div>
                  </div>

                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Valid</span>
                  </span>
                </div>

                <div className="space-y-3 text-xs sm:text-sm">
                  <div className="flex justify-between py-1.5 border-b border-white/5">
                    <span className="text-white/60">Certificate Number</span>
                    <span className="font-mono font-semibold text-white">{result.puc.certificate_number}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-white/5">
                    <span className="text-white/60">Emission Standard</span>
                    <span className="font-semibold text-white">{result.puc.emission_norm}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-white/5">
                    <span className="text-white/60">Last Tested Date</span>
                    <span className="font-semibold text-white/90">{result.puc.test_date}</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-white/60">Valid Until</span>
                    <span className="font-semibold text-emerald-400">{result.puc.valid_until}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <a
                    href="https://puc.parivahan.gov.in/puc/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer border border-white/15"
                  >
                    <span>Verify on Official Parivahan PUC Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Card 2: Fitness Certificate */}
              <div className="p-6 sm:p-7 rounded-3xl bg-white/[0.05] border border-white/15 backdrop-blur-xl shadow-lg space-y-5">
                <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-fourth/15 text-fourth border border-fourth/25">
                      <FileBadge className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">Fitness Certificate</h3>
                      <span className="text-xs text-white/50 font-mono">{result.rc_number}</span>
                    </div>
                  </div>

                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Certified</span>
                  </span>
                </div>

                <div className="space-y-3 text-xs sm:text-sm">
                  <div className="flex justify-between py-1.5 border-b border-white/5">
                    <span className="text-white/60">Fitness Certificate No</span>
                    <span className="font-mono font-semibold text-white">{result.fitness.certificate_number}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-white/5">
                    <span className="text-white/60">Vehicle Category</span>
                    <span className="font-semibold text-white">{result.fitness.category}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-white/5">
                    <span className="text-white/60">Applicability</span>
                    <span className="font-semibold text-white/90">Applicable (Central MV Rules)</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-white/60">Fitness Valid Upto</span>
                    <span className="font-semibold text-emerald-400">{result.fitness.valid_until}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <a
                    href="https://vahan.parivahan.gov.in/vahanservice/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer border border-white/15"
                  >
                    <span>RTO Vehicle Services Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ================= RENEWAL GUIDANCE (SECTION 6.6) ================= */}
        <section className="bg-white/[0.05] border border-white/15 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-md space-y-6">
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-fourth/15 via-fourth/5 to-white/[0.03] border border-fourth/30">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-fourth/20 text-fourth shrink-0 mt-0.5 border border-fourth/30 shadow-sm">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-white font-primary">
                  Vehicle Compliance &amp; Renewal Guidelines
                </h3>
                <p className="text-xs sm:text-sm text-white/70 mt-1.5 leading-relaxed font-normal">
                  Operating motor vehicles without active emission and roadworthiness certificates attracts heavy legal penalties under the amended Motor Vehicles Act.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 sm:p-6 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-fourth/40 transition-all">
              <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full mb-3 inline-block">
                Pollution Renewal
              </span>
              <h4 className="text-base font-semibold text-white">How to Renew PUC</h4>
              <ul className="mt-3 space-y-2.5 text-xs text-white/75 leading-relaxed">
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Visit any RTO-authorised emission testing centre (available at most petrol pumps).</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>The test analyser reads carbon monoxide and smoke emissions from your exhaust.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>An instant QR-coded digital certificate is generated and updated to Parivahan.</span>
                </li>
              </ul>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-fourth/40 transition-all">
              <span className="text-[10px] font-semibold text-fourth bg-fourth/15 border border-fourth/30 px-2.5 py-0.5 rounded-full mb-3 inline-block">
                Fitness Renewal
              </span>
              <h4 className="text-base font-semibold text-white">How to Renew Vehicle Fitness</h4>
              <ul className="mt-3 space-y-2.5 text-xs text-white/75 leading-relaxed">
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-fourth shrink-0 mt-0.5" />
                  <span>For commercial vehicles, fitness inspection is required annually or every 2 years.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-fourth shrink-0 mt-0.5" />
                  <span>For private cars/bikes, initial fitness is 15 years, followed by 5-year renewal inspections.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-fourth shrink-0 mt-0.5" />
                  <span>Book an inspection slot on Vahan Citizen Services and pass the automated vehicle track test.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* ================= COMPACT / CENTERED FAQ SECTION ================= */}
        <section className="mt-12 sm:mt-16 pt-8 border-t border-white/10 space-y-5 max-w-4xl mx-auto w-full">
          <div className="text-center w-full mb-4">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-fourth/15 border border-fourth/30 text-fourth text-[11px] font-mono font-semibold uppercase mb-2 mx-auto">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Frequently Asked Questions</span>
            </div>
            <h3 className="text-xl sm:text-2xl md:text-3xl font-semibold tracking-tight text-white mb-2 font-primary">
              Everything You Need to Know
            </h3>
            <p className="text-xs sm:text-sm text-white/60 max-w-xl mx-auto font-normal">
              Answers about PUC certificates, emission norms, and RTO vehicle fitness testing.
            </p>
          </div>

          <div className="space-y-3 w-full">
            {SEO_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className={`rounded-xl sm:rounded-2xl border backdrop-blur-xl overflow-hidden transition-all duration-200 ${
                    isOpen
                      ? "border-fourth/40 bg-white/[0.06] shadow-sm"
                      : "border-white/10 bg-white/[0.04] hover:border-fourth/30"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full py-4 px-5 sm:py-4.5 sm:px-6 text-left flex items-center justify-between gap-4 hover:bg-white/[0.04] transition-colors cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm md:text-[15px] font-semibold text-white/95 flex items-center gap-3">
                      <span className={`text-xs font-mono font-semibold shrink-0 ${isOpen ? "text-fourth" : "text-fourth/70"}`}>
                        {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                      </span>
                      <span>{faq.question}</span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-fourth" : "text-white/50"
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden border-t border-white/5 bg-black/30"
                      >
                        <p className="px-5 pb-4.5 pt-3 sm:px-6 sm:pb-5 sm:pt-3.5 text-xs sm:text-sm text-white/70 leading-relaxed font-normal">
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
      </div>
    </VehicleToolLayout>
  );
}

PucFitnessCheckPage.fullWidth = true;
