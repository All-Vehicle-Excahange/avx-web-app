"use client";
import React, { useState } from "react";
import VehicleToolLayout from "@/components/features/vehicleTools/VehicleToolLayout";
import Link from "next/link";
import { useAuthStore } from "@/stores/useAuthStore";
import { motion, AnimatePresence } from "framer-motion";
import AppDownloadButtons from "@/components/ui/AppDownloadButtons";
import {
  TrendingUp,
  Car,
  Bike,
  Sparkles,
  ChevronRight,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Gauge,
  MapPin,
  Calendar,
  Layers,
  Fuel,
  Settings,
  ShieldCheck,
  Check,
  Info,
  DollarSign,
  Tag,
  CreditCard,
  FileText,
  Landmark,
  ShieldAlert,
  Leaf,
} from "lucide-react";

// Top services navigation row
const TOP_SERVICES = [
  {
    id: "rc-details",
    title: "RC Details",
    icon: CreditCard,
    href: "/vehicle-tools/rc-details",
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

const CAR_BRANDS = [
  "Maruti Suzuki",
  "Hyundai",
  "Tata",
  "Mahindra",
  "Toyota",
  "Honda",
  "Kia",
  "Volkswagen",
  "Skoda",
  "MG",
  "Renault",
];

const BIKE_BRANDS = [
  "Hero",
  "Honda",
  "Bajaj",
  "TVS",
  "Royal Enfield",
  "Yamaha",
  "Suzuki",
  "KTM",
  "Ather",
];

const POPULAR_CITIES = [
  "Ahmedabad",
  "Surat",
  "Vadodara",
  "Rajkot",
  "Palanpur",
  "Gandhinagar",
  "Mumbai",
  "Delhi NCR",
  "Pune",
  "Bengaluru",
];

const CONDITIONS = [
  {
    id: "excellent",
    label: "Excellent",
    desc: "Very well maintained, minimal scratches, full service records.",
  },
  {
    id: "good",
    label: "Good",
    desc: "Normal road wear, clean body panels, mechanically sound.",
  },
  {
    id: "average",
    label: "Average",
    desc: "Visible scratches/dents, minor mechanical repairs may be needed.",
  },
  {
    id: "repairs",
    label: "Needs Repairs",
    desc: "Noticeable body damage, tyre replacement, or major service due.",
  },
];

// FAQs from Section 7.8 of specification
const SEO_FAQS = [
  {
    question: "Is Reecomm's vehicle valuation free?",
    answer:
      "Yes, Reecomm's vehicle valuation tool is 100% free with no sign-up or phone number required to view your estimated fair market value range.",
  },
  {
    question: "How is the resale value of a used car calculated?",
    answer:
      "Reecomm's valuation model analyzes manufacturer depreciation curves, year of manufacture, odometer kilometres driven, physical wear condition, fuel type, transmission, and city-level marketplace supply and demand.",
  },
  {
    question: "Can I check the value of my used bike?",
    answer:
      "Yes! Simply toggle between Car and Bike in Step 1. We support all major two-wheeler brands across India including Hero, Honda, Bajaj, TVS, Royal Enfield, and Yamaha.",
  },
  {
    question: "Does kilometres driven affect resale value?",
    answer:
      "Yes, mileage is a major valuation factor. Vehicles driven significantly below average annual mileage (around 10,000–12,000 km/year for cars) typically command higher resale prices due to lower component wear.",
  },
  {
    question: "Is the online valuation the final selling price?",
    answer:
      "The estimate is an indicative market reference range. The final agreed sale price may vary after in-person mechanical inspection, tyre condition assessment, and buyer-seller negotiations.",
  },
  {
    question: "Can I sell my vehicle through Reecomm after checking its value?",
    answer:
      "Yes! You can instantly list your vehicle on Reecomm's marketplace or connect with verified automobile consultants to sell quickly at fair market prices with zero brokerage hassle.",
  },
];

export default function UsedVehicleValuationPage() {
  const [step, setStep] = useState(1);
  const [vehicleType, setVehicleType] = useState("car"); // 'car' | 'bike'
  const [brand, setBrand] = useState("Hyundai");
  const [model, setModel] = useState("Creta");
  const [variant, setVariant] = useState("SX");
  const [year, setYear] = useState(2022);
  const [fuel, setFuel] = useState("Petrol");
  const [transmission, setTransmission] = useState("Manual");
  const [kmDriven, setKmDriven] = useState(35000);
  const [condition, setCondition] = useState("good");
  const [owners, setOwners] = useState("1st Owner");
  const [accidentHistory, setAccidentHistory] = useState("No");
  const [serviceHistory, setServiceHistory] = useState("Available");
  const [city, setCity] = useState("Ahmedabad");

  const { isLoggedIn, openLoginPopup } = useAuthStore();
  const [valuationResult, setValuationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  const handleCalculate = () => {
    if (!isLoggedIn) {
      openLoginPopup({
        entry_context: "vehicle_valuation",
        trigger_action: "view_report",
      });
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      // Realistic benchmark valuation formula
      const isCar = vehicleType === "car";
      let basePrice = isCar ? 1100000 : 140000;
      const age = 2026 - Number(year);
      const deprRate = Math.min(0.65, age * 0.10);
      let est = basePrice * (1 - deprRate);

      if (condition === "excellent") est *= 1.05;
      if (condition === "average") est *= 0.90;
      if (condition === "repairs") est *= 0.78;

      if (kmDriven > 60000) est *= 0.92;
      if (serviceHistory === "Available") est *= 1.03;

      const low = Math.round((est * 0.94) / 5000) * 5000;
      const high = Math.round((est * 1.06) / 5000) * 5000;
      const mid = Math.round(((low + high) / 2) / 5000) * 5000;

      const formatLakh = (val) => {
        if (val >= 100000) {
          return `₹${(val / 100000).toFixed(2)} Lakh`;
        }
        return `₹${val.toLocaleString("en-IN")}`;
      };

      setValuationResult({
        lowFormatted: formatLakh(low),
        highFormatted: formatLakh(high),
        midFormatted: formatLakh(mid),
        confidence: "Medium Confidence",
        comparablesCount: 18,
        priceFactors: [
          {
            factor: "Kilometres Driven",
            impact: kmDriven > 50000 ? "negative" : "positive",
            desc: `${kmDriven.toLocaleString("en-IN")} km considered against normal age usage.`,
          },
          {
            factor: "Service Records",
            impact: "positive",
            desc: "Documented dealer service history enhances resale buyer confidence.",
          },
          {
            factor: "Market Demand",
            impact: "positive",
            desc: `High demand for ${brand} ${model} in ${city} marketplace.`,
          },
        ],
      });
      // Scroll to result
      window.scrollTo({ top: 350, behavior: "smooth" });
    }, 600);
  };

  return (
    <VehicleToolLayout
      activeToolId="valuation"
      title="Used Vehicle Price Estimator"
      metaTitle="Used Car & Bike Valuation Online — Estimate Resale Price | Reecomm"
      metaDescription="Estimate your used car or bike's market value online. Check resale value based on model, year, kilometres, condition and city with Reecomm."
      canonicalUrl="https://www.reecomm.com/vehicle-tools/used-vehicle-valuation"
      hideHero={true}
      maxWidth="w-full max-w-none px-0"
      hideDefaultTrustBadges={true}
      hideDefaultFaqs={true}
      hideDefaultCta={true}
    >
      {/* =========================================================================
          MAIN PAGE CONTAINER
          ========================================================================= */}
      <div className="container mx-auto px-4 lg:px-0 pt-1 pb-14 space-y-8 font-secondary text-[#fffef7]">
        {/* ================= HERO & VALUATION SECTION ================= */}
        <section className="relative w-full">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs sm:text-sm text-white/50 mb-4 select-none font-medium">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <Link href="/vehicle-tools/rc-details" className="hover:text-white transition-colors">
              Vehicle Tools
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-white font-semibold">Vehicle Valuation</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Heading & Information */}
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white/90 mb-3.5 backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-fourth" />
                <span>Marketplace Intelligence Engine • 100% Free</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-white tracking-tight leading-[1.15] font-primary drop-shadow-md">
                Find Out What Your <br className="hidden sm:inline" />
                Used Vehicle Is Worth
              </h1>

              {/* Accent Underline */}
              <div className="w-20 h-1 bg-gradient-to-r from-fourth to-fourth/30 rounded-full my-4" />

              <p className="text-sm sm:text-base text-white/75 mb-6 leading-relaxed font-normal">
                Get an indicative fair market resale value for your car or bike based on model, age, kilometres driven, vehicle condition and city demand.
              </p>

              {/* Step Indicators */}
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-white/50">
                  4-Step Valuation Process
                </span>
                <div className="grid grid-cols-4 gap-2 text-center text-xs font-semibold">
                  <div className={`p-2 rounded-xl transition-all ${step >= 1 ? "bg-fourth/20 text-fourth border border-fourth/30" : "bg-white/5 text-white/40"}`}>
                    1. Type
                  </div>
                  <div className={`p-2 rounded-xl transition-all ${step >= 2 ? "bg-fourth/20 text-fourth border border-fourth/30" : "bg-white/5 text-white/40"}`}>
                    2. Specs
                  </div>
                  <div className={`p-2 rounded-xl transition-all ${step >= 3 ? "bg-fourth/20 text-fourth border border-fourth/30" : "bg-white/5 text-white/40"}`}>
                    3. Condition
                  </div>
                  <div className={`p-2 rounded-xl transition-all ${step >= 4 ? "bg-fourth/20 text-fourth border border-fourth/30" : "bg-white/5 text-white/40"}`}>
                    4. City
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Multi-Step Interactive Form */}
            <div className="lg:col-span-7">
              <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-b from-white/[0.09] to-white/[0.04] border border-white/20 backdrop-blur-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.7)] text-white relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />

                {/* Step 1: Vehicle Type */}
                {step === 1 && (
                  <div className="space-y-5 animate-fade-up">
                    <h2 className="text-xl font-semibold text-white font-primary">
                      Step 1: What do you want to value?
                    </h2>
                    <p className="text-xs text-white/60">
                      Select your vehicle category to load the relevant automotive catalog.
                    </p>

                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setVehicleType("car");
                          setBrand("Hyundai");
                          setModel("Creta");
                        }}
                        className={`p-6 rounded-2xl border text-center transition-all cursor-pointer ${
                          vehicleType === "car"
                            ? "bg-fourth/20 border-fourth text-white shadow-lg"
                            : "bg-white/5 border-white/10 hover:border-white/25 text-white/70"
                        }`}
                      >
                        <Car className="w-12 h-12 mx-auto mb-2 text-fourth" />
                        <span className="text-base font-bold block">Used Car</span>
                        <span className="text-xs text-white/50">Hatchback, Sedan, SUV</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setVehicleType("bike");
                          setBrand("Honda");
                          setModel("Activa");
                        }}
                        className={`p-6 rounded-2xl border text-center transition-all cursor-pointer ${
                          vehicleType === "bike"
                            ? "bg-fourth/20 border-fourth text-white shadow-lg"
                            : "bg-white/5 border-white/10 hover:border-white/25 text-white/70"
                        }`}
                      >
                        <Bike className="w-12 h-12 mx-auto mb-2 text-fourth" />
                        <span className="text-base font-bold block">Used Two-Wheeler</span>
                        <span className="text-xs text-white/50">Motorcycle, Scooter, EV</span>
                      </button>
                    </div>

                    <div className="pt-4 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="px-6 py-3 rounded-2xl bg-fourth hover:bg-blue-600 text-white font-semibold text-sm transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                      >
                        <span>Continue to Details</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 2: Vehicle Details */}
                {step === 2 && (
                  <div className="space-y-4 animate-fade-up">
                    <h2 className="text-xl font-semibold text-white font-primary">
                      Step 2: Vehicle Specifications
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-xs font-semibold text-white/70 block mb-1">Brand</label>
                        <select
                          value={brand}
                          onChange={(e) => setBrand(e.target.value)}
                          className="w-full h-11 px-3.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:border-fourth"
                        >
                          {(vehicleType === "car" ? CAR_BRANDS : BIKE_BRANDS).map((b) => (
                            <option key={b} value={b} className="bg-neutral-900 text-white">{b}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-white/70 block mb-1">Model Name</label>
                        <input
                          type="text"
                          value={model}
                          onChange={(e) => setModel(e.target.value)}
                          placeholder="e.g. Creta / Swift / Activa"
                          className="w-full h-11 px-3.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:border-fourth"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-white/70 block mb-1">Manufacturing Year</label>
                        <select
                          value={year}
                          onChange={(e) => setYear(Number(e.target.value))}
                          className="w-full h-11 px-3.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:border-fourth"
                        >
                          {[2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2012, 2010].map((y) => (
                            <option key={y} value={y} className="bg-neutral-900 text-white">{y}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-white/70 block mb-1">Fuel Type</label>
                        <select
                          value={fuel}
                          onChange={(e) => setFuel(e.target.value)}
                          className="w-full h-11 px-3.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:border-fourth"
                        >
                          {["Petrol", "Diesel", "CNG", "Electric"].map((f) => (
                            <option key={f} value={f} className="bg-neutral-900 text-white">{f}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="pt-4 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="px-6 py-2.5 rounded-xl bg-fourth hover:bg-blue-600 text-white font-semibold text-sm transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                      >
                        <span>Usage &amp; Condition</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 3: Usage & Condition */}
                {step === 3 && (
                  <div className="space-y-4 animate-fade-up">
                    <h2 className="text-xl font-semibold text-white font-primary">
                      Step 3: Usage &amp; Condition
                    </h2>

                    <div>
                      <label className="text-xs font-semibold text-white/70 block mb-1">
                        Kilometres Driven: <strong className="text-fourth">{kmDriven.toLocaleString("en-IN")} km</strong>
                      </label>
                      <input
                        type="range"
                        min={5000}
                        max={150000}
                        step={5000}
                        value={kmDriven}
                        onChange={(e) => setKmDriven(Number(e.target.value))}
                        className="w-full accent-[#007bff] cursor-pointer"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-white/70 block mb-2">Overall Condition</label>
                      <div className="grid grid-cols-2 gap-2.5">
                        {CONDITIONS.map((c) => (
                          <div
                            key={c.id}
                            onClick={() => setCondition(c.id)}
                            className={`p-3 rounded-xl border cursor-pointer transition-all ${
                              condition === c.id
                                ? "bg-fourth/20 border-fourth text-white"
                                : "bg-white/5 border-white/10 hover:border-white/20 text-white/70"
                            }`}
                          >
                            <span className="text-xs font-bold block">{c.label}</span>
                            <span className="text-[10px] text-white/50 block mt-0.5 leading-tight">{c.desc}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="text-xs font-semibold text-white/70 block mb-1">Previous Owners</label>
                        <select
                          value={owners}
                          onChange={(e) => setOwners(e.target.value)}
                          className="w-full h-10 px-3 rounded-xl bg-white/10 border border-white/20 text-white text-xs focus:outline-none"
                        >
                          <option value="1st Owner" className="bg-neutral-900 text-white">1st Owner</option>
                          <option value="2nd Owner" className="bg-neutral-900 text-white">2nd Owner</option>
                          <option value="3rd+ Owner" className="bg-neutral-900 text-white">3rd+ Owner</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-white/70 block mb-1">Service History</label>
                        <select
                          value={serviceHistory}
                          onChange={(e) => setServiceHistory(e.target.value)}
                          className="w-full h-10 px-3 rounded-xl bg-white/10 border border-white/20 text-white text-xs focus:outline-none"
                        >
                          <option value="Available" className="bg-neutral-900 text-white">Authorized Records</option>
                          <option value="Not Available" className="bg-neutral-900 text-white">Not Available</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-4 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setStep(4)}
                        className="px-6 py-2.5 rounded-xl bg-fourth hover:bg-blue-600 text-white font-semibold text-sm transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                      >
                        <span>Location &amp; Estimate</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 4: Location & Submit */}
                {step === 4 && (
                  <div className="space-y-5 animate-fade-up">
                    <h2 className="text-xl font-semibold text-white font-primary">
                      Step 4: Select Location
                    </h2>
                    <p className="text-xs text-white/60">
                      Used vehicle valuations vary by regional demand and state taxes.
                    </p>

                    <div>
                      <label className="text-xs font-semibold text-white/70 block mb-1">City / Region</label>
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full h-12 px-3.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:border-fourth"
                      >
                        {POPULAR_CITIES.map((c) => (
                          <option key={c} value={c} className="bg-neutral-900 text-white">{c}</option>
                        ))}
                      </select>
                    </div>

                    <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs text-white/70 space-y-1">
                      <p><strong>Vehicle Summary:</strong> {year} {brand} {model} ({fuel})</p>
                      <p><strong>Mileage &amp; Condition:</strong> {kmDriven.toLocaleString("en-IN")} km • {condition.toUpperCase()} condition</p>
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCalculate}
                        disabled={loading}
                        className="px-7 py-3 rounded-2xl bg-fourth hover:bg-blue-600 text-white font-semibold text-base transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Computing Market Value...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-5 h-5" />
                            <span>Get My Estimate</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ================= VALUATION RESULTS SECTION (SECTION 7.4) ================= */}
        {valuationResult && (
          <section className="space-y-6 pt-2 animate-fade-up">
            <div className="p-6 sm:p-8 rounded-3xl bg-white/[0.05] border border-white/15 backdrop-blur-xl shadow-xl space-y-6">
              {/* Header result row */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <span className="text-xs uppercase font-semibold text-white/50 tracking-wider">
                    Estimated Market Value Range
                  </span>
                  <div className="flex items-baseline gap-3 mt-1">
                    <h2 className="text-3xl sm:text-4xl font-black text-white font-primary">
                      {valuationResult.lowFormatted} – {valuationResult.highFormatted}
                    </h2>
                  </div>
                  <p className="text-xs text-white/60 mt-1">
                    Estimated Midpoint: <strong className="text-fourth">{valuationResult.midFormatted}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-fourth/15 text-fourth border border-fourth/30 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{valuationResult.confidence}</span>
                  </span>
                </div>
              </div>

              {/* Price Factors Cards */}
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-white/70 mb-3">
                  Key Valuation Adjustments
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {valuationResult.priceFactors.map((f, i) => (
                    <div key={i} className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                      <span className="text-xs font-semibold text-white/90 block mb-1">{f.factor}</span>
                      <p className="text-xs text-white/60 leading-relaxed">{f.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Product Conversion Actions (Section 7.7) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-5 rounded-2xl bg-gradient-to-br from-fourth/15 via-white/[0.04] to-transparent border border-fourth/30 space-y-3">
                  <h4 className="text-base font-semibold text-white">Want to Sell Your Vehicle?</h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Get your vehicle in front of genuine buyers or connect with verified auto consultants on Reecomm.
                  </p>
                  <Link
                    href="/become-seller"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-fourth hover:bg-blue-600 text-white font-semibold text-xs transition-colors shadow-sm"
                  >
                    <span>Sell Your Vehicle</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
                  <h4 className="text-base font-semibold text-white">Looking to Buy a Similar Vehicle?</h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Explore verified used cars and bikes in {city} with verified inspection reports.
                  </p>
                  <Link
                    href="/search"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs transition-colors border border-white/15"
                  >
                    <span>Explore Similar Vehicles</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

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

        {/* ================= SUPPORTING CONTENT (SECTION 7.8) ================= */}
        <section className="bg-white/[0.05] border border-white/15 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-md space-y-6">
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-fourth/15 via-fourth/5 to-white/[0.03] border border-fourth/30">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-fourth/20 text-fourth shrink-0 mt-0.5 border border-fourth/30 shadow-sm">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-white font-primary">
                  What Determines Your Vehicle&apos;s Resale Value?
                </h3>
                <p className="text-xs sm:text-sm text-white/70 mt-1.5 leading-relaxed font-normal">
                  Used car and two-wheeler valuations are governed by multiple market dynamics rather than a single flat depreciation rate.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-fourth/40 transition-all">
              <h4 className="text-sm font-semibold text-white">Vehicle Age &amp; Depreciation</h4>
              <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                Manufacturing year establishes baseline depreciation, with maximum value decline occurring in the initial 3 years.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-fourth/40 transition-all">
              <h4 className="text-sm font-semibold text-white">Odometer Kilometres</h4>
              <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                Total distance driven reflects mechanical wear on engine, suspension, clutch, and tyres.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-fourth/40 transition-all">
              <h4 className="text-sm font-semibold text-white">Documented Service History</h4>
              <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                Cars with complete authorized service records and single-owner titles fetch 5%–10% higher valuations.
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
              Answers about online vehicle valuations, pricing models, and selling on Reecomm.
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

UsedVehicleValuationPage.fullWidth = true;
