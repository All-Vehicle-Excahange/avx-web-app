"use client";
import React, { useState } from "react";
import VehicleToolLayout from "@/components/features/vehicleTools/VehicleToolLayout";
import Link from "next/link";
import { useAuthStore } from "@/stores/useAuthStore";
import { motion, AnimatePresence } from "framer-motion";
import AppDownloadButtons from "@/components/ui/AppDownloadButtons";
import { getRcLookup } from "@/services/vehicleLookup.service";
import {
  Search,
  CreditCard,
  Car,
  Calendar,
  Shield,
  FileCheck,
  Landmark,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Info,
  HelpCircle,
  Fuel,
  FileText,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Leaf,
  Clock,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  ArrowRight,
  ExternalLink,
  Share2,
  Check,
  Copy,
  MapPin,
  RotateCcw,
  BadgeAlert,
  Lock,
  Unlock,
  Bike,
  Smartphone,
  Star,
  Download,
  AlertTriangle,
  History,
  FileBadge,
} from "lucide-react";

/* ================= LIVE RC DETAILS DATA UTILITIES ================= */

// Helper to mask owner name for privacy when not logged in
const maskName = (name) => {
  if (!name || name === "N/A") return "Protected";
  return name
    .trim()
    .split(/\s+/)
    .map((part) => {
      if (part.length <= 2) return part;
      return part[0] + "*".repeat(Math.max(1, part.length - 2)) + part[part.length - 1];
    })
    .join(" ");
};

// Helper to mask registered mobile number
const maskMobile = (mobile) => {
  if (!mobile) return "+91-98******01";
  const digits = mobile.replace(/[^0-9]/g, "");
  if (digits.length >= 10) {
    const last10 = digits.slice(-10);
    return `+91-${last10.slice(0, 2)}******${last10.slice(-2)}`;
  }
  return "+91-98******01";
};

// Helper to calculate vehicle age from registration date
const MONTH_INDEX_MAP = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

const calculateVehicleAge = (regDateStr) => {
  if (!regDateStr) return "N/A";
  try {
    const parts = String(regDateStr).trim().split(/[-/]/);
    let date;
    if (parts.length === 3) {
      const parseMonth = (m) => {
        const num = Number(m);
        if (!isNaN(num)) return num - 1;
        return MONTH_INDEX_MAP[String(m).trim().slice(0, 3).toLowerCase()];
      };
      if (parts[0].length === 4) {
        date = new Date(Number(parts[0]), parseMonth(parts[1]), Number(parts[2]));
      } else {
        date = new Date(Number(parts[2]), parseMonth(parts[1]), Number(parts[0]));
      }
    } else {
      date = new Date(regDateStr);
    }
    if (isNaN(date.getTime())) return "N/A";
    const now = new Date();
    let years = now.getFullYear() - date.getFullYear();
    let months = now.getMonth() - date.getMonth();
    if (months < 0) {
      years--;
      months += 12;
    }
    if (years <= 0) return `${Math.max(1, months)} Months`;
    return `${years} Years, ${months} Months`;
  } catch {
    return "N/A";
  }
};

/* ================= TOP RELEVANT VEHICLE SERVICES ================= */
const TOP_SERVICES = [
  {
    id: "e-challan",
    title: "E-Challan Check",
    href: "/vehicle-tools/e-challan-check",
    icon: FileText,
    iconColor: "text-rose-400 bg-rose-500/10 border-rose-500/20",
  },
  {
    id: "finance-check",
    title: "Finance & Loan",
    href: "/vehicle-tools/finance-check",
    icon: Landmark,
    iconColor: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  },
  {
    id: "insurance-check",
    title: "Insurance Check",
    href: "/vehicle-tools/insurance-check",
    icon: ShieldCheck,
    iconColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    id: "puc-fitness",
    title: "PUC & Fitness",
    href: "/vehicle-tools/puc-fitness-check",
    icon: Leaf,
    iconColor: "text-teal-400 bg-teal-500/10 border-teal-500/20",
  },
  {
    id: "valuation",
    title: "Vehicle Valuation",
    href: "/vehicle-tools/used-vehicle-valuation",
    icon: TrendingUp,
    iconColor: "text-purple-400 bg-purple-500/10 border-purple-500/20",
  },
];

