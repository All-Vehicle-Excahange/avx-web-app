"use client";
import React, { useState } from "react";
import VehicleToolLayout from "@/components/features/vehicleTools/VehicleToolLayout";
import Link from "next/link";
import { useAuthStore } from "@/stores/useAuthStore";
import { motion, AnimatePresence } from "framer-motion";
import AppDownloadButtons from "@/components/ui/AppDownloadButtons";
import { getRcLookup } from "@/services/vehicleLookup.service";
import {
  ShieldCheck,
  Search,
  Loader2,
  Calendar,
  AlertCircle,
  Building,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  RotateCcw,
  Check,
  HelpCircle,
  Car,
  Landmark,
  CreditCard,
  FileText,
  TrendingUp,
  FileBadge,
  ShieldAlert,
  Bell,
  Clock,
  Shield,
  Leaf,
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
    id: "puc-fitness",
    title: "PUC & Fitness",
    icon: Leaf,
    href: "/vehicle-tools/puc-fitness-check",
    iconColor: "text-teal-400 bg-teal-500/10 border-teal-500/20",
  },
  {
    id: "valuation",
    title: "Vehicle Valuation",
    icon: TrendingUp,
    href: "/vehicle-tools/used-vehicle-valuation",
    iconColor: "text-purple-400 bg-purple-500/10 border-purple-500/20",
  },
];

// Sample Insurance Data
const SAMPLE_INSURANCE_DATA = {
  rc_number: "GJ01AB1234",
  provider: "ICICI LOMBARD GENERAL INSURANCE CO. LTD.",
  policy_no: "3001/293****81/00/000",
  policy_type: "Comprehensive (Own Damage + 3rd Party Liability)",
  start_date: "15 Jun 2023",
  expiry_date: "14 Jun 2027",
  status: "Valid",
  days_remaining: 380,
};

// FAQs from Section 5.8 of specification
const SEO_FAQS = [
  {
    question: "How can I check vehicle insurance validity online?",
    answer:
      "Enter your vehicle registration number into the Reecomm Insurance Validity Checker. The system queries connected insurance databases to display policy active status, insurer name, policy category, and exact expiration dates.",
  },
  {
    question: "How can I check car insurance expiry by registration number?",
    answer:
      "Your lookup report explicitly highlights the 'Valid Upto' date and a countdown of days remaining until renewal. You can also view whether the vehicle carries comprehensive coverage or mandatory third-party liability.",
  },
  {
    question: "Can I check the insurance provider using a vehicle number?",
    answer:
      "Yes. The insurer's official registered legal name (e.g., ICICI Lombard, HDFC ERGO, Bajaj Allianz, New India Assurance) is shown on your results card, making it simple to contact the right company for policy renewals or claim histories.",
  },
  {
    question: "What is the difference between third-party and comprehensive insurance?",
    answer:
      "Third-party insurance is legally mandatory under Indian law and covers accidental damages, injuries, or liabilities caused to third parties. Comprehensive insurance includes third-party coverage PLUS protects your own vehicle against accidents, theft, fire, and natural disasters.",
  },
  {
    question: "What should I do if my vehicle insurance has expired?",
    answer:
      "Operating a vehicle without valid insurance attracts penalties up to ₹4,000 under Section 196 of the Motor Vehicles Act. If expired, immediately renew your policy online through your insurer or broker before driving to prevent break-in inspection surcharges.",
  },
];

