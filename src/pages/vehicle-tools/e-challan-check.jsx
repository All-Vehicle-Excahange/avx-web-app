"use client";
import React, { useState } from "react";
import VehicleToolLayout from "@/components/features/vehicleTools/VehicleToolLayout";
import Link from "next/link";
import { useAuthStore } from "@/stores/useAuthStore";
import { motion, AnimatePresence } from "framer-motion";
import AppDownloadButtons from "@/components/ui/AppDownloadButtons";
import { getEChallanLookup } from "@/services/vehicleLookup.service";
import {
  Search,
  AlertCircle,
  CheckCircle2,
  Clock,
  MapPin,
  FileText,
  CreditCard,
  Building2,
  ShieldAlert,
  Loader2,
  Info,
  ChevronRight,
  ChevronDown,
  RotateCcw,
  Check,
  HelpCircle,
  Car,
  Landmark,
  ShieldCheck,
  TrendingUp,
  FileBadge,
  AlertTriangle,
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
  {
    id: "valuation",
    title: "Vehicle Valuation",
    icon: TrendingUp,
    href: "/vehicle-tools/used-vehicle-valuation",
    iconColor: "text-purple-400 bg-purple-500/10 border-purple-500/20",
  },
];

// Sample Challan Database
const SAMPLE_CHALLAN_RESPONSE = {
  rc_number: "DL1CAB1234",
  echallan_count: 2,
  total_amount: 1100,
  pending_amount: 1000,
  data: [
    {
      challan_no: "DL17924200831110804",
      challan_date: "31 Aug 2020, 11:08 AM",
      violation_details: [
        {
          offence: "119/177 MVA (Violation of Mandatory Signs: One Way, No Right Turn)",
          penalty: "100",
        },
      ],
      challan_location: "TIRANGA CHOOK ZAKHIRA, NEW DELHI",
      challan_amount: "100",
      status: "Paid",
      payment_date: "02 Sep 2020, 04:15 PM",
      court_status: "No",
      court_name: "Sh. Vaibhav Mehta, MM-PNC",
    },
    {
      challan_no: "DL58291039481920391",
      challan_date: "14 Oct 2023, 03:22 PM",
      violation_details: [
        {
          offence: "112/183(1) MVA (Over Speeding beyond prescribed speed limits)",
          penalty: "1000",
        },
      ],
      challan_location: "RING ROAD NEAR LAJPAT NAGAR FLYOVER",
      challan_amount: "1000",
      status: "Unpaid",
      payment_date: null,
      court_status: "Virtual Court Pending",
      court_name: "Delhi Virtual Traffic Court",
    },
  ],
};

// FAQs directly from UI specification section 2.7
const SEO_FAQS = [
  {
    question: "How can I check an e-challan using my vehicle number?",
    answer:
      "Simply enter your vehicle registration number (e.g., DL1CAB1234 or GJ01AB1234) in the search box above and click 'Check Challans'. Reecomm queries connected traffic enforcement systems across states to display violation details, challan dates, locations, penalty amounts, and payment statuses.",
  },
  {
    question: "How can I check pending traffic challans?",
    answer:
      "All active unpaid and settled traffic challans returned for your vehicle are grouped in your report. Unpaid challans highlight the due fine amount, violation notice, and an official link to settle the penalty on the government Parivahan or State Traffic Police portal.",
  },
  {
    question: "Where can I pay an unpaid traffic challan?",
    answer:
      "Unpaid traffic challans should always be paid through verified official government channels, such as the official Parivahan eChallan portal (echallan.parivahan.gov.in) or your state's online traffic police payment portal. Reecomm provides direct links to the official payment destination without charging additional handling fees.",
  },
  {
    question: "How can I check whether a challan is paid?",
    answer:
      "Once a payment is successfully processed, the status in the central database updates to 'Paid' and displays the payment confirmation date. You can re-run a check on Reecomm anytime to verify if your payment has updated across RTO and traffic police records.",
  },
  {
    question: "What should I do if challan details are incorrect?",
    answer:
      "If you believe an e-challan was issued erroneously (e.g. wrong vehicle captured by camera or cloned number plate), you can raise a grievance directly on the official Parivahan portal under 'Grievance / Dispute Challan' or contest the fine through the assigned Virtual Court (vcourts.gov.in) before the hearing date.",
  },
];