/* ================= ALL-INDIA STATE DIRECTORY ================= */
const POPULAR_STATES = [
  { code: "DL", name: "Delhi", sample: "DL1CAB1234" },
  { code: "GJ", name: "Gujarat", sample: "GJ31L7175" },
  { code: "MH", name: "Maharashtra", sample: "MH02CD4567" },
  { code: "KA", name: "Karnataka", sample: "KA03HA1234" },
  { code: "UP", name: "Uttar Pradesh", sample: "UP32AB1234" },
  { code: "TN", name: "Tamil Nadu", sample: "TN01AA1234" },
  { code: "RJ", name: "Rajasthan", sample: "RJ14CA1234" },
  { code: "TS", name: "Telangana", sample: "TS09FA1234" },
  { code: "HR", name: "Haryana", sample: "HR26AB1234" },
  { code: "PB", name: "Punjab", sample: "PB10AB1234" },
  { code: "WB", name: "West Bengal", sample: "WB02AB1234" },
  { code: "KL", name: "Kerala", sample: "KL07AB1234" },
  { code: "MP", name: "Madhya Pradesh", sample: "MP04AB1234" },
  { code: "BR", name: "Bihar", sample: "BR01AB1234" },
  { code: "AP", name: "Andhra Pradesh", sample: "AP09AB1234" },
];

/* ================= SEO RICH ACCORDION FAQS ================= */
const SEO_FAQS = [
  {
    question: "How do I check a vehicle RC online in India?",
    answer:
      "Enter the registration number on Reecomm’s RC Check tool and run the search. You get RTO-linked make, model, registration date, fuel type, and hypothecation signals within seconds — useful before buying a used car or bike in Gujarat, Delhi, or elsewhere in India.",
  },
  {
    question: "What is a Vehicle Registration Certificate (RC) in India?",
    answer:
      "A Vehicle Registration Certificate (RC) is an official legal identity document issued by the Regional Transport Office (RTO) confirming that a motor vehicle is registered with the Indian Government under the Motor Vehicles Act, 1988. It links the vehicle's engine and chassis numbers to its registered legal owner.",
  },
  {
    question: "How can I check vehicle RC status online on Reecomm?",
    answer:
      "Simply enter the vehicle registration number (e.g. GJ31L7175, DL1CAB1234) into the search bar above and click 'Get RC Information'. Reecomm fetches verified data directly from official RTO registries within seconds without requiring manual OTPs or captchas.",
  },
  {
    question: "What details are shown in an online RC status check?",
    answer:
      "An RC verification reveals Registered RTO code, State, Make & Model, Registration Date, Vehicle Age, Fuel Type, Emission Norms, Active Bank Hypothecation (Loan status), Insurance Validity, Fitness Expiry, PUC validity, and Owner Serial.",
  },
  {
    question: "Why are Ownership Details and Important Dates locked?",
    answer:
      "To protect vehicle owner privacy and prevent misuse of personal information, detailed ownership records and sensitive vehicle dates are secured. Simply sign in with your Reecomm account to immediately unlock and view all details.",
  },
  {
    question: "How do I check if a vehicle is under bank loan hypothecation?",
    answer:
      "Check the 'Other Info' or 'Finance & Loan' section of the report. If the vehicle was purchased via bank finance, the financier bank name (e.g., HDFC Bank, SBI, ICICI) is displayed. If no hypothecation is recorded, it shows zero financial lien.",
  },
  {
    question: "Can I check RC status for both 2-wheelers and 4-wheelers?",
    answer:
      "Yes, Reecomm supports all vehicle classes across India including bikes, scooters (e.g., Activa, Splendor), private motor cars, commercial taxis, and electric vehicles across all 28 states and 8 union territories.",
  },
];

