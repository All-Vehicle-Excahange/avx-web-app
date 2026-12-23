"use client";
import React, { useState } from "react";
import VehicleToolLayout from "@/components/features/vehicleTools/VehicleToolLayout";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/stores/useAuthStore";
import {
  getVehicleValuation,
  getValuationMakers,
  getValuationModels,
  getValuationVariants,
  getManualVehicleValuation,
} from "@/services/vehicleLookup.service";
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
  Search,
  Car,
  ArrowLeft,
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

function formatValuationShort(label, numVal) {
  if (label) return label;
  const num = Number(numVal);
  if (!num || isNaN(num)) return "N/A";
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(2)} Lakh`;
  }
  return formatINR(num);
}

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from(
  { length: CURRENT_YEAR - 1990 + 1 },
  (_, idx) => CURRENT_YEAR - idx,
);

const OWNERSHIP_OPTIONS = [
  { value: 1, label: "1st Owner" },
  { value: 2, label: "2nd Owner" },
  { value: 3, label: "3rd Owner" },
  { value: 4, label: "4th Owner or more" },
];

const STEP_LABELS = {
  MAKER_SELECTION: "Select Car Make",
  YEAR_SELECTION: "Select Registration Year",
  MODEL_SELECTION: "Select Car Model",
  VARIANT_SELECTION: "Select Variant",
  OWNERSHIP_SELECTION: "Select Ownership",
};

export default function UsedVehicleValuationPage() {
  const { isLoggedIn, openLoginPopup } = useAuthStore();
  const [regNo, setRegNo] = useState("");
  const [kmsDriven, setKmsDriven] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  // Manual selection flow state (Outcome B: nextStep + context)
  const [manualFlow, setManualFlow] = useState(null);
  const [manualOptions, setManualOptions] = useState({
    makers: [],
    models: [],
    variants: [],
  });
  const [manualLoading, setManualLoading] = useState(false);
  const [manualError, setManualError] = useState("");
  const [manualQuery, setManualQuery] = useState("");

  const scrollToSection = (id) => {
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  };

  const fetchManualStepData = async (step, ctx) => {
    setManualLoading(true);
    setManualError("");
    setManualQuery("");

    try {
      if (step === "MAKER_SELECTION") {
        const res = await getValuationMakers();
        const makers = res?.data?.makers || res?.makers || [];
        setManualOptions((prev) => ({ ...prev, makers }));
      } else if (step === "MODEL_SELECTION") {
        const res = await getValuationModels({
          centralMakeId: ctx.centralMakeId,
          year: ctx.year,
        });
        const models = res?.data?.models || res?.models || [];
        setManualOptions((prev) => ({ ...prev, models }));
      } else if (step === "VARIANT_SELECTION") {
        const res = await getValuationVariants({
          centralModelId: ctx.centralModelId,
          year: ctx.year,
        });
        const variants = res?.data?.variants || res?.variants || [];
        setManualOptions((prev) => ({ ...prev, variants }));
      }
    } catch (err) {
      console.error("Manual valuation step error:", err);
      setManualError(
        err?.message || "Failed to load vehicle options. Please try again.",
      );
    } finally {
      setManualLoading(false);
    }
  };

  const handleValuation = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      openLoginPopup({
        entry_context: "vehicle_valuation",
        trigger_action: "view_report",
      });
      return;
    }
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
    setManualError("");
    setManualFlow(null);
    setResult(null);
    setLoading(true);

    try {
      const resJson = await getVehicleValuation({
        regNo: cleanReg,
        kmsDriven: cleanKms,
      });

      if (!resJson || resJson.success === false) {
        throw new Error(
          resJson?.message || "Could not calculate valuation for this vehicle.",
        );
      }

      const dataPayload = resJson?.data || resJson;
      const priceComp = dataPayload?.priceComponent;
      const nextStep = dataPayload?.nextStep;
      const context = dataPayload?.context;

      // Outcome B: Manual selection required
      if (nextStep && context) {
        const hasContextMake = Boolean(context.centralMakeId);
        const hasContextYear = Boolean(Number(context.year) >= 1990);
        const hasContextModel = Boolean(context.centralModelId);
        const hasContextOwnerCount = Boolean(Number(context.ownerCount) >= 1);

        const mergedContext = {
          ...context,
          year: hasContextYear ? Number(context.year) : undefined,
          ownerCount: hasContextOwnerCount ? Number(context.ownerCount) : undefined,
          kmsDriven: context.kmsDriven ?? cleanKms,
        };

        const startStep =
          nextStep === "MAKER_SELECTION"
            ? "MAKER_SELECTION"
            : !hasContextYear
              ? "YEAR_SELECTION"
              : nextStep;

        setManualFlow({
          step: startStep,
          initialStep: startStep,
          regNo: cleanReg,
          context: mergedContext,
          hasContextMake,
          hasContextYear,
          hasContextModel,
          hasContextOwnerCount,
          selectedMake: null,
          selectedModel: null,
          selectedVariant: null,
        });
        scrollToSection("manual-valuation-section");
        if (startStep !== "YEAR_SELECTION") {
          await fetchManualStepData(startStep, mergedContext);
        }
        return;
      }

      // Outcome A: Direct valuation returned
      if (!priceComp) {
        throw new Error(
          resJson?.message || "Could not calculate valuation for this vehicle.",
        );
      }

      setResult({
        regNo: cleanReg,
        kmsDriven: cleanKms,
        priceComponent: priceComp,
      });
      scrollToSection("valuation-report-section");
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

  const submitManualValuation = async (ctx, variant, flowOverride = {}) => {
    setManualLoading(true);
    setManualError("");

    try {
      const flow = { ...manualFlow, ...flowOverride };
      const resJson = await getManualVehicleValuation({
        centralVariantId: variant.centralVariantId,
        year: variant.year || ctx.year,
        ownerCount: ctx.ownerCount || 1,
        kmsDriven: ctx.kmsDriven,
        centralMakeId: ctx.centralMakeId,
        centralModelId: ctx.centralModelId,
        make: flow.selectedMake?.name || ctx.make || ctx.makeName,
        modelName: flow.selectedModel?.name || ctx.modelName || ctx.model,
        variantName: variant.name || variant.displayName,
        fuelType: variant.fuelType || ctx.fuelType,
        regNo: flow.regNo,
      });

      const priceComp =
        resJson?.data?.priceComponent || resJson?.priceComponent;

      if (!resJson || resJson.success === false || !priceComp) {
        throw new Error(
          resJson?.message || "Could not calculate valuation for this variant.",
        );
      }

      setResult({
        regNo: flow.regNo,
        kmsDriven: ctx.kmsDriven,
        priceComponent: priceComp,
        vehicleName:
          variant.displayName ||
          [
            flow.selectedMake?.name || ctx.make || ctx.makeName,
            flow.selectedModel?.name || ctx.modelName || ctx.model,
            variant.name,
          ]
            .filter(Boolean)
            .join(" "),
      });
      setManualFlow(null);
      scrollToSection("valuation-report-section");
    } catch (err) {
      console.error("Manual valuation submit error:", err);
      setManualError(
        err?.message || "Unable to fetch valuation for the selected variant.",
      );
    } finally {
      setManualLoading(false);
    }
  };

  const handleSelectMaker = async (maker) => {
    if (!manualFlow) return;
    const nextCtx = {
      ...manualFlow.context,
      centralMakeId: maker.centralMakeId,
      make: maker.name,
    };

    if (!manualFlow.hasContextYear && !nextCtx.year) {
      setManualQuery("");
      setManualError("");
      setManualFlow((prev) => ({
        ...prev,
        step: "YEAR_SELECTION",
        context: nextCtx,
        selectedMake: maker,
        selectedModel: null,
        selectedVariant: null,
      }));
      return;
    }

    setManualFlow((prev) => ({
      ...prev,
      step: "MODEL_SELECTION",
      context: nextCtx,
      selectedMake: maker,
      selectedModel: null,
      selectedVariant: null,
    }));
    await fetchManualStepData("MODEL_SELECTION", nextCtx);
  };

  const handleSelectYear = async (selectedYear) => {
    if (!manualFlow) return;
    const nextCtx = {
      ...manualFlow.context,
      year: Number(selectedYear),
    };
    const targetStep =
      manualFlow.hasContextModel && nextCtx.centralModelId
        ? "VARIANT_SELECTION"
        : "MODEL_SELECTION";

    setManualFlow((prev) => ({
      ...prev,
      step: targetStep,
      context: nextCtx,
      selectedModel: targetStep === "MODEL_SELECTION" ? null : prev.selectedModel,
      selectedVariant: null,
    }));
    await fetchManualStepData(targetStep, nextCtx);
  };

  const handleSelectModel = async (model) => {
    if (!manualFlow) return;
    const nextCtx = {
      ...manualFlow.context,
      centralModelId: model.centralModelId,
      modelName: model.name,
    };
    setManualFlow((prev) => ({
      ...prev,
      step: "VARIANT_SELECTION",
      context: nextCtx,
      selectedModel: model,
      selectedVariant: null,
    }));
    await fetchManualStepData("VARIANT_SELECTION", nextCtx);
  };

  const handleSelectVariant = async (variant) => {
    if (!manualFlow) return;
    const nextCtx = {
      ...manualFlow.context,
      centralVariantId: variant.centralVariantId,
      variantName: variant.name || variant.displayName,
      fuelType: variant.fuelType || manualFlow.context.fuelType,
      year: variant.year || manualFlow.context.year,
    };

    if (manualFlow.hasContextOwnerCount && Number(nextCtx.ownerCount) >= 1) {
      await submitManualValuation(nextCtx, variant);
      return;
    }

    setManualQuery("");
    setManualError("");
    setManualFlow((prev) => ({
      ...prev,
      step: "OWNERSHIP_SELECTION",
      context: nextCtx,
      selectedVariant: variant,
    }));
  };

  const handleSelectOwnership = async (ownerCountValue) => {
    if (!manualFlow || !manualFlow.selectedVariant) return;
    const nextCtx = {
      ...manualFlow.context,
      ownerCount: Number(ownerCountValue),
    };
    setManualFlow((prev) => ({
      ...prev,
      context: nextCtx,
    }));
    await submitManualValuation(nextCtx, manualFlow.selectedVariant);
  };

  const handleManualBack = () => {
    if (!manualFlow) return;
    setManualError("");
    setManualQuery("");
    if (manualFlow.step === "OWNERSHIP_SELECTION") {
      setManualFlow((prev) => ({ ...prev, step: "VARIANT_SELECTION" }));
    } else if (manualFlow.step === "VARIANT_SELECTION") {
      const prevStep = !manualFlow.hasContextModel
        ? "MODEL_SELECTION"
        : !manualFlow.hasContextYear
          ? "YEAR_SELECTION"
          : "MAKER_SELECTION";
      setManualFlow((prev) => ({ ...prev, step: prevStep }));
      if (prevStep === "MODEL_SELECTION" && !manualOptions.models.length && manualFlow.context.centralMakeId) {
        fetchManualStepData("MODEL_SELECTION", manualFlow.context);
      }
    } else if (manualFlow.step === "MODEL_SELECTION") {
      const prevStep = !manualFlow.hasContextYear ? "YEAR_SELECTION" : "MAKER_SELECTION";
      setManualFlow((prev) => ({ ...prev, step: prevStep }));
      if (prevStep === "MAKER_SELECTION" && !manualOptions.makers.length) {
        fetchManualStepData("MAKER_SELECTION", manualFlow.context);
      }
    } else if (manualFlow.step === "YEAR_SELECTION") {
      setManualFlow((prev) => ({ ...prev, step: "MAKER_SELECTION" }));
      if (!manualOptions.makers.length) {
        fetchManualStepData("MAKER_SELECTION", manualFlow.context);
      }
    }
  };

  const pc = result?.priceComponent;

  return (
    <VehicleToolLayout
      activeToolId="valuation"
      title="Used Vehicle Valuation"
      metaTitle="Car Valuation Online Free — Resale Value | Reecomm"
      metaDescription="Check car and bike valuation online for free on Reecomm. Estimate used car resale value and fair market price by make, model, year, and kilometres."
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
            <Link prefetch={false} href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <Link prefetch={false} href="/vehicle-tools" className="hover:text-white transition-colors">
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
                Car Valuation Online — <br className="hidden sm:inline" />
                Free Resale Value Calculator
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
                            setManualFlow(null);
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

        {/* ================= MANUAL SELECTION FLOW SECTION (OUTCOME B) ================= */}
        {manualFlow && !result && (
          <section
            id="manual-valuation-section"
            className="scroll-mt-24 p-5 sm:p-8 rounded-2xl border border-white/15 bg-white/[0.05] backdrop-blur-xl shadow-xl space-y-6 animate-fade-up"
          >
            {/* Header & Step Progress */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                  <Car className="w-3.5 h-3.5" />
                  <span>Manual Selection Required • {manualFlow.regNo}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white font-primary pt-1">
                  {STEP_LABELS[manualFlow.step] || "Select Vehicle Details"}
                </h2>
                <p className="text-xs text-white/60">
                  {manualFlow.context?.year ? `Year: ${manualFlow.context.year} • ` : ""}
                  {manualFlow.context?.ownerCount ? `Owner: ${manualFlow.context.ownerCount} • ` : ""}
                  Odometer: {Number(manualFlow.context?.kmsDriven || 0).toLocaleString("en-IN")} km
                </p>
              </div>

              <div className="flex items-center gap-2">
                {manualFlow.step !== manualFlow.initialStep && (
                  <button
                    type="button"
                    onClick={handleManualBack}
                    disabled={manualLoading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white/85 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setManualFlow(null);
                    setManualError("");
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white/85 hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Step Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              {[
                { key: "MAKER_SELECTION", label: "1. Make" },
                { key: "YEAR_SELECTION", label: "2. Year" },
                { key: "MODEL_SELECTION", label: "3. Model" },
                { key: "VARIANT_SELECTION", label: "4. Variant" },
                { key: "OWNERSHIP_SELECTION", label: "5. Ownership" },
              ].map((item, idx, arr) => {
                const active = manualFlow.step === item.key;
                const order = {
                  MAKER_SELECTION: 0,
                  YEAR_SELECTION: 1,
                  MODEL_SELECTION: 2,
                  VARIANT_SELECTION: 3,
                  OWNERSHIP_SELECTION: 4,
                };
                const completed = order[manualFlow.step] > idx;
                return (
                  <React.Fragment key={item.key}>
                    <span
                      className={`px-3 py-1 rounded-full border ${active
                        ? "bg-fourth/20 border-fourth text-white"
                        : completed
                          ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                          : "bg-white/5 border-white/10 text-white/45"
                        }`}
                    >
                      {item.label}
                    </span>
                    {idx < arr.length - 1 && (
                      <ChevronRight className="w-3.5 h-3.5 text-white/30" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Search Filter */}
            {manualFlow.step !== "OWNERSHIP_SELECTION" && (
              <div className="relative flex items-center bg-white/10 border border-white/20 focus-within:border-fourth rounded-xl px-3.5 py-2.5">
                <Search className="w-4 h-4 text-white/50 shrink-0" />
                <input
                  type="text"
                  value={manualQuery}
                  onChange={(e) => setManualQuery(e.target.value)}
                  placeholder={`Search ${
                    manualFlow.step === "MAKER_SELECTION"
                      ? "make"
                      : manualFlow.step === "YEAR_SELECTION"
                        ? "year (e.g. 2015)"
                        : manualFlow.step === "MODEL_SELECTION"
                          ? "model"
                          : "variant"
                  }...`}
                  className="w-full pl-2.5 text-sm text-white placeholder-white/40 bg-transparent focus:outline-none"
                />
              </div>
            )}

            {manualError && (
              <p className="text-xs font-semibold text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{manualError}</span>
              </p>
            )}

            {/* Options Grid / List */}
            {manualLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-white/70">
                <Loader2 className="w-7 h-7 animate-spin text-fourth" />
                <span className="text-sm font-medium">Loading options...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto custom-scrollbar pr-2">
                {manualFlow.step === "MAKER_SELECTION" &&
                  manualOptions.makers
                    .filter((m) =>
                      (m.name || "").toLowerCase().includes(manualQuery.trim().toLowerCase()),
                    )
                    .map((maker) => (
                      <button
                        key={maker.centralMakeId}
                        type="button"
                        onClick={() => handleSelectMaker(maker)}
                        className="flex items-center gap-3 p-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-fourth/50 text-left transition-all cursor-pointer group"
                      >
                        {maker.imgUrl ? (
                          <img
                            src={maker.imgUrl}
                            alt={maker.name}
                            className="w-9 h-9 object-contain rounded-lg bg-white/90 p-1 shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                            <Car className="w-4 h-4 text-white/60" />
                          </div>
                        )}
                        <span className="text-sm font-semibold text-white group-hover:text-fourth transition-colors flex-1 truncate">
                          {maker.name}
                        </span>
                        <ChevronRight className="w-4 h-4 text-white/30 group-hover:text-white shrink-0" />
                      </button>
                    ))}

                {manualFlow.step === "YEAR_SELECTION" &&
                  YEAR_OPTIONS.filter((yr) =>
                    String(yr).includes(manualQuery.trim()),
                  ).map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => handleSelectYear(yr)}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-fourth/50 text-left transition-all cursor-pointer group"
                    >
                      <span className="text-sm font-semibold text-white group-hover:text-fourth transition-colors font-mono">
                        {yr}
                      </span>
                      <ChevronRight className="w-4 h-4 text-white/30 group-hover:text-white shrink-0" />
                    </button>
                  ))}

                {manualFlow.step === "MODEL_SELECTION" &&
                  manualOptions.models
                    .filter((m) =>
                      (m.name || "").toLowerCase().includes(manualQuery.trim().toLowerCase()),
                    )
                    .map((model) => (
                      <button
                        key={model.centralModelId}
                        type="button"
                        onClick={() => handleSelectModel(model)}
                        className="flex items-center gap-3 p-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-fourth/50 text-left transition-all cursor-pointer group"
                      >
                        {model.carImage ? (
                          <img
                            src={model.carImage}
                            alt={model.name}
                            className="w-12 h-9 object-cover rounded-lg bg-white/10 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                            <Car className="w-4 h-4 text-white/60" />
                          </div>
                        )}
                        <span className="text-sm font-semibold text-white group-hover:text-fourth transition-colors flex-1 truncate">
                          {model.name}
                        </span>
                        <ChevronRight className="w-4 h-4 text-white/30 group-hover:text-white shrink-0" />
                      </button>
                    ))}

                {manualFlow.step === "VARIANT_SELECTION" &&
                  manualOptions.variants
                    .filter((v) =>
                      `${v.displayName || ""} ${v.name || ""} ${v.fuelType || ""}`
                        .toLowerCase()
                        .includes(manualQuery.trim().toLowerCase()),
                    )
                    .map((variant) => (
                      <button
                        key={variant.centralVariantId}
                        type="button"
                        onClick={() => handleSelectVariant(variant)}
                        className="flex flex-col justify-between gap-1.5 p-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-fourth/50 text-left transition-all cursor-pointer group"
                      >
                        <div className="flex items-start justify-between gap-2 w-full">
                          <span className="text-sm font-semibold text-white group-hover:text-fourth transition-colors">
                            {variant.displayName || variant.name}
                          </span>
                          <ChevronRight className="w-4 h-4 text-white/30 group-hover:text-white shrink-0 mt-0.5" />
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-white/60">
                          {variant.fuelType && (
                            <span className="px-2 py-0.5 rounded bg-white/10">
                              {variant.fuelType}
                            </span>
                          )}
                          {variant.transmissionType && (
                            <span className="px-2 py-0.5 rounded bg-white/10">
                              {variant.transmissionType}
                            </span>
                          )}
                          {variant.engineDisplacement && (
                            <span className="px-2 py-0.5 rounded bg-white/10">
                              {variant.engineDisplacement} cc
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                {manualFlow.step === "OWNERSHIP_SELECTION" &&
                  OWNERSHIP_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelectOwnership(opt.value)}
                      className="flex items-center justify-between p-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-fourth/50 text-left transition-all cursor-pointer group"
                    >
                      <span className="text-sm font-semibold text-white group-hover:text-fourth transition-colors">
                        {opt.label}
                      </span>
                      <ChevronRight className="w-4 h-4 text-white/30 group-hover:text-white shrink-0" />
                    </button>
                  ))}
              </div>
            )}
          </section>
        )}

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
                <span>Vehicle Valuation Report</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  setManualFlow(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white/85 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>New Search</span>
              </button>
            </div>

            {/* Hero Price Row: Market Price Range + Original On-Road Price */}
            <div className="flex flex-col lg:flex-row lg:items-stretch justify-between gap-5 pb-6 border-b border-white/10">
              <div className="space-y-3.5 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center px-3 py-1 rounded-lg bg-[#fefefe] text-slate-950 font-mono font-bold text-xs sm:text-sm tracking-wider">
                    {result.regNo}
                  </span>
                  {result.vehicleName && (
                    <span className="text-xs sm:text-sm font-semibold text-white/90">
                      {result.vehicleName}
                    </span>
                  )}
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
                    {pc.cardHeading || "Recommended Market Price Range"}
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-primary tracking-tight mt-1">
                    {formatValuationShort(pc.minVal, pc.minP)}{" "}
                    <span className="text-white/40 font-normal">–</span>{" "}
                    {formatValuationShort(pc.maxVal, pc.maxP)}
                  </h2>
                </div>
              </div>

              {(pc.orp || pc.onRoadPrice) && (
                <div className="flex flex-col justify-center px-5 py-4 rounded-xl bg-white/[0.06] border border-white/15 lg:min-w-[240px] lg:text-right">
                  <span className="text-[11px] uppercase font-semibold tracking-wider text-white/55 block">
                    Original On-Road Price
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-white mt-1 block font-primary">
                    {pc.orp || formatValuationShort(null, pc.onRoadPrice)}
                  </span>
                  {pc.onRoadPrice && (
                    <span className="text-xs text-white/55 font-mono mt-0.5 block">
                      Exact: {formatINR(pc.onRoadPrice)}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Visual Range Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-white/60">
                <span>Min: {formatValuationShort(pc.minVal, pc.minP)}</span>
                <span className="text-fourth">
                  Sweet Spot: {formatValuationShort(pc.avgVal, pc.avgP)}
                </span>
                <span>Max: {formatValuationShort(pc.maxVal, pc.maxP)}</span>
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
                <p className="text-xl font-bold text-white">
                  {formatValuationShort(pc.minVal, pc.minP)}
                </p>
                <p className="text-xs text-white/45 font-mono">{formatINR(pc.minP)}</p>
              </div>

              <div className="py-3 md:py-0 md:px-6 space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-fourth font-bold block">
                  Recommended Market Price
                </span>
                <p className="text-2xl font-extrabold text-fourth">
                  {formatValuationShort(pc.avgVal, pc.avgP)}
                </p>
                <p className="text-xs text-white/55 font-mono">{formatINR(pc.avgP)}</p>
              </div>

              <div className="py-3 md:py-0 md:pl-6 space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-emerald-400/90 font-semibold block">
                  Maximum Market Value
                </span>
                <p className="text-xl font-bold text-white">
                  {formatValuationShort(pc.maxVal, pc.maxP)}
                </p>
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

        {/* ================= STATIC EDUCATIONAL & FAQ SECTIONS (HIDDEN WHEN RESULT OR MANUAL FLOW IS ACTIVE) ================= */}
        {!result && !manualFlow && (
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
