"use client";
import React, { useState } from "react";
import VehicleToolLayout from "@/components/features/vehicleTools/VehicleToolLayout";
import Link from "next/link";
import { useAuthStore } from "@/stores/useAuthStore";
import { motion, AnimatePresence } from "framer-motion";
import AppDownloadButtons from "@/components/ui/AppDownloadButtons";
import { getRcLookup } from "@/services/vehicleLookup.service";
import {
  Landmark,
  FileCheck,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  HelpCircle,
  FileText,
  Search,
  Loader2,
  ArrowRight,
  ShieldAlert,
  ChevronRight,
  ChevronDown,
  RotateCcw,
  Check,
  Building2,
  CreditCard,
  ShieldCheck,
  TrendingUp,
  FileBadge,
  Info,
  BadgeAlert,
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
  {
    id: "valuation",
    title: "Vehicle Valuation",
    icon: TrendingUp,
    href: "/vehicle-tools/used-vehicle-valuation",
    iconColor: "text-purple-400 bg-purple-500/10 border-purple-500/20",
  },
];

// Sample Finance Data
const SAMPLE_FINANCE_DATA = {
  rc_number: "GJ01AB1234",
  hypothecation: {
    is_registered: true,
    status: "Registered",
    financier_name: "HDFC BANK LIMITED",
    agreement_type: "Hypothecation (HP)",
    termination_record: false,
    termination_date: null,
    rto_endorsement: "Endorsed on RC Master Record",
  },
};

// FAQs from Section 4.8 of specification
const SEO_FAQS = [
  {
    question: "What is hypothecation in a vehicle RC?",
    answer:
      "Hypothecation is an official legal endorsement stamped on your vehicle Registration Certificate (RC) certifying that the vehicle was purchased with a loan and that the lending bank or NBFC retains a financial lien on the vehicle until the loan is fully satisfied.",
  },
  {
    question: "How can I check vehicle finance details online?",
    answer:
      "Enter your vehicle registration number in the Reecomm lookup tool above. Our system retrieves official registration records to verify whether hypothecation is currently registered, the name of the financier bank, and whether an RTO termination record exists.",
  },
  {
    question: "Does hypothecation mean the vehicle loan is active?",
    answer:
      "Not necessarily. An RC hypothecation record only shows that a loan was officially registered. Even if the owner has paid off all EMIs, the hypothecation stays on the RC until Form 35 and a Bank NOC are formally submitted to the RTO to remove it.",
  },
  {
    question: "How can I remove hypothecation from my RC?",
    answer:
      "To remove hypothecation: 1) Pay off all loan dues with your financier. 2) Obtain Form 35 (two signed copies) and a Bank NOC. 3) Apply for Hypothecation Termination (HPT) at your registered RTO along with the original RC, PUC, and insurance copy.",
  },
  {
    question: "What is an NOC in vehicle finance?",
    answer:
      "A No Objection Certificate (NOC) is an official clearance letter issued by the financing bank certifying that the borrower has cleared all outstanding loan dues and that the bank has no objection to the RTO removing their lien from the RC.",
  },
  {
    question: "Can I sell a vehicle with hypothecation registered?",
    answer:
      "You cannot complete an official ownership transfer at the RTO without clearing the hypothecation or obtaining a valid bank NOC. Reecomm automobile consultants can guide buyers and sellers through loan foreclosure and simultaneous hypothecation removal during sale.",
  },
];