export default function RcDetailsPage() {
  const { isLoggedIn, openLoginPopup } = useAuthStore();

  const [rcInput, setRcInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [rcData, setRcData] = useState(null);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);

  // Accordion state: RTO Details is open by default
  const [openAccordions, setOpenAccordions] = useState({
    rto: true,
    ownership: false,
    dates: false,
    other: false,
  });

  // SEO FAQ open state
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  // Auto-uppercase input
  const handleInputChange = (e) => {
    const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    setRcInput(val);
    if (errorMsg) setErrorMsg("");
  };

  // Perform Real RC Search via Live Reecomm API
  const handleSearch = async (regNo) => {
    if (!isLoggedIn) {
      openLoginPopup({
        entry_context: "rc_details",
        trigger_action: "view_report",
      });
      return;
    }

    const target = (regNo || rcInput || "").trim().toUpperCase().replace(/[\s-]/g, "");

    if (!target) {
      setErrorMsg("Please enter a valid vehicle registration number.");
      return;
    }

    if (target.length < 5) {
      setErrorMsg("Registration number must be at least 5 alphanumeric characters.");
      return;
    }

    setErrorMsg("");
    setLoading(true);

    try {
      const resJson = await getRcLookup(target);

      if (!resJson || resJson.success === false) {
        throw new Error(resJson?.message || "Failed to fetch vehicle RC details.");
      }

      const details = resJson?.data?.rcDetails || resJson?.data;
      const match = resJson?.data?.matchResult;

      // Handle cases where API returns 200 with result_code 103 or "No record found"
      if (!details || details.result_code === 103 || details.message === "No record found for the given input" || !details.reg_no) {
        setErrorMsg(details?.message || "No record found for the given registration number. Please check and try again.");
        setLoading(false);
        return;
      }

      // Detect vehicle kind (bike vs car)
      const rawClass = (details.class || "").toLowerCase();
      const rawCategory = (details.vehicle_category || "").toLowerCase();
      const matchBody = (match?.bodyType || "").toLowerCase();
      const isBike =
        rawClass.includes("cycle") ||
        rawClass.includes("scooter") ||
        rawClass.includes("2w") ||
        rawCategory.includes("2") ||
        matchBody.includes("two");

      const stateCode = target.slice(0, 2);
      const rtoNum = target.slice(2, 4);
      const stateObj = POPULAR_STATES.find((s) => s.code === stateCode);
      const stateName = stateObj ? stateObj.name : (details.split_present_address?.state?.[0] || "India");

      const parsedData = {
        rc_number: details.reg_no || target,
        status: details.status || "Active",
        vehicle_type: isBike ? "bike" : "car",
        owner: {
          name: maskName(details.owner_name || "Vehicle Owner"),
          full_name: details.owner_name || "N/A",
          father_name: details.owner_father_name || "N/A",
          ownership_serial: details.owner_count
            ? (details.owner_count === "1"
              ? "1st Owner"
              : details.owner_count === "2"
                ? "2nd Owner"
                : details.owner_count === "3"
                  ? "3rd Owner"
                  : `${details.owner_count}th Owner`)
            : "1st Owner",
          masked_mobile: details.mobile_number ? maskMobile(details.mobile_number) : "+91-98******01",
          address: details.present_address || details.permanent_address || `RTO ${stateCode}-${rtoNum}, ${stateName}`,
        },
        vehicle: {
          maker: details.vehicle_manufacturer_name || match?.make?.makeDisplay || match?.make?.makeName || "Unknown Manufacturer",
          model: details.model || match?.model?.modelDisplayName || match?.model?.modelName || "Vehicle Model",
          variant: match?.variant || details.body_type || "Standard Variant",
          vehicle_class: details.class || (isBike ? "Motor Cycle / Scooter" : "Motor Car (LMV - Private)"),
          body_type: details.body_type || match?.bodyType || (isBike ? "Two-Wheeler" : "Four-Wheeler"),
          fuel_type: (details.type || match?.fuel || "Petrol").toUpperCase(),
          emission_norm: details.norms_type && details.norms_type !== "Not Available" ? details.norms_type : "BS6 / Standard",
          color: details.vehicle_colour && details.vehicle_colour !== "Not" ? details.vehicle_colour : "Standard",
          engine_no: details.engine || "N/A",
          chassis_no: details.chassis || "N/A",
          seating_capacity: details.vehicle_seat_capacity ? `${details.vehicle_seat_capacity} Persons` : (isBike ? "2 Persons" : "5 Persons"),
          cubic_capacity: details.vehicle_cubic_capacity ? `${details.vehicle_cubic_capacity} cc` : "N/A",
        },
        registration: {
          reg_date: details.reg_date || "N/A",
          vehicle_age: calculateVehicleAge(details.reg_date),
          rto_name: details.reg_authority || `RTO ${stateCode}-${rtoNum || "01"}, ${stateName}`,
          rto_code: details.rto_code || `${stateCode}-${rtoNum || "01"}`,
          state: stateName,
          website: "https://parivahan.gov.in",
        },
        finance: {
          is_hypothecated: !!details.financed || !!details.rc_financer,
          financier_name: details.rc_financer || (details.financed ? "Financed / Bank Lien" : "None (Zero Financial Lien)"),
        },
        validity: {
          fitness_upto: details.rc_expiry_date || "N/A",
          fitness_status: details.status || "Active",
          insurance_upto: details.vehicle_insurance_upto || "N/A",
          insurance_status: details.vehicle_insurance_upto ? "Active" : "N/A",
          insurance_company: details.vehicle_insurance_company_name || "N/A",
          policy_number: details.vehicle_insurance_policy_number || "N/A",
          puc_upto: details.pucc_upto || "N/A",
          puc_status: details.pucc_upto ? "Active" : "N/A",
          road_tax_upto: details.vehicle_tax_upto || "Life Time Paid",
          tax_status: "Paid",
        },
        history: {
          pending_challans: (details.challan_details || []).length,
          total_challans_amount: 0,
          accidents_reported: 0,
        },
      };

      setRcData(parsedData);
      setSearched(true);

      // Smooth scroll down to results
      setTimeout(() => {
        const el = document.getElementById("rc-report-section");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err) {
      console.error("RC Lookup error:", err);
      setErrorMsg(err.message || "Unable to fetch RC details at this moment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Toggle Accordions
  const handleToggleAccordion = (sectionKey) => {
    setOpenAccordions((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  const handleCopySummary = () => {
    if (!rcData) return;
    const text = `Reecomm RC Verification:
Vehicle No: ${rcData.rc_number}
Model: ${rcData.vehicle.maker} ${rcData.vehicle.model}
Owner: ${rcData.owner.name} (${rcData.owner.ownership_serial})
RTO: ${rcData.registration.rto_name}
Registration Date: ${rcData.registration.reg_date} (Age: ${rcData.registration.vehicle_age})
Status: ${rcData.status}
Fitness: ${rcData.validity.fitness_upto}
Insurance: ${rcData.validity.insurance_upto} (${rcData.validity.insurance_status})
Hypothecation: ${rcData.finance.financier_name}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <VehicleToolLayout
      activeToolId="rc-check"
      title="RC Check Online"
      metaTitle="Check RC Online Free — Vehicle Registration, Owner, RTO & Insurance | Reecomm"
      metaDescription="Check vehicle RC online for cars and bikes across Indian RTOs. Verify owner name, registration date, fitness, specs, insurance validity and hypothecation instantly on Reecomm."
      canonicalUrl="https://www.reecomm.com/vehicle-tools/rc-check"
      hideHero={true}
      maxWidth="w-full max-w-none px-0"
      hideDefaultTrustBadges={true}
      hideDefaultFaqs={true}
      hideDefaultCta={true}
      faqs={SEO_FAQS}
    >
      {/* =========================================================================
          MAIN PAGE CONTAINER (MATCHING EXACT FOOTER CONTAINER LINE, NO EXTRA PADDING)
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
            <span className="text-white font-semibold">RC Details</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Heading, Accent, & Feature Checklist */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-fourth/10 border border-fourth/30 text-xs font-semibold text-fourth mb-3.5 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-fourth animate-pulse" />
                <span>Verified Against 1,300+ Indian RTOs • 100% Free</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-white tracking-tight leading-[1.15] font-primary drop-shadow-md">
                Check RC Online From <br className="hidden sm:inline" />
                Vehicle Registration No.
              </h1>

              {/* Accent Underline */}
              <div className="w-20 h-1 bg-gradient-to-r from-fourth to-fourth/30 rounded-full my-4" />

              {/* Checklist */}
              <div className="space-y-3 text-sm sm:text-base text-white/90 font-medium">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>Vehicle &amp; Ownership Details</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>Insurance Details</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-fourth/15 text-fourth flex items-center justify-center shrink-0 border border-fourth/30">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>RTO Details</span>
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

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSearch();
                  }}
                  className="space-y-4"
                >
                  {/* Number Plate Input with IND Badge Inside */}
                  <div className="relative flex items-center bg-white/10 hover:bg-white/[0.13] focus-within:bg-white/[0.16] border border-white/25 focus-within:border-fourth/60 focus-within:ring-2 focus-within:ring-fourth/20 rounded-2xl px-3 py-2.5 transition-all shadow-inner">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-600 text-white rounded-md text-[10px] font-extrabold tracking-wider select-none shrink-0 shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-white/90" />
                      <span>IND</span>
                    </div>

                    <input
                      type="text"
                      value={rcInput}
                      onChange={handleInputChange}
                      placeholder="MH 01 CL 3390"
                      maxLength={12}
                      className="w-full pl-3 pr-8 py-1.5 text-base sm:text-lg font-semibold text-white placeholder-white/40 font-mono uppercase tracking-wider bg-transparent focus:outline-none"
                    />

                    {rcInput && (
                      <button
                        type="button"
                        onClick={() => setRcInput("")}
                        className="text-white/50 hover:text-white p-1 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {errorMsg && (
                    <p className="text-xs font-semibold text-rose-400 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </p>
                  )}

                  {/* Submit Button - Clean, No Extra Shadow, Font Semibold, No Search Icon */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-2xl bg-[#007bff] hover:bg-blue-600 active:scale-[0.99] disabled:opacity-60 text-white font-semibold text-base transition-all duration-200 flex items-center justify-center cursor-pointer shadow-sm"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-white" />
                        <span>Fetching RC Details...</span>
                      </div>
                    ) : (
                      <span>Get RC Information</span>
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

        {/* =========================================================================
              RC REPORT RESULTS (MATCHING USER REFERENCE IMAGE 3 IN DARK THEME)
              ========================================================================= */}
        {searched && rcData && (
          <section id="rc-report-section" className="space-y-6 pt-2">
            {/* TOP HEADER SUMMARY CARD */}
            <div className="bg-white/[0.07] border border-white/20 backdrop-blur-2xl rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex flex-wrap items-center gap-6 sm:gap-8">
                {/* Embossed License Plate Box */}
                <div className="inline-flex items-center bg-[#fefefe] text-slate-950 border-2 border-slate-700 rounded-lg overflow-hidden shadow-md">
                  <div className="bg-neutral-900 text-white px-2 py-2 flex flex-col items-center justify-center border-r border-slate-700">
                    <div className="w-2.5 h-2.5 rounded-full border border-white flex items-center justify-center mb-0.5">
                      <span className="w-1 h-1 rounded-full bg-white" />
                    </div>
                    <span className="text-[9px] font-semibold tracking-tighter leading-none">IND</span>
                  </div>
                  <span className="px-3.5 py-1.5 text-lg sm:text-xl font-semibold tracking-wider font-mono">
                    {rcData.rc_number}
                  </span>
                </div>

                {/* Make & Model */}
                <div>
                  <p className="text-xs uppercase font-semibold text-white/50 tracking-wider">
                    Make &amp; Model
                  </p>
                  <p className="text-base sm:text-lg font-semibold text-white mt-0.5">
                    {rcData.vehicle.model}
                  </p>
                </div>

                {/* Owner Name */}
                <div>
                  <p className="text-xs uppercase font-semibold text-white/50 tracking-wider">
                    Owner Name
                  </p>
                  <p className="text-base sm:text-lg font-semibold text-white mt-0.5">
                    {rcData.owner.full_name || rcData.owner.name}
                  </p>
                </div>
              </div>

              {/* Vehicle Illustration / Avatar */}
              <div className="flex items-center gap-4 self-end md:self-auto">
                <div className="p-3 bg-white/10 rounded-2xl border border-white/15 text-white/90">
                  {rcData.vehicle_type === "bike" ? (
                    <Bike className="w-10 h-10" />
                  ) : (
                    <Car className="w-10 h-10" />
                  )}
                </div>
              </div>
            </div>


            {/* =========================================================================
                  FOUR DROPDOWN / ACCORDION SECTIONS (MATCHING REFERENCE IMAGE 3)
                  ========================================================================= */}
            <div className="space-y-4">
              {/* 1. RTO DETAILS ACCORDION (OPEN BY DEFAULT) */}
              <div className="bg-white/[0.04] border border-white/10 hover:border-white/20 rounded-2xl overflow-hidden backdrop-blur-xl shadow-lg transition-all">
                <button
                  type="button"
                  onClick={() => handleToggleAccordion("rto")}
                  className="w-full p-4 sm:p-5 flex items-center justify-between hover:bg-white/[0.04] transition-colors text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-white/10 text-white/90 border border-white/15 group-hover:bg-white/15 transition-colors">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-white font-primary">
                      RTO Details
                    </h3>
                  </div>
                  <div className="p-1.5 text-white/60 group-hover:text-white transition-colors">
                    {openAccordions.rto ? (
                      <ChevronUp className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
                    )}
                  </div>
                </button>

                {openAccordions.rto && (
                  <div className="px-5 pb-6 pt-2 border-t border-white/10">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Number</p>
                        <p className="text-sm sm:text-base font-semibold text-white mt-1">
                          {rcData.registration.rto_code}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Registered RTO</p>
                        <p className="text-sm sm:text-base font-semibold text-white mt-1">
                          {rcData.registration.rto_name}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">State</p>
                        <p className="text-sm sm:text-base font-semibold text-white mt-1">
                          {rcData.registration.state}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Website</p>
                        <a
                          href={rcData.registration.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs sm:text-sm font-semibold text-white/80 hover:text-white hover:underline mt-1 break-all flex items-center gap-1 cursor-pointer"
                        >
                          <span>{rcData.registration.website}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. OWNERSHIP DETAILS ACCORDION */}
              <div className="bg-white/[0.04] border border-white/10 hover:border-white/20 rounded-2xl overflow-hidden backdrop-blur-xl shadow-lg transition-all">
                <button
                  type="button"
                  onClick={() => handleToggleAccordion("ownership")}
                  className="w-full p-4 sm:p-5 flex items-center justify-between hover:bg-white/[0.04] transition-colors text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-white/10 text-white/90 border border-white/15 group-hover:bg-white/15 transition-colors">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-white font-primary">
                      Ownership Details
                    </h3>
                  </div>
                  <div>
                    {openAccordions.ownership ? (
                      <ChevronUp className="w-5 h-5 text-white/60 group-hover:text-white transition-colors" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-white/60 group-hover:text-white transition-colors" />
                    )}
                  </div>
                </button>

                {openAccordions.ownership && (
                  <div className="px-5 pb-6 pt-2 border-t border-white/10">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Owner Full Name</p>
                        <p className="text-sm sm:text-base font-semibold text-white mt-1">
                          {rcData.owner.full_name}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Ownership Serial</p>
                        <p className="text-sm sm:text-base font-semibold text-white/95 mt-1">
                          {rcData.owner.ownership_serial}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Father / Husband Name</p>
                        <p className="text-sm sm:text-base font-semibold text-white mt-1">
                          {rcData.owner.father_name}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Registered Mobile</p>
                        <p className="text-sm sm:text-base font-semibold text-white mt-1 font-mono">
                          {rcData.owner.masked_mobile}
                        </p>
                      </div>
                      <div className="sm:col-span-2 p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Registered Address</p>
                        <p className="text-sm sm:text-base font-semibold text-white mt-1">
                          {rcData.owner.address}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. IMPORTANT DATES ACCORDION */}
              <div className="bg-white/[0.04] border border-white/10 hover:border-white/20 rounded-2xl overflow-hidden backdrop-blur-xl shadow-lg transition-all">
                <button
                  type="button"
                  onClick={() => handleToggleAccordion("dates")}
                  className="w-full p-4 sm:p-5 flex items-center justify-between hover:bg-white/[0.04] transition-colors text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-white/10 text-white/90 border border-white/15 group-hover:bg-white/15 transition-colors">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-white font-primary">
                      Important Dates
                    </h3>
                  </div>
                  <div>
                    {openAccordions.dates ? (
                      <ChevronUp className="w-5 h-5 text-white/60 group-hover:text-white transition-colors" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-white/60 group-hover:text-white transition-colors" />
                    )}
                  </div>
                </button>

                {openAccordions.dates && (
                  <div className="px-5 pb-6 pt-2 border-t border-white/10">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Registration Date</p>
                        <p className="text-sm sm:text-base font-semibold text-white mt-1">
                          {rcData.registration.reg_date}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Vehicle Age</p>
                        <p className="text-sm sm:text-base font-semibold text-white/95 mt-1">
                          {rcData.registration.vehicle_age}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Fitness / Reg Upto</p>
                        <p className="text-sm sm:text-base font-semibold text-emerald-400 mt-1">
                          {rcData.validity.fitness_upto}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Insurance Expiry</p>
                        <p className="text-sm sm:text-base font-semibold text-emerald-400 mt-1">
                          {rcData.validity.insurance_upto}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">PUC Expiry</p>
                        <p className="text-sm sm:text-base font-semibold text-emerald-400 mt-1">
                          {rcData.validity.puc_upto}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Road Tax Paid Upto</p>
                        <p className="text-sm sm:text-base font-semibold text-white mt-1">
                          {rcData.validity.road_tax_upto}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 4. OTHER INFO ACCORDION */}
              <div className="bg-white/[0.04] border border-white/10 hover:border-white/20 rounded-2xl overflow-hidden backdrop-blur-xl shadow-lg transition-all">
                <button
                  type="button"
                  onClick={() => handleToggleAccordion("other")}
                  className="w-full p-4 sm:p-5 flex items-center justify-between hover:bg-white/[0.04] transition-colors text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-white/10 text-white/90 border border-white/15 group-hover:bg-white/15 transition-colors">
                      <Info className="w-5 h-5" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-white font-primary">
                      Other Info
                    </h3>
                  </div>
                  <div>
                    {openAccordions.other ? (
                      <ChevronUp className="w-5 h-5 text-white/60 group-hover:text-white transition-colors" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-white/60 group-hover:text-white transition-colors" />
                    )}
                  </div>
                </button>

                {openAccordions.other && (
                  <div className="px-5 pb-6 pt-2 border-t border-white/10">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Chassis Number</p>
                        <p className="text-sm sm:text-base font-semibold text-white mt-1 font-mono">
                          {rcData.vehicle.chassis_no}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Engine Number</p>
                        <p className="text-sm sm:text-base font-semibold text-white mt-1 font-mono">
                          {rcData.vehicle.engine_no}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Fuel Type</p>
                        <p className="text-sm sm:text-base font-semibold text-white/95 mt-1">
                          {rcData.vehicle.fuel_type}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Vehicle Class</p>
                        <p className="text-sm sm:text-base font-semibold text-white mt-1">
                          {rcData.vehicle.vehicle_class}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Emission Norms</p>
                        <p className="text-sm sm:text-base font-semibold text-white mt-1">
                          {rcData.vehicle.emission_norm}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
                        <p className="text-xs font-semibold text-white/50">Bank Hypothecation</p>
                        <p
                          className={`text-sm sm:text-base font-semibold mt-1 ${rcData.finance.is_hypothecated
                            ? "text-amber-400"
                            : "text-emerald-400"
                            }`}
                        >
                          {rcData.finance.financier_name}
                        </p>
                      </div>
                    </div>

                    {/* Actions: Copy */}
                    <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-start">
                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors cursor-pointer border border-white/15"
                      >
                        {copied ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-400" />
                            <span>RC Summary Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>Copy RC Summary</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ================= WHAT IS RC & BREAKDOWN (SEO SECTIONS) ================= */}
        <section className="bg-white/[0.05] border border-white/15 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-md space-y-6">
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-fourth/15 via-fourth/5 to-white/[0.03] border border-fourth/30">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-fourth/20 text-fourth shrink-0 mt-0.5 border border-fourth/30 shadow-sm">
                <FileBadge className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-white font-primary flex items-center gap-2">
                  <span>What is a Registration Certificate (RC)?</span>
                </h3>
                <p className="text-xs sm:text-sm text-white/70 mt-1.5 leading-relaxed font-normal">
                  The RC, or Registration Certificate, is an official document issued by the Regional Transport Office (RTO) that proves a motor vehicle is officially registered with the Indian Government. It links the vehicle to its legal owner and validates that the vehicle is roadworthy and complies with national vehicular safety standards.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg sm:text-xl font-semibold text-white mb-4 font-primary">
              What does Registration Certificate (RC) contain?
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-fourth/40 transition-all duration-200 group">
                <div className="p-2.5 w-fit rounded-xl bg-fourth/15 text-fourth mb-3 border border-fourth/25 group-hover:bg-fourth/25 transition-colors">
                  <Car className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-semibold text-white">Vehicle Specifications</h4>
                <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                  Maker, model variant, chassis number, engine number, fuel type, seating capacity, and cubic capacity.
                </p>
              </div>

              <div className="p-5 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-fourth/40 transition-all duration-200 group">
                <div className="p-2.5 w-fit rounded-xl bg-fourth/15 text-fourth mb-3 border border-fourth/25 group-hover:bg-fourth/25 transition-colors">
                  <CreditCard className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-semibold text-white">Owner Information</h4>
                <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                  Owner name, father&apos;s name, ownership serial (1st/2nd/3rd owner), and registered residential address.
                </p>
              </div>

              <div className="p-5 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-fourth/40 transition-all duration-200 group">
                <div className="p-2.5 w-fit rounded-xl bg-fourth/15 text-fourth mb-3 border border-fourth/25 group-hover:bg-fourth/25 transition-colors">
                  <Landmark className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-semibold text-white">Hypothecation (Bank Lien)</h4>
                <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                  Details if the vehicle is financed by a bank or NBFC, preventing fraudulent re-sales without a formal NOC.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= HOW TO CHECK RC DETAILS ONLINE (COMPARISON) ================= */}
        <section className="bg-white/[0.05] border border-white/15 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-md">
          <h3 className="text-lg sm:text-xl font-semibold text-white mb-2 font-primary">
            How to Check RC Details Online?
          </h3>
          <p className="text-xs sm:text-sm text-white/60 mb-6 font-normal">
            Checking vehicle details online on Reecomm is significantly faster and hassle-free compared to traditional government portals.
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
                  <span>Click &apos;Get RC Information&apos; for instant multi-RTO verification.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-fourth shrink-0 mt-0.5" />
                  <span>No complex captchas, zero delays, and free instant report.</span>
                </li>
              </ul>
            </div>

            {/* Parivahan Portal */}
            <div className="p-5 sm:p-6 rounded-2xl bg-white/[0.03] border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-base font-semibold text-white/90">Through Parivahan Sewa</h4>
                <span className="text-[10px] font-semibold text-white/50 bg-white/10 px-2.5 py-1 rounded-full border border-white/10">
                  Official Portal
                </span>
              </div>
              <ul className="space-y-3 text-xs sm:text-sm text-white/60">
                <li className="flex items-start gap-2.5">
                  <span className="w-4 h-4 rounded-full bg-white/10 text-white/80 flex items-center justify-center text-[10px] font-semibold shrink-0 mt-0.5">
                    1
                  </span>
                  <span>Visit parivahan.gov.in and create a Citizen Login account.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-4 h-4 rounded-full bg-white/10 text-white/80 flex items-center justify-center text-[10px] font-semibold shrink-0 mt-0.5">
                    2
                  </span>
                  <span>Solve distorted visual captcha code on each lookup.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-4 h-4 rounded-full bg-white/10 text-white/80 flex items-center justify-center text-[10px] font-semibold shrink-0 mt-0.5">
                    3
                  </span>
                  <span>Verify mobile number via OTP on every vehicle verification.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* ================= COMPACT / CENTERED REECOMM FAQ DESIGN ================= */}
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
              Comprehensive answers about vehicle RC status checks, RTO codes, and hypothecation.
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

RcDetailsPage.fullWidth = true;