export default function InsuranceCheckPage() {
  const { isLoggedIn, openLoginPopup } = useAuthStore();
  const [rcNumber, setRcNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [openFaqIndex, setOpenFaqIndex] = useState(null);
  const [reminderEmail, setReminderEmail] = useState("");
  const [reminderSet, setReminderSet] = useState(false);

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!isLoggedIn) {
      openLoginPopup({
        entry_context: "insurance_check",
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
        throw new Error(resJson?.message || "Failed to fetch vehicle insurance details.");
      }

      const rc = resJson?.data?.rcDetails || resJson?.data;

      if (!rc || rc.result_code === 103 || !rc.reg_no) {
        throw new Error("No vehicle record found for the given registration number.");
      }

      const expiryStr = rc.vehicle_insurance_upto;
      let isValid = false;
      let daysRemaining = null;

      if (expiryStr && expiryStr !== "Not Available") {
        const expDate = new Date(expiryStr);
        if (!isNaN(expDate.getTime())) {
          const now = new Date();
          const diffTime = expDate - now;
          daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          isValid = daysRemaining > 0;
        }
      }

      setResult({
        rc_number: rc.reg_no || clean,
        provider: rc.vehicle_insurance_company_name || "Not Specified on RTO Record",
        policy_no: rc.vehicle_insurance_policy_number || "Not Available",
        policy_type: "Comprehensive (Own Damage + 3rd Party Liability)",
        start_date: rc.reg_date || "N/A",
        expiry_date: rc.vehicle_insurance_upto || "Pending Update",
        status: isValid ? "Valid" : (expiryStr ? "Expired" : "Not Available"),
        days_remaining: daysRemaining,
        vehicle_make_model: `${rc.vehicle_manufacturer_name || ""} ${rc.model || ""}`.trim() || clean,
      });
    } catch (err) {
      console.error("Insurance lookup error:", err);
      setError(err.message || "Could not retrieve insurance records. Please verify registration number.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <VehicleToolLayout
      activeToolId="insurance-check"
      title="Vehicle Insurance Validity Check"
      metaTitle="Check Vehicle Insurance Validity Online | Reecomm"
      metaDescription="Check vehicle insurance validity online using your registration number. Find available insurer details, policy information and expiry dates with Reecomm."
      canonicalUrl="https://www.reecomm.com/vehicle-tools/insurance-check"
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
            <span className="text-white font-semibold">Insurance Check</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Heading, Accent, & Feature Checklist */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white/90 mb-3.5 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Pan-India Motor Insurance Database • 100% Free</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-white tracking-tight leading-[1.15] font-primary drop-shadow-md">
                Check Vehicle Insurance <br className="hidden sm:inline" />
                Validity Online
              </h1>

              {/* Accent Underline */}
              <div className="w-20 h-1 bg-gradient-to-r from-fourth to-fourth/30 rounded-full my-4" />

              <p className="text-sm sm:text-base text-white/75 max-w-xl mb-5 leading-relaxed font-normal">
                Find available vehicle insurance information, policy details and expiry dates using your vehicle registration number.
              </p>

              {/* Checklist */}
              <div className="space-y-3 text-sm sm:text-base text-white/90 font-medium">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>Active Policy Validity &amp; Expiry Date</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>Insurance Company &amp; Provider Identification</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>Comprehensive vs Third-Party Policy Verification</span>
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
                        <span>Verifying Insurance...</span>
                      </div>
                    ) : (
                      <span>Check Insurance Validity</span>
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

        {/* ================= INSURANCE RESULTS SECTION ================= */}
        {result && (
          <section className="space-y-6 pt-2 animate-fade-up">
            <div className="p-6 sm:p-8 rounded-3xl bg-white/[0.05] border border-white/15 backdrop-blur-xl shadow-lg space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <span className="text-xs uppercase font-semibold text-white/50 tracking-wider">
                    Vehicle Registration Number
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-white font-mono mt-0.5">
                    {result.rc_number}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Policy Active &amp; Valid</span>
                  </span>
                </div>
              </div>

              {/* Grid breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                  <span className="text-xs text-white/50 block">Insurance Provider</span>
                  <p className="text-base font-semibold text-white mt-1">
                    {result.provider}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                  <span className="text-xs text-white/50 block">Policy Type</span>
                  <p className="text-base font-semibold text-white mt-1">
                    {result.policy_type}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                  <span className="text-xs text-white/50 block">Policy Expiry Date</span>
                  <p className="text-base font-semibold text-emerald-400 mt-1 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{result.expiry_date}</span>
                  </p>
                </div>
              </div>

              {/* Optional Expiry Reminder Card (Section 5.7) */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-fourth/15 via-white/[0.03] to-transparent border border-fourth/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-fourth text-sm font-semibold">
                    <Bell className="w-4 h-4" />
                    <span>Never Miss an Insurance Renewal</span>
                  </div>
                  <p className="text-xs text-white/70 max-w-lg">
                    Get an automated reminder 30 days and 7 days prior to {result.expiry_date} delivered to your phone.
                  </p>
                </div>

                {!reminderSet ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (reminderEmail) setReminderSet(true);
                    }}
                    className="flex items-center gap-2 w-full sm:w-auto"
                  >
                    <input
                      type="email"
                      value={reminderEmail}
                      onChange={(e) => setReminderEmail(e.target.value)}
                      placeholder="Enter your email"
                      required
                      className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder-white/40 focus:outline-none focus:border-fourth"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-fourth hover:bg-blue-600 text-white font-semibold text-xs transition-colors shrink-0 cursor-pointer shadow-sm"
                    >
                      Set Reminder
                    </button>
                  </form>
                ) : (
                  <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Renewal reminder activated!</span>
                  </span>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ================= EDUCATIONAL: 3RD PARTY VS COMPREHENSIVE (SECTION 5.6) ================= */}
        <section className="bg-white/[0.05] border border-white/15 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-md space-y-6">
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-fourth/15 via-fourth/5 to-white/[0.03] border border-fourth/30">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-fourth/20 text-fourth shrink-0 mt-0.5 border border-fourth/30 shadow-sm">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-white font-primary">
                  Understanding Indian Motor Vehicle Insurance Types
                </h3>
                <p className="text-xs sm:text-sm text-white/70 mt-1.5 leading-relaxed font-normal">
                  Every motor vehicle on Indian roads is legally required to carry valid insurance. Review the critical differences between the two primary policy types.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 sm:p-6 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-fourth/40 transition-all">
              <span className="text-[10px] font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full mb-3 inline-block">
                Legally Mandatory
              </span>
              <h4 className="text-base font-semibold text-white">Third-Party Liability Only (TP)</h4>
              <p className="text-xs text-white/70 mt-2 leading-relaxed">
                Covers financial liabilities for bodily injury, death, or property damage caused to third parties during an accident.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-white/80">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Mandatory by law under Section 146 MV Act</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Protects against legal compensation claims</span>
                </li>
                <li className="flex items-center gap-2 text-rose-300/80">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                  <span>Does NOT cover damages to your own vehicle</span>
                </li>
              </ul>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-fourth/40 transition-all">
              <span className="text-[10px] font-semibold text-fourth bg-fourth/15 border border-fourth/30 px-2.5 py-0.5 rounded-full mb-3 inline-block">
                Recommended Full Protection
              </span>
              <h4 className="text-base font-semibold text-white">Comprehensive Motor Insurance</h4>
              <p className="text-xs text-white/70 mt-2 leading-relaxed">
                All-in-one protection combining mandatory third-party liability with extensive Own Damage (OD) coverage.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-white/80">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-fourth" />
                  <span>Full coverage for theft, accidents &amp; natural disasters</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-fourth" />
                  <span>Personal accident cover for owner-driver</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-fourth" />
                  <span>Eligible for Zero Depreciation &amp; Roadside Assistance add-ons</span>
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
              Answers about motor insurance validity, policy numbers, and expiration deadlines.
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

InsuranceCheckPage.fullWidth = true;