export default function FinanceCheckPage() {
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
        entry_context: "finance_check",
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
        throw new Error(resJson?.message || "Failed to fetch vehicle finance & hypothecation records.");
      }

      const rc = resJson?.data?.rcDetails || resJson?.data;

      if (!rc || rc.result_code === 103 || !rc.reg_no) {
        throw new Error("No vehicle record found for the given registration number.");
      }

      const isFinanced =
        rc.financed === true ||
        rc.financed === 1 ||
        String(rc.financed || "").toLowerCase().includes("yes") ||
        String(rc.financed || "").toLowerCase().includes("true") ||
        Boolean(rc.rc_financer && rc.rc_financer !== "Not Available" && String(rc.rc_financer).trim() !== "");

      setResult({
        rc_number: rc.reg_no || clean,
        vehicle_name: `${rc.vehicle_manufacturer_name || ""} ${rc.model || ""}`.trim() || clean,
        hypothecation: {
          is_registered: isFinanced,
          status: isFinanced ? "Registered" : "No Hypothecation",
          financier_name: rc.rc_financer || (isFinanced ? "Financier Bank" : "None (Vehicle is fully self-financed)"),
          agreement_type: isFinanced ? "Hypothecation (HP)" : "N/A",
          termination_record: !isFinanced,
          termination_date: !isFinanced ? "No Lien on Record" : null,
          rto_endorsement: isFinanced ? "Endorsed on RC Master Record" : "Clear (No Active Lien)",
        },
      });
    } catch (err) {
      console.error("Finance lookup error:", err);
      setError(err.message || "Could not retrieve hypothecation records. Please verify registration number.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <VehicleToolLayout
      activeToolId="finance-check"
      title="Vehicle Finance & Loan Check"
      metaTitle="Check Vehicle Finance & Hypothecation Online | Reecomm"
      metaDescription="Check available vehicle finance and hypothecation details online. Find registered financier information and understand loan closure and NOC requirements with Reecomm."
      canonicalUrl="https://www.reecomm.com/vehicle-tools/finance-check"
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
            <span className="text-white font-semibold">Finance &amp; Hypothecation Check</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Heading, Accent, & Feature Checklist */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white/90 mb-3.5 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>RTO Endorsements &amp; Bank Lien Records • 100% Free</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-white tracking-tight leading-[1.15] font-primary drop-shadow-md">
                Check Vehicle Finance &amp; <br className="hidden sm:inline" />
                Hypothecation Details Online
              </h1>

              {/* Accent Underline */}
              <div className="w-20 h-1 bg-gradient-to-r from-fourth to-fourth/30 rounded-full my-4" />

              <p className="text-sm sm:text-base text-white/75 max-w-xl mb-5 leading-relaxed font-normal">
                Check available finance records, registered hypothecation and financier information using your vehicle registration number.
              </p>

              {/* Checklist */}
              <div className="space-y-3 text-sm sm:text-base text-white/90 font-medium">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>Registered Hypothecation Status (HP)</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>Financier / Bank Name Verification</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>Form 35 &amp; Bank NOC Removal Guidance</span>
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
                        <span>Checking Hypothecation...</span>
                      </div>
                    ) : (
                      <span>Check Finance Details</span>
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

        {/* ================= FINANCE RESULTS SECTION ================= */}
        {result && (
          <section className="space-y-6 pt-2 animate-fade-up">
            {/* Hypothecation Card */}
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
                  {result.hypothecation.is_registered ? (
                    <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Hypothecation Registered</span>
                    </span>
                  ) : (
                    <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>No Hypothecation Recorded</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Grid details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                  <span className="text-xs text-white/50 block">Financier / Bank Name</span>
                  <p className="text-base font-semibold text-white mt-1">
                    {result.hypothecation.financier_name}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                  <span className="text-xs text-white/50 block">Agreement Type</span>
                  <p className="text-base font-semibold text-white mt-1">
                    {result.hypothecation.agreement_type}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                  <span className="text-xs text-white/50 block">RTO Termination Record</span>
                  <p className="text-base font-semibold text-rose-300 mt-1">
                    {result.hypothecation.termination_record ? "Terminated / Cleared" : "Not Found (Active Lien)"}
                  </p>
                </div>
              </div>

              {/* Critical Product Distinction Alert (Specification 4.3) */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3">
                <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-amber-200/90 leading-relaxed font-normal">
                  <strong>Important Clarification:</strong> An RC hypothecation record indicates a registered finance-related interest with the RTO. It does not independently confirm whether a loan is currently active, the exact outstanding balance, or if EMIs are pending. Please contact {result.hypothecation.financier_name} directly to obtain final foreclosure statements.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ================= HOW TO REMOVE HYPOTHECATION (SPECIFICATION 4.6) ================= */}
        <section className="bg-white/[0.05] border border-white/15 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-md space-y-6">
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-fourth/15 via-fourth/5 to-white/[0.03] border border-fourth/30">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-fourth/20 text-fourth shrink-0 mt-0.5 border border-fourth/30 shadow-sm">
                <Landmark className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-white font-primary">
                  How to Remove Hypothecation (HPT) from Your RC
                </h3>
                <p className="text-xs sm:text-sm text-white/70 mt-1.5 leading-relaxed font-normal">
                  Once your vehicle loan has been fully repaid, follow the standard 4-step procedure to remove the bank endorsement from your Registration Certificate.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-fourth/40 transition-all">
              <span className="w-7 h-7 rounded-full bg-fourth/20 text-fourth flex items-center justify-center font-mono font-bold text-xs mb-3 border border-fourth/30">
                1
              </span>
              <h4 className="text-sm font-semibold text-white">Close Vehicle Loan</h4>
              <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                Repay all pending EMIs and confirm foreclosure requirements with your financing bank.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-fourth/40 transition-all">
              <span className="w-7 h-7 rounded-full bg-fourth/20 text-fourth flex items-center justify-center font-mono font-bold text-xs mb-3 border border-fourth/30">
                2
              </span>
              <h4 className="text-sm font-semibold text-white">Obtain Form 35 &amp; NOC</h4>
              <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                Receive the signed No Objection Certificate (NOC) and two signed copies of Form 35 from the lender.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-fourth/40 transition-all">
              <span className="w-7 h-7 rounded-full bg-fourth/20 text-fourth flex items-center justify-center font-mono font-bold text-xs mb-3 border border-fourth/30">
                3
              </span>
              <h4 className="text-sm font-semibold text-white">Apply for Termination</h4>
              <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                Submit documents at your RTO (or online via Parivahan Vahan Citizen portal) with the original RC.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-fourth/40 transition-all">
              <span className="w-7 h-7 rounded-full bg-fourth/20 text-fourth flex items-center justify-center font-mono font-bold text-xs mb-3 border border-fourth/30">
                4
              </span>
              <h4 className="text-sm font-semibold text-white">Verify Clean RC</h4>
              <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                Receive the updated Smart Card RC confirming lien removal, enabling hassle-free vehicle resale.
              </p>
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
              Clear answers about vehicle hypothecation, Form 35, bank NOCs, and RTO endorsements.
            </p>
          </div>

          <div className="space-y-3 w-full">
            {SEO_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className={`rounded-xl sm:rounded-2xl border backdrop-blur-xl overflow-hidden transition-all duration-200 ${isOpen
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
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180 text-fourth" : "text-white/50"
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

FinanceCheckPage.fullWidth = true;