export default function EChallanCheckPage() {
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
        entry_context: "echallan_check",
        trigger_action: "view_report",
      });
      return;
    }

    const clean = rcNumber.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!clean || clean.length < 5) {
      setError("Please enter a valid vehicle registration number (e.g. DL1CAB1234 or GJ01AB1234).");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const resJson = await getEChallanLookup(clean);

      if (!resJson || resJson.success === false) {
        throw new Error(resJson?.message || "Failed to fetch traffic challan details.");
      }

      let rawList = [];
      const innerData = resJson?.data?.data?.data || resJson?.data?.data || resJson?.data;
      if (Array.isArray(innerData)) {
        rawList = innerData;
      }

      let totalAmt = 0;
      let pendingAmt = 0;

      const formattedList = rawList.map((item, idx) => {
        const amt = Number(item.challan_amount || item.amount || 0);
        const isPaid = (item.status || "").toLowerCase().trim() === "paid";
        totalAmt += amt;
        if (!isPaid) pendingAmt += amt;

        return {
          challan_no: item.challan_no || item.challan_number || `CH-${idx + 1}`,
          challan_date: item.challan_date || "N/A",
          challan_amount: String(amt),
          status: isPaid ? "Paid" : "Unpaid",
          violation_details: Array.isArray(item.violation_details) && item.violation_details.length > 0
            ? item.violation_details
            : [
                {
                  offence: item.challan_remark || item.violation || "Traffic Violation",
                  penalty: String(amt),
                },
              ],
          challan_location: item.challan_location || item.location || "Traffic Police Enforcement Zone",
          court_status: item.court_status && item.court_status.trim() !== "No" ? item.court_status.trim() : "No Court Action",
          court_name: item.court_name || "",
          payment_date: item.payment_date || null,
        };
      });

      setResult({
        rc_number: clean,
        echallan_count: formattedList.length,
        total_amount: totalAmt,
        pending_amount: pendingAmt,
        data: formattedList,
      });
    } catch (err) {
      console.error("E-Challan lookup error:", err);
      setError(err.message || "Could not retrieve challan details. Please check registration number and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <VehicleToolLayout
      activeToolId="e-challan"
      title="E-Challan Check"
      metaTitle="Check Online Challan for Car & Bike by Number | Reecomm"
      metaDescription="Check online challan for car and bike using your registration number. View traffic violations, challan amount, date, location and payment status on Reecomm."
      canonicalUrl="https://www.reecomm.com/vehicle-tools/e-challan-check"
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
            <span className="text-white font-semibold">E-Challan Check</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Heading, Accent, & Feature Checklist */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white/90 mb-3.5 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Pan-India Traffic Police & Parivahan Records • 100% Free</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-white tracking-tight leading-[1.15] font-primary drop-shadow-md">
                Check Online Challan for <br className="hidden sm:inline" />
                Car &amp; Bike by Number
              </h1>

              {/* Accent Underline */}
              <div className="w-20 h-1 bg-gradient-to-r from-fourth to-fourth/30 rounded-full my-4" />

              <p className="text-sm sm:text-base text-white/75 max-w-xl mb-5 leading-relaxed font-normal">
                Check available traffic challans for your vehicle using its registration number.
                Review violation details, challan dates, locations, penalty amounts and payment status.
              </p>

              {/* Checklist */}
              <div className="space-y-3 text-sm sm:text-base text-white/90 font-medium">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>Pending &amp; Settled Challan Records</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>Violation Descriptions, Dates &amp; Offence Codes</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>Virtual Court Status &amp; Official Payment Guidance</span>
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
                      placeholder="DL 01 CA 1234"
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
                        <span>Checking Traffic Challans...</span>
                      </div>
                    ) : (
                      <span>Check E-Challan</span>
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

        {/* ================= E-CHALLAN RESULTS SECTION ================= */}
        {result && (
          <section className="space-y-6 pt-2 animate-fade-up">
            {/* Top Summary Header */}
            <div className="p-6 rounded-3xl bg-white/[0.05] border border-white/15 backdrop-blur-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-lg">
              <div>
                <span className="text-xs uppercase font-semibold text-white/50 tracking-wider">
                  Vehicle Registration Record
                </span>
                <div className="flex items-center gap-3 mt-1">
                  <h2 className="text-2xl sm:text-3xl font-bold text-white font-mono">
                    {result.rc_number}
                  </h2>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-fourth/15 text-fourth border border-fourth/30">
                    {result.echallan_count} Record(s) Found
                  </span>
                </div>
              </div>

              {/* Stats badges */}
              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 shrink-0 min-w-[130px]">
                  <span className="text-[11px] text-white/60 block">Total Fine Amount</span>
                  <span className="text-lg font-bold text-white">₹{result.total_amount}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 shrink-0 min-w-[130px]">
                  <span className="text-[11px] text-rose-300/80 block">Pending Amount</span>
                  <span className="text-lg font-bold text-rose-400">₹{result.pending_amount}</span>
                </div>
              </div>
            </div>

            {/* Individual Challan Cards List */}
            <div className="space-y-4">
              <h3 className="text-lg sm:text-xl font-semibold text-white font-primary">
                Challan Records Breakdown
              </h3>

              {result.data && result.data.length > 0 ? (
                result.data.map((challan, idx) => {
                  const isPaid = (challan.status || "").toLowerCase() === "paid";
                  return (
                    <div
                      key={idx}
                      className="p-5 sm:p-6 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-white/20 backdrop-blur-xl transition-all shadow-md space-y-4"
                    >
                      {/* Header Row */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-white/10">
                        <div>
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-fourth" />
                            <span className="font-mono text-sm font-semibold text-white/90">
                              {challan.challan_no}
                            </span>
                          </div>
                          <span className="text-xs text-white/50 flex items-center gap-1.5 mt-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{challan.challan_date}</span>
                          </span>
                        </div>

                        {/* Status Pill */}
                        <div className="flex items-center gap-2">
                          {isPaid ? (
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Paid</span>
                            </span>
                          ) : (
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30 flex items-center gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span>Unpaid Fine</span>
                            </span>
                          )}
                          <span className="text-base sm:text-lg font-bold text-white font-mono ml-2">
                            ₹{challan.challan_amount}
                          </span>
                        </div>
                      </div>

                      {/* Violation & Location Details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                        <div className="space-y-1">
                          <span className="text-white/50 text-xs block">Offence Description</span>
                          <p className="font-medium text-white/90 leading-relaxed">
                            {challan.violation_details?.[0]?.offence || "Traffic Violation"}
                          </p>
                        </div>

                        <div className="space-y-1">
                          <span className="text-white/50 text-xs block">Violation Location</span>
                          <p className="font-medium text-white/80 flex items-start gap-1.5">
                            <MapPin className="w-4 h-4 text-fourth shrink-0 mt-0.5" />
                            <span>{challan.challan_location || "Not Specified on Record"}</span>
                          </p>
                        </div>
                      </div>

                      {/* Additional Metadata / Official Action */}
                      <div className="pt-3 border-t border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                        <div className="text-white/60 space-x-2">
                          <span>Court Status: <strong className="text-white/90">{challan.court_status || "No Court Proceeding"}</strong></span>
                          {challan.court_name && (
                            <span className="text-white/40">({challan.court_name})</span>
                          )}
                        </div>

                        {isPaid && (
                          <span className="text-emerald-400 text-xs flex items-center gap-1 font-medium">
                            <Check className="w-3.5 h-3.5" />
                            <span>Payment cleared on {challan.payment_date || "record"}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-semibold text-white">No Pending Traffic Challans!</h4>
                  <p className="text-xs text-white/70 max-w-md mx-auto">
                    Great news! No pending or unpaid traffic violation notices were found for vehicle registration <span className="font-mono font-bold text-white">{result.rc_number}</span>.
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ================= WHAT IS E-CHALLAN & EDUCATIONAL SECTION ================= */}
        <section className="bg-white/[0.05] border border-white/15 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-md space-y-6">
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-fourth/15 via-fourth/5 to-white/[0.03] border border-fourth/30">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-fourth/20 text-fourth shrink-0 mt-0.5 border border-fourth/30 shadow-sm">
                <FileBadge className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-white font-primary">
                  What is an Electronic Traffic Challan (E-Challan)?
                </h3>
                <p className="text-xs sm:text-sm text-white/70 mt-1.5 leading-relaxed font-normal">
                  An e-Challan is a digital enforcement penalty issued by the Traffic Police and Regional Transport Offices (RTOs) using automated speed cameras, ANPR systems, and handheld smart POS terminals. It is digitally registered under your vehicle’s registration number and linked directly to the national Parivahan central database.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg sm:text-xl font-semibold text-white mb-4 font-primary">
              What does an E-Challan Record Contain?
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-fourth/40 transition-all duration-200 group">
                <div className="p-2.5 w-fit rounded-xl bg-fourth/15 text-fourth mb-3 border border-fourth/25 group-hover:bg-fourth/25 transition-colors">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-semibold text-white">Specific MV Act Offence</h4>
                <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                  Exact Motor Vehicles Act violation sections (e.g., jumping red lights, speeding, no helmet, or unauthorized parking).
                </p>
              </div>

              <div className="p-5 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-fourth/40 transition-all duration-200 group">
                <div className="p-2.5 w-fit rounded-xl bg-fourth/15 text-fourth mb-3 border border-fourth/25 group-hover:bg-fourth/25 transition-colors">
                  <MapPin className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-semibold text-white">Date, Time &amp; Location</h4>
                <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                  Timestamp and exact traffic intersection or highway point where the violation was detected by cameras or traffic officers.
                </p>
              </div>

              <div className="p-5 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-fourth/40 transition-all duration-200 group">
                <div className="p-2.5 w-fit rounded-xl bg-fourth/15 text-fourth mb-3 border border-fourth/25 group-hover:bg-fourth/25 transition-colors">
                  <CreditCard className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-semibold text-white">Court &amp; Settlement Status</h4>
                <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                  Real-time clearance state, receipt numbers, and whether the case has been referred to a Virtual Court (vcourts.gov.in).
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= HOW TO CHECK CHALLANS (COMPARISON) ================= */}
        <section className="bg-white/[0.05] border border-white/15 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-md">
          <h3 className="text-lg sm:text-xl font-semibold text-white mb-2 font-primary">
            How to Check Traffic Challan Status Online?
          </h3>
          <p className="text-xs sm:text-sm text-white/60 mb-6 font-normal">
            Checking vehicle e-challan status on Reecomm is significantly faster and hassle-free compared to navigating multiple state police portals.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Reecomm Portal */}
            <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-fourth/15 via-white/[0.04] to-transparent border-2 border-fourth/40 shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-base font-semibold text-white">Using Reecomm</h4>
                <span className="text-[10px] font-semibold text-fourth bg-fourth/15 px-2.5 py-1 rounded-full border border-fourth/30">
                  Recommended (Instant)
                </span>
              </div>
              <ul className="space-y-3 text-xs sm:text-sm text-white/80">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-fourth shrink-0 mt-0.5" />
                  <span>Enter vehicle number without spaces or special characters.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-fourth shrink-0 mt-0.5" />
                  <span>Multi-state police and RTO aggregation in a single unified view.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-fourth shrink-0 mt-0.5" />
                  <span>Direct links to verified official payment routes without extra charges.</span>
                </li>
              </ul>
            </div>

            {/* State Portals */}
            <div className="p-5 sm:p-6 rounded-2xl bg-white/[0.03] border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-base font-semibold text-white/90">Through Separate State Portals</h4>
                <span className="text-[10px] font-semibold text-white/50 bg-white/10 px-2.5 py-1 rounded-full border border-white/10">
                  Manual Lookup
                </span>
              </div>
              <ul className="space-y-3 text-xs sm:text-sm text-white/60">
                <li className="flex items-start gap-2.5">
                  <span className="w-4 h-4 rounded-full bg-white/10 text-white/80 flex items-center justify-center text-[10px] font-semibold shrink-0 mt-0.5">
                    1
                  </span>
                  <span>Must identify which individual state police agency issued the notice.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-4 h-4 rounded-full bg-white/10 text-white/80 flex items-center justify-center text-[10px] font-semibold shrink-0 mt-0.5">
                    2
                  </span>
                  <span>Requires full chassis number or engine number for simple queries.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-4 h-4 rounded-full bg-white/10 text-white/80 flex items-center justify-center text-[10px] font-semibold shrink-0 mt-0.5">
                    3
                  </span>
                  <span>Mandatory visual captcha code verification on every refresh.</span>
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
              Answers about online traffic fines, Parivahan challans, and settlement guidelines.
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

EChallanCheckPage.fullWidth = true;
