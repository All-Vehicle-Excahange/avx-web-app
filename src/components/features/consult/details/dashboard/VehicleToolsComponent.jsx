"use client";

import React, { useState } from "react";
import {
  CreditCard,
  FileText,
  Landmark,
  ShieldCheck,
  Leaf,
  Search,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Car,
  Bike,
  MapPin,
  Clock,
  Calendar,
  Copy,
  Check,
  Info,
  FileBadge,
  ChevronDown,
  ChevronUp,
  User,
  Shield,
  ExternalLink,
  TrendingUp,
  Gauge,
  ArrowLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import {
  getRcLookup,
  getEChallanLookup,
  getVehicleValuation,
  getValuationMakers,
  getValuationModels,
  getValuationVariants,
  getManualVehicleValuation,
} from "@/services/vehicleLookup.service";
import Button from "@/components/ui/button";

const TOOL_TABS = [
  {
    id: "rc-details",
    label: "RC Details",
    icon: CreditCard,
    desc: "Verify owner, RTO, important dates, vehicle specs & hypothecation before intake.",
  },
  {
    id: "e-challan",
    label: "E-Challan",
    icon: FileText,
    desc: "Check pending traffic fines and virtual court records across India.",
  },
  {
    id: "finance",
    label: "Finance & Loan",
    icon: Landmark,
    desc: "Inspect bank hypothecation (HP) endorsement & NOC clearance.",
  },
  {
    id: "insurance",
    label: "Insurance",
    icon: ShieldCheck,
    desc: "Verify active insurance policy provider, type & expiry date.",
  },
  {
    id: "puc-fitness",
    label: "PUC & Fitness",
    icon: Leaf,
    desc: "Check pollution certificate validity, emission norm & fitness.",
  },
  {
    id: "valuation",
    label: "Vehicle Valuation",
    icon: TrendingUp,
    desc: "Get instant market resale range, on-road benchmark & manual valuation.",
  },
];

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

const VALUATION_STEP_LABELS = {
  MAKER_SELECTION: "Select Car Make",
  YEAR_SELECTION: "Select Registration Year",
  MODEL_SELECTION: "Select Car Model",
  VARIANT_SELECTION: "Select Variant",
  OWNERSHIP_SELECTION: "Select Ownership",
};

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

const STATE_NAMES = {
  DL: "Delhi",
  GJ: "Gujarat",
  MH: "Maharashtra",
  KA: "Karnataka",
  TN: "Tamil Nadu",
  UP: "Uttar Pradesh",
  HR: "Haryana",
  RJ: "Rajasthan",
  WB: "West Bengal",
  TS: "Telangana",
  AP: "Andhra Pradesh",
  KL: "Kerala",
  PB: "Punjab",
  MP: "Madhya Pradesh",
  BR: "Bihar",
};

const MONTH_INDEX_MAP = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

function calculateAge(dateStr) {
  if (!dateStr) return "N/A";
  const parts = String(dateStr).trim().split(/[-/]/);
  let parsed;
  if (parts.length === 3) {
    const parseMonth = (m) => {
      const num = Number(m);
      if (!isNaN(num)) return num - 1;
      return MONTH_INDEX_MAP[String(m).trim().slice(0, 3).toLowerCase()];
    };
    if (parts[0].length === 4) {
      parsed = new Date(Number(parts[0]), parseMonth(parts[1]), Number(parts[2]));
    } else {
      parsed = new Date(Number(parts[2]), parseMonth(parts[1]), Number(parts[0]));
    }
  } else {
    parsed = new Date(dateStr);
  }
  if (isNaN(parsed.getTime())) return "N/A";
  const diffYears = (Date.now() - parsed.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
  return `${Math.max(0, Math.floor(diffYears))} Years`;
}

function maskMobile(num) {
  if (!num) return "N/A";
  const str = String(num).replace(/\D/g, "");
  if (str.length < 4) return num;
  return `+91-${str.slice(0, 2)}******${str.slice(-2)}`;
}

function parseRcDetails(resJson, clean) {
  const details = resJson?.data?.rcDetails || resJson?.data;
  const match = resJson?.data?.matchResult;

  if (
    !details ||
    details.result_code === 103 ||
    details.message === "No record found for the given input" ||
    !details.reg_no
  ) {
    throw new Error(
      details?.message || "No record found for this registration number.",
    );
  }

  const rawClass = (details.class || "").toLowerCase();
  const rawCategory = (details.vehicle_category || "").toLowerCase();
  const matchBody = (match?.bodyType || "").toLowerCase();
  const isBike =
    rawClass.includes("cycle") ||
    rawClass.includes("scooter") ||
    rawClass.includes("2w") ||
    rawCategory.includes("2") ||
    matchBody.includes("two");

  const isFinanced =
    String(details.financed || "").toLowerCase().includes("yes") ||
    String(details.financed || "").toLowerCase().includes("true") ||
    Boolean(
      details.rc_financer &&
        details.rc_financer !== "Not Available" &&
        String(details.rc_financer).trim() !== "",
    );

  let isInsValid = false;
  let insDaysRemaining = null;
  if (details.vehicle_insurance_upto && details.vehicle_insurance_upto !== "Not Available") {
    const exp = new Date(details.vehicle_insurance_upto);
    if (!isNaN(exp.getTime())) {
      insDaysRemaining = Math.ceil((exp.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      isInsValid = insDaysRemaining > 0;
    }
  }

  let isPucValid = false;
  if (details.pucc_upto && details.pucc_upto !== "Not Available") {
    const pExp = new Date(details.pucc_upto);
    if (!isNaN(pExp.getTime())) isPucValid = pExp >= new Date();
  }

  let isFitnessValid = false;
  if (details.rc_expiry_date && details.rc_expiry_date !== "Not Available") {
    const fExp = new Date(details.rc_expiry_date);
    if (!isNaN(fExp.getTime())) isFitnessValid = fExp >= new Date();
  }

  const stateCode = clean.slice(0, 2);
  const rtoNum = clean.slice(2, 4);
  const stateName =
    STATE_NAMES[stateCode] || details.split_present_address?.state?.[0] || "India";

  const ownerCountLabel = details.owner_count
    ? details.owner_count === "1" || details.owner_count === 1
      ? "1st Owner"
      : details.owner_count === "2" || details.owner_count === 2
        ? "2nd Owner"
        : details.owner_count === "3" || details.owner_count === 3
          ? "3rd Owner"
          : `${details.owner_count}th Owner`
    : "1st Owner";

  return {
    rc_number: details.reg_no || clean,
    vehicle_type: isBike ? "bike" : "car",
    status: details.status || "ACTIVE",
    owner: {
      name: details.owner_name || details.owner || "N/A",
      ownership_serial: ownerCountLabel,
      father_name: details.owner_father_name || "N/A",
      masked_mobile: details.mobile_number ? maskMobile(details.mobile_number) : "N/A",
      address:
        details.present_address ||
        details.permanent_address ||
        `RTO ${stateCode}-${rtoNum}, ${stateName}`,
    },
    registration: {
      rto_name: details.reg_authority || `RTO ${stateCode}-${rtoNum || "01"}, ${stateName}`,
      rto_code: details.rto_code || `${stateCode}-${rtoNum || "01"}`,
      state: stateName,
      website: "https://parivahan.gov.in",
      reg_date: details.reg_date || "N/A",
      vehicle_age: calculateAge(details.reg_date),
      road_tax_upto: details.vehicle_tax_upto || "Life Time Paid",
    },
    vehicle: {
      maker:
        details.vehicle_manufacturer_name ||
        match?.make?.makeDisplay ||
        match?.make?.makeName ||
        "N/A",
      model:
        `${details.vehicle_manufacturer_name || match?.make?.makeDisplay || ""} ${details.model || match?.model?.modelDisplayName || ""}`.trim() ||
        "N/A",
      fuel_type: (details.type || match?.fuel || "N/A").toUpperCase(),
      vehicle_class: details.class || "N/A",
      chassis_no: details.chassis || "N/A",
      engine_no: details.engine || "N/A",
      emission_norm:
        details.norms_type && details.norms_type !== "Not Available"
          ? details.norms_type
          : "N/A",
      color:
        details.vehicle_colour && details.vehicle_colour !== "Not"
          ? details.vehicle_colour
          : "N/A",
    },
    finance: {
      is_hypothecated: isFinanced,
      financier_name:
        details.rc_financer ||
        (isFinanced ? "Financier Bank" : "None (Self-Financed / Clear)"),
      agreement_type: isFinanced ? "Hypothecation (HP)" : "N/A",
      termination_record: !isFinanced,
    },
    insurance: {
      provider: details.vehicle_insurance_company_name || "Not Specified on RTO Record",
      policy_no: details.vehicle_insurance_policy_number || "Not Available",
      policy_type: "Comprehensive (Own Damage + 3rd Party Liability)",
      expiry_date: details.vehicle_insurance_upto || "Pending Update",
      status: isInsValid
        ? "Valid"
        : details.vehicle_insurance_upto
          ? "Expired"
          : "Not Available",
      days_remaining: insDaysRemaining,
    },
    puc: {
      certificate_number: details.pucc_number || "Unavailable in RTO Record",
      test_date: details.reg_date || "N/A",
      valid_until: details.pucc_upto || "Pending Update",
      emission_norm:
        details.norms_type && details.norms_type !== "Not Available"
          ? details.norms_type
          : "Bharat Stage Standard",
      status: isPucValid ? "Valid" : details.pucc_upto ? "Expired" : "Pending Update",
    },
    fitness: {
      certificate_number: details.reg_no ? `FIT-${details.reg_no}` : "N/A",
      valid_until: details.rc_expiry_date || "15 Years from Reg",
      status: isFitnessValid ? "Valid" : details.rc_expiry_date ? "Expired" : "Active",
      category: details.class || details.vehicle_category || "Non-Transport",
    },
  };
}

function parseChallanDetails(resJson, clean) {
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
      offence:
        item.violation_details?.[0]?.offence ||
        item.challan_remark ||
        item.violation ||
        "Traffic Violation",
      challan_location:
        item.challan_location || item.location || "Traffic Police Enforcement Zone",
      court_status:
        item.court_status && item.court_status.trim() !== "No"
          ? item.court_status.trim()
          : "No Court Action",
      court_name: item.court_name || "",
      payment_date: item.payment_date || null,
    };
  });

  return {
    rc_number: clean,
    echallan_count: formattedList.length,
    total_amount: totalAmt,
    pending_amount: pendingAmt,
    data: formattedList,
  };
}

export default function VehicleToolsComponent() {
  const [activeTool, setActiveTool] = useState("rc-details");
  const [rcInput, setRcInput] = useState("");
  const [kmsInput, setKmsInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [rcResult, setRcResult] = useState(null);
  const [challanResult, setChallanResult] = useState(null);
  const [valuationResult, setValuationResult] = useState(null);
  const [manualFlow, setManualFlow] = useState(null);
  const [manualOptions, setManualOptions] = useState({
    makers: [],
    models: [],
    variants: [],
  });
  const [manualLoading, setManualLoading] = useState(false);
  const [manualError, setManualError] = useState("");
  const [manualQuery, setManualQuery] = useState("");
  const [copied, setCopied] = useState(false);

  // Collapsible RC Accordions (matching buyer-side rc-check.jsx)
  const [openAccordions, setOpenAccordions] = useState({
    rto: true,
    owner: true,
    dates: true,
    specs: true,
  });

  const toggleAccordion = (key) => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const currentTabMeta =
    TOOL_TABS.find((t) => t.id === activeTool) || TOOL_TABS[0];

  const fetchManualStepData = async (step, ctx) => {
    setManualLoading(true);
    setManualError("");
    setManualQuery("");

    try {
      if (step === "MAKER_SELECTION") {
        const res = await getValuationMakers();
        setManualOptions((prev) => ({
          ...prev,
          makers: res?.data?.makers || res?.makers || [],
        }));
      } else if (step === "MODEL_SELECTION") {
        const res = await getValuationModels({
          centralMakeId: ctx.centralMakeId,
          year: ctx.year,
        });
        setManualOptions((prev) => ({
          ...prev,
          models: res?.data?.models || res?.models || [],
        }));
      } else if (step === "VARIANT_SELECTION") {
        const res = await getValuationVariants({
          centralModelId: ctx.centralModelId,
          year: ctx.year,
        });
        setManualOptions((prev) => ({
          ...prev,
          variants: res?.data?.variants || res?.variants || [],
        }));
      }
    } catch (err) {
      setManualError(
        err?.message || "Failed to load vehicle options. Please try again.",
      );
    } finally {
      setManualLoading(false);
    }
  };

  const handleLookup = async (e) => {
    e?.preventDefault();
    const clean = (rcInput || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!clean || clean.length < 5) {
      setErrorMsg("Please enter a valid vehicle registration number (e.g. GJ01AB1234).");
      return;
    }

    if (activeTool === "valuation") {
      const cleanKms = Number(String(kmsInput || "").replace(/[^0-9]/g, ""));
      if (!kmsInput || isNaN(cleanKms) || cleanKms < 0) {
        setErrorMsg("Please enter valid kilometres driven.");
        return;
      }
    }

    setErrorMsg("");
    setManualError("");
    setLoading(true);

    try {
      if (activeTool === "valuation") {
        const cleanKms = Number(String(kmsInput || "").replace(/[^0-9]/g, ""));
        setValuationResult(null);
        setManualFlow(null);

        const resJson = await getVehicleValuation({
          regNo: clean,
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
            regNo: clean,
            context: mergedContext,
            hasContextMake,
            hasContextYear,
            hasContextModel,
            hasContextOwnerCount,
            selectedMake: null,
            selectedModel: null,
            selectedVariant: null,
          });
          setTimeout(() => {
            const el = document.getElementById("seller-manual-valuation");
            if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 100);
          if (startStep !== "YEAR_SELECTION") {
            await fetchManualStepData(startStep, mergedContext);
          }
          return;
        }

        if (!priceComp) {
          throw new Error(
            resJson?.message || "Could not calculate valuation for this vehicle.",
          );
        }

        setValuationResult({
          regNo: clean,
          kmsDriven: cleanKms,
          priceComponent: priceComp,
        });
      } else if (activeTool === "e-challan") {
        const resJson = await getEChallanLookup(clean);
        if (!resJson || resJson.success === false) {
          throw new Error(resJson?.message || "Failed to fetch e-challan records.");
        }
        setChallanResult(parseChallanDetails(resJson, clean));
      } else {
        if (rcResult?.rc_number === clean) {
          setLoading(false);
        } else {
          const resJson = await getRcLookup(clean);
          if (!resJson || resJson.success === false) {
            throw new Error(resJson?.message || "Failed to fetch vehicle RC details.");
          }
          setRcResult(parseRcDetails(resJson, clean));
        }
      }

      setTimeout(() => {
        const el = document.getElementById("seller-tool-report");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          "Could not retrieve vehicle records. Please verify the registration number.",
      );
    } finally {
      setLoading(false);
    }
  };

  const submitManualValuation = async (ctx, variant) => {
    setManualLoading(true);
    setManualError("");

    try {
      const resJson = await getManualVehicleValuation({
        centralVariantId: variant.centralVariantId,
        year: variant.year || ctx.year,
        ownerCount: ctx.ownerCount || 1,
        kmsDriven: ctx.kmsDriven,
        centralMakeId: ctx.centralMakeId,
        centralModelId: ctx.centralModelId,
        make: manualFlow?.selectedMake?.name || ctx.make || ctx.makeName,
        modelName: manualFlow?.selectedModel?.name || ctx.modelName || ctx.model,
        variantName: variant.name || variant.displayName,
        fuelType: variant.fuelType || ctx.fuelType,
        regNo: manualFlow?.regNo,
      });

      const priceComp = resJson?.data?.priceComponent || resJson?.priceComponent;
      if (!resJson || resJson.success === false || !priceComp) {
        throw new Error(
          resJson?.message || "Could not calculate valuation for this variant.",
        );
      }

      setValuationResult({
        regNo: manualFlow?.regNo,
        kmsDriven: ctx.kmsDriven,
        priceComponent: priceComp,
        vehicleName:
          variant.displayName ||
          [
            manualFlow?.selectedMake?.name || ctx.make || ctx.makeName,
            manualFlow?.selectedModel?.name || ctx.modelName || ctx.model,
            variant.name,
          ]
            .filter(Boolean)
            .join(" "),
      });
      setManualFlow(null);
      setTimeout(() => {
        const el = document.getElementById("seller-tool-report");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err) {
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
    setManualFlow((prev) => ({ ...prev, context: nextCtx }));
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

  const handleCopySummary = () => {
    if (!rcResult) return;
    const summary = `Vehicle No: ${rcResult.rc_number}
Model: ${rcResult.vehicle.model}
Owner: ${rcResult.owner.name} (${rcResult.owner.ownership_serial})
RTO: ${rcResult.registration.rto_name}
Reg Date: ${rcResult.registration.reg_date} (Age: ${rcResult.registration.vehicle_age})
Status: ${rcResult.status}
Fitness: ${rcResult.fitness.valid_until}
Insurance: ${rcResult.insurance.expiry_date} (${rcResult.insurance.status})
PUC: ${rcResult.puc.valid_until} (${rcResult.puc.status})
Hypothecation: ${rcResult.finance.financier_name}`;
    navigator.clipboard?.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const hasActiveResult =
    activeTool === "e-challan"
      ? Boolean(challanResult)
      : activeTool === "valuation"
        ? Boolean(valuationResult)
        : Boolean(rcResult);

  return (
    <section className="w-full space-y-6 pb-10">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-primary">Vehicle Tools &amp; Verification</h1>
          <p className="text-third text-sm mt-1">
            Pre-listing &amp; intake verification for RC, E-Challan, Finance, Insurance, PUC &amp; Vehicle Valuation.
          </p>
        </div>
      </div>

      {/* TOOL SWITCHER TABS */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {TOOL_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTool === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTool(tab.id);
                setErrorMsg("");
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                isActive
                  ? "bg-primary text-secondary border-primary shadow-md"
                  : "bg-primary/5 text-third hover:text-primary hover:bg-primary/10 border-third/20"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SEARCH CARD (SELLER THEME) */}
      <div className="rounded-2xl bg-primary/5 border border-third/20 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-primary">
              {currentTabMeta.label} Lookup
            </h2>
            <p className="text-xs sm:text-sm text-third mt-0.5">{currentTabMeta.desc}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live Parivahan / RTO Data
          </span>
        </div>

        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center bg-secondary/60 border border-third/25 focus-within:border-fourth rounded-xl px-3 py-2 transition-colors">
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-fourth text-white rounded-md text-[10px] font-extrabold tracking-wider select-none shrink-0">
              <span>IND</span>
            </div>
            <input
              type="text"
              value={rcInput}
              onChange={(e) => {
                setRcInput(e.target.value.toUpperCase());
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="Enter Vehicle No. (e.g. GJ01AB1234)"
              maxLength={14}
              className="w-full pl-3 pr-2 py-1 text-sm sm:text-base font-semibold text-primary placeholder-third/50 font-mono uppercase tracking-wider bg-transparent focus:outline-none"
            />
            {rcInput && (
              <button
                type="button"
                onClick={() => {
                  setRcInput("");
                  setRcResult(null);
                  setChallanResult(null);
                  setValuationResult(null);
                  setManualFlow(null);
                  setErrorMsg("");
                }}
                className="text-third hover:text-primary p-1 cursor-pointer"
                aria-label="Clear registration number"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>

          {activeTool === "valuation" && (
            <div className="sm:w-56 flex items-center bg-secondary/60 border border-third/25 focus-within:border-fourth rounded-xl px-3.5 py-2 transition-colors">
              <Gauge className="w-4 h-4 text-fourth shrink-0" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={7}
                value={kmsInput}
                onChange={(e) => {
                  setKmsInput(e.target.value.replace(/\D/g, ""));
                  if (errorMsg) setErrorMsg("");
                }}
                placeholder="Odometer (e.g. 45000)"
                className="w-full pl-2.5 pr-2 py-1 text-sm sm:text-base font-semibold text-primary placeholder-third/50 font-mono bg-transparent focus:outline-none"
              />
              <span className="text-xs font-semibold text-third shrink-0">km</span>
            </div>
          )}

          <Button
            type="submit"
            variant="ghost"
            size="md"
            showIcon={false}
            loading={loading}
            disabled={loading}
            className="h-11 px-6 rounded-xl bg-fourth border-fourth text-white hover:bg-fourth/90 hover:border-fourth/90 text-sm font-semibold shrink-0"
          >
            {!loading && <Search className="w-4 h-4 shrink-0" />}
            <span>{loading ? "Checking..." : `Check ${currentTabMeta.label}`}</span>
          </Button>
        </form>

        {errorMsg && (
          <p className="text-xs font-semibold text-rose-400 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </p>
        )}
      </div>

      {/* MANUAL VALUATION 5-STEP FLOW (SELLER THEME) */}
      {activeTool === "valuation" && manualFlow && !valuationResult && (
        <div
          id="seller-manual-valuation"
          className="rounded-2xl bg-primary/5 border border-third/20 p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-third/15">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-semibold">
                <Car className="w-3.5 h-3.5" />
                <span>Manual Selection Required • {manualFlow.regNo}</span>
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-primary pt-1">
                {VALUATION_STEP_LABELS[manualFlow.step] || "Select Vehicle Details"}
              </h3>
              <p className="text-xs text-third">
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/15 border border-third/20 text-xs font-semibold text-primary transition-colors cursor-pointer disabled:opacity-50"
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/15 border border-third/20 text-xs font-semibold text-primary transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* 5-Step Progress Pills */}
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
                    className={`px-3 py-1 rounded-full border ${
                      active
                        ? "bg-fourth/20 border-fourth text-primary"
                        : completed
                          ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                          : "bg-secondary/40 border-third/20 text-third"
                    }`}
                  >
                    {item.label}
                  </span>
                  {idx < arr.length - 1 && (
                    <ChevronRight className="w-3.5 h-3.5 text-third/50" />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {manualFlow.step !== "OWNERSHIP_SELECTION" && (
            <div className="relative flex items-center bg-secondary/60 border border-third/25 focus-within:border-fourth rounded-xl px-3.5 py-2.5">
              <Search className="w-4 h-4 text-third shrink-0" />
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
                className="w-full pl-2.5 text-sm text-primary placeholder-third/50 bg-transparent focus:outline-none"
              />
            </div>
          )}

          {manualError && (
            <p className="text-xs font-semibold text-rose-400 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{manualError}</span>
            </p>
          )}

          {manualLoading ? (
            <div className="py-10 flex flex-col items-center justify-center gap-2.5 text-third">
              <Loader2 className="w-6 h-6 animate-spin text-fourth" />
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
                      className="flex items-center gap-3 p-3.5 rounded-xl bg-secondary/40 hover:bg-secondary/70 border border-third/15 hover:border-fourth/50 text-left transition-all cursor-pointer group"
                    >
                      {maker.imgUrl ? (
                        <img
                          src={maker.imgUrl}
                          alt={maker.name}
                          className="w-9 h-9 object-contain rounded-lg bg-white/90 p-1 shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <Car className="w-4 h-4 text-third" />
                        </div>
                      )}
                      <span className="text-sm font-semibold text-primary group-hover:text-fourth transition-colors flex-1 truncate">
                        {maker.name}
                      </span>
                      <ChevronRight className="w-4 h-4 text-third/50 group-hover:text-primary shrink-0" />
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
                    className="flex items-center justify-between p-3.5 rounded-xl bg-secondary/40 hover:bg-secondary/70 border border-third/15 hover:border-fourth/50 text-left transition-all cursor-pointer group"
                  >
                    <span className="text-sm font-semibold text-primary group-hover:text-fourth transition-colors font-mono">
                      {yr}
                    </span>
                    <ChevronRight className="w-4 h-4 text-third/50 group-hover:text-primary shrink-0" />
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
                      className="flex items-center gap-3 p-3.5 rounded-xl bg-secondary/40 hover:bg-secondary/70 border border-third/15 hover:border-fourth/50 text-left transition-all cursor-pointer group"
                    >
                      {model.carImage ? (
                        <img
                          src={model.carImage}
                          alt={model.name}
                          className="w-12 h-9 object-cover rounded-lg bg-primary/10 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <Car className="w-4 h-4 text-third" />
                        </div>
                      )}
                      <span className="text-sm font-semibold text-primary group-hover:text-fourth transition-colors flex-1 truncate">
                        {model.name}
                      </span>
                      <ChevronRight className="w-4 h-4 text-third/50 group-hover:text-primary shrink-0" />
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
                      className="flex flex-col justify-between gap-1.5 p-3.5 rounded-xl bg-secondary/40 hover:bg-secondary/70 border border-third/15 hover:border-fourth/50 text-left transition-all cursor-pointer group"
                    >
                      <div className="flex items-start justify-between gap-2 w-full">
                        <span className="text-sm font-semibold text-primary group-hover:text-fourth transition-colors">
                          {variant.displayName || variant.name}
                        </span>
                        <ChevronRight className="w-4 h-4 text-third/50 group-hover:text-primary shrink-0 mt-0.5" />
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-third">
                        {variant.fuelType && (
                          <span className="px-2 py-0.5 rounded bg-primary/10">
                            {variant.fuelType}
                          </span>
                        )}
                        {variant.transmissionType && (
                          <span className="px-2 py-0.5 rounded bg-primary/10">
                            {variant.transmissionType}
                          </span>
                        )}
                        {variant.engineDisplacement && (
                          <span className="px-2 py-0.5 rounded bg-primary/10">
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
                    className="flex items-center justify-between p-4 rounded-xl bg-secondary/40 hover:bg-secondary/70 border border-third/15 hover:border-fourth/50 text-left transition-all cursor-pointer group"
                  >
                    <span className="text-sm font-semibold text-primary group-hover:text-fourth transition-colors">
                      {opt.label}
                    </span>
                    <ChevronRight className="w-4 h-4 text-third/50 group-hover:text-primary shrink-0" />
                  </button>
                ))}
            </div>
          )}
        </div>
      )}

      {/* LIVE API REPORT */}
      {hasActiveResult && (
        <div
          id="seller-tool-report"
          className="scroll-mt-24 rounded-2xl bg-primary/5 border border-third/20 p-5 sm:p-6 space-y-6"
        >
          {/* Report Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-third/15">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Live API Report • {currentTabMeta.label}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                if (activeTool === "e-challan") setChallanResult(null);
                else setRcResult(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/15 border border-third/20 text-xs font-semibold text-third hover:text-primary transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>

          {/* TAB 1: RC DETAILS (MATCHING BUYER-SIDE 4 DROPDOWN ACCORDIONS) */}
          {activeTool === "rc-details" && rcResult && (
            <div className="space-y-4">
              {/* Top Header Summary Card with Embossed Plate */}
              <div className="p-4 sm:p-5 rounded-2xl bg-secondary/40 border border-third/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                <div className="flex flex-wrap items-center gap-5 sm:gap-8">
                  <div className="inline-flex items-center bg-[#fefefe] text-slate-950 border-2 border-slate-700 rounded-lg overflow-hidden shadow-sm">
                    <div className="bg-neutral-900 text-white px-2 py-2 flex flex-col items-center justify-center border-r border-slate-700">
                      <div className="w-2.5 h-2.5 rounded-full border border-white flex items-center justify-center mb-0.5">
                        <span className="w-1 h-1 rounded-full bg-white" />
                      </div>
                      <span className="text-[9px] font-semibold tracking-tighter leading-none">
                        IND
                      </span>
                    </div>
                    <span className="px-3.5 py-1.5 text-lg sm:text-xl font-semibold tracking-wider font-mono">
                      {rcResult.rc_number}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs uppercase font-semibold text-third tracking-wider">
                      Make &amp; Model
                    </p>
                    <p className="text-base sm:text-lg font-semibold text-primary mt-0.5">
                      {rcResult.vehicle.model}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase font-semibold text-third tracking-wider">
                      Owner Name
                    </p>
                    <p className="text-base sm:text-lg font-semibold text-primary mt-0.5">
                      {rcResult.owner.name}
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-primary/10 rounded-2xl border border-third/15 text-primary self-end md:self-auto">
                  {rcResult.vehicle_type === "bike" ? (
                    <Bike className="w-8 h-8" />
                  ) : (
                    <Car className="w-8 h-8" />
                  )}
                </div>
              </div>

              {/* 1. RTO DETAILS ACCORDION */}
              <div className="bg-secondary/30 border border-third/15 rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleAccordion("rto")}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-primary/5 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-fourth/15 text-fourth">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-primary">
                      RTO Details
                    </h3>
                  </div>
                  {openAccordions.rto ? (
                    <ChevronUp className="w-5 h-5 text-third" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-third" />
                  )}
                </button>

                {openAccordions.rto && (
                  <div className="px-5 pb-5 pt-3 border-t border-third/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    <div>
                      <p className="text-xs uppercase font-semibold text-third">RTO Code</p>
                      <p className="text-sm sm:text-base font-semibold text-primary mt-1 font-mono">
                        {rcResult.registration.rto_code}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase font-semibold text-third">RTO Name</p>
                      <p className="text-sm sm:text-base font-semibold text-primary mt-1">
                        {rcResult.registration.rto_name}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase font-semibold text-third">State</p>
                      <p className="text-sm sm:text-base font-semibold text-primary mt-1">
                        {rcResult.registration.state}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase font-semibold text-third">
                        Official Portal
                      </p>
                      <a
                        href={rcResult.registration.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-semibold text-fourth hover:underline flex items-center gap-1 mt-1"
                      >
                        <span>parivahan.gov.in</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. OWNER DETAILS ACCORDION */}
              <div className="bg-secondary/30 border border-third/15 rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleAccordion("owner")}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-primary/5 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-400">
                      <User className="w-5 h-5" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-primary">
                      Owner Details
                    </h3>
                  </div>
                  {openAccordions.owner ? (
                    <ChevronUp className="w-5 h-5 text-third" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-third" />
                  )}
                </button>

                {openAccordions.owner && (
                  <div className="px-5 pb-5 pt-3 border-t border-third/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    <div>
                      <p className="text-xs uppercase font-semibold text-third">Owner Name</p>
                      <p className="text-sm sm:text-base font-semibold text-primary mt-1">
                        {rcResult.owner.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase font-semibold text-third">
                        Ownership Serial
                      </p>
                      <p className="text-sm sm:text-base font-semibold text-primary mt-1">
                        {rcResult.owner.ownership_serial}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase font-semibold text-third">
                        Father&apos;s / Husband&apos;s Name
                      </p>
                      <p className="text-sm sm:text-base font-semibold text-primary mt-1">
                        {rcResult.owner.father_name}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase font-semibold text-third">
                        Registered Mobile
                      </p>
                      <p className="text-sm sm:text-base font-semibold text-primary mt-1 font-mono">
                        {rcResult.owner.masked_mobile}
                      </p>
                    </div>
                    <div className="sm:col-span-2 lg:col-span-4">
                      <p className="text-xs uppercase font-semibold text-third">
                        Registered Address
                      </p>
                      <p className="text-sm font-medium text-primary/90 mt-1">
                        {rcResult.owner.address}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. IMPORTANT DATES & VALIDITY ACCORDION */}
              <div className="bg-secondary/30 border border-third/15 rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleAccordion("dates")}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-primary/5 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-primary">
                      Important Dates &amp; Validity
                    </h3>
                  </div>
                  {openAccordions.dates ? (
                    <ChevronUp className="w-5 h-5 text-third" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-third" />
                  )}
                </button>

                {openAccordions.dates && (
                  <div className="px-5 pb-5 pt-3 border-t border-third/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    <div>
                      <p className="text-xs uppercase font-semibold text-third">
                        Registration Date
                      </p>
                      <p className="text-sm sm:text-base font-semibold text-primary mt-1">
                        {rcResult.registration.reg_date}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase font-semibold text-third">Vehicle Age</p>
                      <p className="text-sm sm:text-base font-semibold text-primary mt-1">
                        {rcResult.registration.vehicle_age}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase font-semibold text-third">
                        RC Fitness Valid Upto
                      </p>
                      <p className="text-sm sm:text-base font-semibold text-primary mt-1">
                        {rcResult.fitness.valid_until}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase font-semibold text-third">
                        Insurance Valid Upto
                      </p>
                      <p className="text-sm sm:text-base font-semibold text-emerald-400 mt-1">
                        {rcResult.insurance.expiry_date}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase font-semibold text-third">
                        PUC Valid Upto
                      </p>
                      <p className="text-sm sm:text-base font-semibold text-primary mt-1">
                        {rcResult.puc.valid_until}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase font-semibold text-third">
                        Road Tax Valid Upto
                      </p>
                      <p className="text-sm sm:text-base font-semibold text-primary mt-1">
                        {rcResult.registration.road_tax_upto}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* 4. VEHICLE SPECS & HYPOTHECATION ACCORDION */}
              <div className="bg-secondary/30 border border-third/15 rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleAccordion("specs")}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-primary/5 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400">
                      <Shield className="w-5 h-5" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-primary">
                      Vehicle Specs &amp; Hypothecation
                    </h3>
                  </div>
                  {openAccordions.specs ? (
                    <ChevronUp className="w-5 h-5 text-third" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-third" />
                  )}
                </button>

                {openAccordions.specs && (
                  <div className="px-5 pb-5 pt-3 border-t border-third/15 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      <div>
                        <p className="text-xs uppercase font-semibold text-third">
                          Chassis Number
                        </p>
                        <p className="text-sm sm:text-base font-semibold text-primary mt-1 font-mono">
                          {rcResult.vehicle.chassis_no}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase font-semibold text-third">
                          Engine Number
                        </p>
                        <p className="text-sm sm:text-base font-semibold text-primary mt-1 font-mono">
                          {rcResult.vehicle.engine_no}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase font-semibold text-third">Fuel Type</p>
                        <p className="text-sm sm:text-base font-semibold text-primary mt-1">
                          {rcResult.vehicle.fuel_type}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase font-semibold text-third">
                          Vehicle Class
                        </p>
                        <p className="text-sm sm:text-base font-semibold text-primary mt-1">
                          {rcResult.vehicle.vehicle_class}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase font-semibold text-third">
                          Emission Norm &amp; Color
                        </p>
                        <p className="text-sm sm:text-base font-semibold text-primary mt-1">
                          {rcResult.vehicle.emission_norm} • {rcResult.vehicle.color}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase font-semibold text-third">
                          Hypothecation / Financier
                        </p>
                        <p
                          className={`text-sm sm:text-base font-semibold mt-1 ${
                            rcResult.finance.is_hypothecated
                              ? "text-amber-400"
                              : "text-emerald-400"
                          }`}
                        >
                          {rcResult.finance.financier_name}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-third/15 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 hover:bg-primary/15 text-primary text-xs font-semibold transition-colors cursor-pointer border border-third/20"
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
          )}

          {/* TAB 2: E-CHALLAN (FULL BREAKDOWN) */}
          {activeTool === "e-challan" && challanResult && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-secondary/40 border border-third/15">
                <div>
                  <span className="text-xs text-third uppercase">
                    Vehicle Registration Record
                  </span>
                  <div className="flex items-center gap-3 mt-1">
                    <h3 className="text-xl font-bold font-mono text-primary">
                      {challanResult.rc_number}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-fourth/15 text-fourth border border-fourth/30">
                      {challanResult.echallan_count} Record(s) Found
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="px-4 py-2 rounded-xl bg-primary/5 border border-third/15">
                    <span className="text-[11px] text-third block">Total Fine Amount</span>
                    <span className="text-base font-bold text-primary">
                      ₹{challanResult.total_amount}
                    </span>
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
                    <span className="text-[11px] text-rose-300 block">Pending Amount</span>
                    <span className="text-base font-bold text-rose-400">
                      ₹{challanResult.pending_amount}
                    </span>
                  </div>
                </div>
              </div>

              {challanResult.data.length > 0 ? (
                <div className="space-y-3">
                  {challanResult.data.map((ch, idx) => {
                    const isPaid = ch.status.toLowerCase() === "paid";
                    return (
                      <div
                        key={idx}
                        className="p-4 sm:p-5 rounded-xl bg-secondary/30 border border-third/15 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-third/15">
                          <div>
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-fourth" />
                              <span className="font-mono text-sm font-semibold text-primary">
                                {ch.challan_no}
                              </span>
                            </div>
                            <span className="text-xs text-third flex items-center gap-1.5 mt-1">
                              <Clock className="w-3.5 h-3.5" />
                              {ch.challan_date}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold border flex items-center gap-1.5 ${
                                isPaid
                                  ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                  : "bg-rose-500/15 text-rose-400 border-rose-500/30"
                              }`}
                            >
                              {isPaid ? (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              ) : (
                                <AlertCircle className="w-3.5 h-3.5" />
                              )}
                              {isPaid ? "Paid" : "Unpaid Fine"}
                            </span>
                            <span className="text-base font-bold font-mono text-primary ml-1">
                              ₹{ch.challan_amount}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                          <div className="space-y-1">
                            <span className="text-third text-xs block">Offence Description</span>
                            <p className="font-medium text-primary/90 leading-relaxed">
                              {ch.offence}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-third text-xs block">Violation Location</span>
                            <p className="font-medium text-primary/80 flex items-start gap-1.5">
                              <MapPin className="w-4 h-4 text-fourth shrink-0 mt-0.5" />
                              <span>{ch.challan_location}</span>
                            </p>
                          </div>
                        </div>

                        <div className="pt-2.5 border-t border-third/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="text-third">
                            <span>
                              Court Status:{" "}
                              <strong className="text-primary">{ch.court_status}</strong>
                            </span>
                            {ch.court_name && (
                              <span className="text-third/70 ml-1">({ch.court_name})</span>
                            )}
                          </div>
                          {isPaid && (
                            <span className="text-emerald-400 flex items-center gap-1 font-medium">
                              <Check className="w-3.5 h-3.5" />
                              <span>Payment cleared on {ch.payment_date || "record"}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-6 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                  <p className="text-sm font-semibold text-primary">
                    No Pending Traffic Challans!
                  </p>
                  <p className="text-xs text-third">
                    {challanResult.rc_number} has no pending or unpaid traffic violation notices.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: FINANCE & LOAN */}
          {activeTool === "finance" && rcResult && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs text-third block">Vehicle</span>
                  <h3 className="text-lg font-bold text-primary">
                    {rcResult.rc_number} • {rcResult.vehicle.model}
                  </h3>
                </div>
                {rcResult.finance.is_hypothecated ? (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Hypothecation Registered
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    No Hypothecation Recorded
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-secondary/30 border border-third/15">
                  <span className="text-xs text-third block">Financier / Bank Name</span>
                  <p className="text-sm font-semibold text-primary mt-1">
                    {rcResult.finance.financier_name}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-secondary/30 border border-third/15">
                  <span className="text-xs text-third block">Agreement Type</span>
                  <p className="text-sm font-semibold text-primary mt-1">
                    {rcResult.finance.agreement_type}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-secondary/30 border border-third/15">
                  <span className="text-xs text-third block">RTO Termination Record</span>
                  <p
                    className={`text-sm font-semibold mt-1 ${
                      rcResult.finance.termination_record ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {rcResult.finance.termination_record
                      ? "Terminated / Cleared"
                      : "Not Found (Active Lien)"}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-2.5 text-xs text-amber-200/90">
                <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Always collect Form 35 &amp; Bank NOC from the seller if hypothecation is active before finalizing vehicle intake.
                </span>
              </div>
            </div>
          )}

          {/* TAB 4: INSURANCE */}
          {activeTool === "insurance" && rcResult && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs text-third block">Vehicle</span>
                  <h3 className="text-lg font-bold text-primary">
                    {rcResult.rc_number} • {rcResult.vehicle.model}
                  </h3>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold border flex items-center gap-1.5 ${
                    rcResult.insurance.status === "Valid"
                      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                      : "bg-rose-500/15 text-rose-400 border-rose-500/30"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {rcResult.insurance.status === "Valid"
                    ? "Policy Active & Valid"
                    : rcResult.insurance.status}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-secondary/30 border border-third/15">
                  <span className="text-xs text-third block">Insurance Provider</span>
                  <p className="text-sm font-semibold text-primary mt-1">
                    {rcResult.insurance.provider}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-secondary/30 border border-third/15">
                  <span className="text-xs text-third block">Policy Number</span>
                  <p className="text-sm font-mono font-semibold text-primary mt-1">
                    {rcResult.insurance.policy_no}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-secondary/30 border border-third/15">
                  <span className="text-xs text-third block">Policy Type</span>
                  <p className="text-sm font-semibold text-primary mt-1">
                    {rcResult.insurance.policy_type}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-secondary/30 border border-third/15">
                  <span className="text-xs text-third block">Policy Expiry Date</span>
                  <p className="text-sm font-semibold text-emerald-400 mt-1 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    <span>{rcResult.insurance.expiry_date}</span>
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: PUC & FITNESS */}
          {activeTool === "puc-fitness" && rcResult && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl bg-secondary/30 border border-third/15 space-y-4">
                <div className="flex items-center justify-between border-b border-third/15 pb-3">
                  <div className="flex items-center gap-2.5">
                    <Leaf className="w-5 h-5 text-emerald-400" />
                    <div>
                      <h3 className="text-base font-bold text-primary">PUC Certificate</h3>
                      <span className="text-xs text-third font-mono">{rcResult.rc_number}</span>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400">
                    {rcResult.puc.status}
                  </span>
                </div>
                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between py-1 border-b border-third/10">
                    <span className="text-third">Certificate Number</span>
                    <span className="font-mono font-semibold text-primary">
                      {rcResult.puc.certificate_number}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-third/10">
                    <span className="text-third">Emission Standard</span>
                    <span className="font-semibold text-primary">{rcResult.puc.emission_norm}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-third/10">
                    <span className="text-third">Registration Date</span>
                    <span className="font-semibold text-primary">{rcResult.puc.test_date}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-third">Valid Until</span>
                    <span className="font-semibold text-emerald-400">
                      {rcResult.puc.valid_until}
                    </span>
                  </div>
                </div>
                <a
                  href="https://puc.parivahan.gov.in/puc/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 rounded-xl bg-primary/10 hover:bg-primary/15 text-primary text-xs font-semibold flex items-center justify-center gap-2 transition-colors border border-third/20"
                >
                  <span>Verify on Parivahan PUC Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="p-5 rounded-xl bg-secondary/30 border border-third/15 space-y-4">
                <div className="flex items-center justify-between border-b border-third/15 pb-3">
                  <div className="flex items-center gap-2.5">
                    <FileBadge className="w-5 h-5 text-fourth" />
                    <div>
                      <h3 className="text-base font-bold text-primary">Fitness Certificate</h3>
                      <span className="text-xs text-third font-mono">{rcResult.rc_number}</span>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400">
                    {rcResult.fitness.status}
                  </span>
                </div>
                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between py-1 border-b border-third/10">
                    <span className="text-third">Fitness Certificate No</span>
                    <span className="font-mono font-semibold text-primary">
                      {rcResult.fitness.certificate_number}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-third/10">
                    <span className="text-third">Vehicle Category</span>
                    <span className="font-semibold text-primary">{rcResult.fitness.category}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-third/10">
                    <span className="text-third">Applicability</span>
                    <span className="font-semibold text-primary">
                      Applicable (Central MV Rules)
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-third">Fitness Valid Upto</span>
                    <span className="font-semibold text-emerald-400">
                      {rcResult.fitness.valid_until}
                    </span>
                  </div>
                </div>
                <a
                  href="https://vahan.parivahan.gov.in/vahanservice/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 rounded-xl bg-primary/10 hover:bg-primary/15 text-primary text-xs font-semibold flex items-center justify-center gap-2 transition-colors border border-third/20"
                >
                  <span>RTO Vehicle Services Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* TAB 6: VEHICLE VALUATION REPORT (SELLER THEME) */}
          {activeTool === "valuation" && valuationResult?.priceComponent && (() => {
            const pc = valuationResult.priceComponent;
            return (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-third/15">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Vehicle Valuation Report</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setValuationResult(null);
                      setManualFlow(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/15 border border-third/20 text-xs font-semibold text-primary transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>New Valuation</span>
                  </button>
                </div>

                <div className="flex flex-col lg:flex-row lg:items-stretch justify-between gap-5 pb-5 border-b border-third/15">
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center px-3 py-1 rounded-lg bg-primary text-secondary font-mono font-bold text-xs sm:text-sm tracking-wider">
                        {valuationResult.regNo}
                      </span>
                      {valuationResult.vehicleName && (
                        <span className="text-xs sm:text-sm font-semibold text-primary">
                          {valuationResult.vehicleName}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-third">
                        <Gauge className="w-3.5 h-3.5 text-fourth" />
                        <span>{valuationResult.kmsDriven.toLocaleString("en-IN")} km</span>
                      </span>
                      {pc.avgValText && (
                        <span className="text-xs font-semibold text-emerald-400 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{pc.avgValText} Market Demand</span>
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-[11px] uppercase font-semibold text-third tracking-wider block">
                        {pc.cardHeading || "Recommended Market Price Range"}
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight mt-1">
                        {formatValuationShort(pc.minVal, pc.minP)}{" "}
                        <span className="text-third font-normal">–</span>{" "}
                        {formatValuationShort(pc.maxVal, pc.maxP)}
                      </h3>
                    </div>
                  </div>

                  {(pc.orp || pc.onRoadPrice) && (
                    <div className="flex flex-col justify-center px-5 py-4 rounded-xl bg-secondary/40 border border-third/20 lg:min-w-[230px] lg:text-right">
                      <span className="text-[11px] uppercase font-semibold tracking-wider text-third block">
                        Original On-Road Price
                      </span>
                      <span className="text-2xl font-extrabold text-primary mt-1 block">
                        {pc.orp || formatValuationShort(null, pc.onRoadPrice)}
                      </span>
                      {pc.onRoadPrice && (
                        <span className="text-xs text-third font-mono mt-0.5 block">
                          Exact: {formatINR(pc.onRoadPrice)}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-third">
                    <span>Min: {formatValuationShort(pc.minVal, pc.minP)}</span>
                    <span className="text-fourth">
                      Sweet Spot: {formatValuationShort(pc.avgVal, pc.avgP)}
                    </span>
                    <span>Max: {formatValuationShort(pc.maxVal, pc.maxP)}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-secondary/60 overflow-hidden">
                    <div className="h-full w-full rounded-full bg-gradient-to-r from-amber-400 via-fourth to-emerald-400" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-third/15 pt-2">
                  <div className="py-3 md:py-0 md:pr-6 space-y-1">
                    <span className="text-[11px] uppercase tracking-wider text-third font-semibold block">
                      Minimum Fair ({pc.minValText || "Good"})
                    </span>
                    <p className="text-xl font-bold text-primary">
                      {formatValuationShort(pc.minVal, pc.minP)}
                    </p>
                    <p className="text-xs text-third font-mono">{formatINR(pc.minP)}</p>
                  </div>

                  <div className="py-3 md:py-0 md:px-6 space-y-1">
                    <span className="text-[11px] uppercase tracking-wider text-fourth font-bold block">
                      Recommended Market Price
                    </span>
                    <p className="text-2xl font-extrabold text-fourth">
                      {formatValuationShort(pc.avgVal, pc.avgP)}
                    </p>
                    <p className="text-xs text-third font-mono">{formatINR(pc.avgP)}</p>
                  </div>

                  <div className="py-3 md:py-0 md:pl-6 space-y-1">
                    <span className="text-[11px] uppercase tracking-wider text-emerald-400 font-semibold block">
                      Maximum Market Value
                    </span>
                    <p className="text-xl font-bold text-primary">
                      {formatValuationShort(pc.maxVal, pc.maxP)}
                    </p>
                    <p className="text-xs text-third font-mono">{formatINR(pc.maxP)}</p>
                  </div>
                </div>

                {pc.lowerLimitPrice && (
                  <div className="pt-4 border-t border-third/15 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="text-third">
                      Floor / Quick-Sell Lower Limit Reference
                    </span>
                    <span className="font-mono font-bold text-primary">
                      {formatINR(pc.lowerLimitPrice)}
                    </span>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}
    </section>
  );
}
