import CryptoJS from "crypto-js";
import { axiosNodeInstance, handleNodeResponse } from "@/lib/axiosInstance";

const VALUATION_BASE = `${(process.env.NEXT_PUBLIC_NODE_API_URL || "").replace(/\/lookup\/?$/, "")}/car-valuation/valuation`;

const ENDPOINT = {
  rcLookup: "/rc-lookup",
  echallanLookup: "/echallan-lookup",
  valuation: `${VALUATION_BASE}/v2`,
  valuationManual: `${VALUATION_BASE}/v2/manual`,
  valuationMakers: `${VALUATION_BASE}/makers`,
  valuationModels: `${VALUATION_BASE}/models`,
  valuationVariants: `${VALUATION_BASE}/variants`,
};

const resolveValuationUrl = (url, fallback) =>
  url.startsWith("http") ? url : fallback;

const RESPONSE_ENCRYPT_KEY =
  process.env.NEXT_PUBLIC_RESPONSE_ENCRYPT_KEY ||
  process.env.RESPONSE_ENCRYPT_KEY ||
  "";

const DAILY_LIMIT_FALLBACK_MSG =
  "You have reached today's limit (5 times per day). Please try again tomorrow.";

/**
 * Decrypt AES-256-CBC base64 response from vehicle-lookup API
 * @param {string} base64Data
 * @param {string} secretKey
 */
export function decryptResponse(base64Data, secretKey = RESPONSE_ENCRYPT_KEY) {
  const raw = CryptoJS.enc.Base64.parse(base64Data);

  // First 16 bytes = IV, rest = encrypted data
  const iv = CryptoJS.lib.WordArray.create(raw.words.slice(0, 4));
  const encrypted = CryptoJS.lib.WordArray.create(
    raw.words.slice(4),
    raw.sigBytes - 16,
  );

  const key = CryptoJS.SHA256(secretKey);
  const decrypted = CryptoJS.AES.decrypt({ ciphertext: encrypted }, key, { iv });

  let parsed = JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
  if (typeof parsed === "string") {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      // Keep string if not double-encoded JSON
    }
  }
  return parsed;
}

function handleLookupError(error) {
  const status = error?.response?.status;
  let apiData = error?.response?.data;

  if (apiData?.encrypted && typeof apiData.data === "string") {
    try {
      apiData = decryptResponse(apiData.data);
    } catch {
      // Fall back to raw apiData if decryption fails
    }
  }

  if (
    status === 401 ||
    ["NO_TOKEN", "TOKEN_EXPIRED", "INVALID_TOKEN", "INVALID_TOKEN_TYPE"].includes(
      apiData?.code,
    )
  ) {
    throw new Error("Please sign in to continue.");
  }

  if (status === 429 || apiData?.code === "DAILY_LIMIT_EXCEEDED") {
    throw new Error(apiData?.message || DAILY_LIMIT_FALLBACK_MSG);
  }

  if (apiData?.message) {
    throw new Error(apiData.message);
  }

  throw error;
}

function unwrapNestedData(payload) {
  let current = payload;
  let depth = 0;
  while (
    depth < 5 &&
    current &&
    typeof current === "object" &&
    !Array.isArray(current) &&
    "data" in current &&
    current.data !== undefined &&
    current.data !== null &&
    typeof current.data === "object" &&
    !("rcDetails" in current) &&
    !("rc_details" in current) &&
    !("reg_no" in current) &&
    !("regNo" in current) &&
    !("priceComponent" in current)
  ) {
    current = current.data;
    depth += 1;
  }
  return current;
}

function findNestedKey(node, keys, matcher, depth = 0) {
  if (!node || typeof node !== "object" || depth > 5) return undefined;
  const direct = matcher(node);
  if (direct !== undefined) return direct;
  for (const key of keys) {
    if (node[key] && typeof node[key] === "object") {
      const found = findNestedKey(node[key], keys, matcher, depth + 1);
      if (found !== undefined) return found;
    }
  }
  return undefined;
}

function normalizeRcDetailsFields(rc) {
  const rawFinancer = rc.rc_financer ?? rc.rcFinancer ?? "";
  const isOnCash =
    rc.financed === false &&
    String(rawFinancer).trim().toLowerCase() === "on cash";

  return {
    ...rc,
    reg_no: rc.reg_no || rc.regNo || rc.vehicleNumber || "",
    class: rc.class || rc.vehicleClass || "",
    vehicle_manufacturer_name:
      rc.vehicle_manufacturer_name || rc.vehicleManufacturerName || "",
    vehicle_colour: rc.vehicle_colour || rc.vehicleColour || "",
    norms_type: rc.norms_type || rc.normsType || "",
    body_type: rc.body_type || rc.bodyType || "",
    owner_count: rc.owner_count ?? rc.ownerCount ?? "",
    owner_name: rc.owner_name || rc.ownerName || rc.owner || "",
    owner_father_name: rc.owner_father_name || rc.ownerFatherName || "",
    mobile_number: rc.mobile_number ?? rc.mobileNumber ?? "",
    status_as_on: rc.status_as_on || rc.statusAsOn || "",
    reg_authority: rc.reg_authority || rc.regAuthority || "",
    reg_date: rc.reg_date || rc.regDate || "",
    vehicle_manufacturing_month_year:
      rc.vehicle_manufacturing_month_year ||
      rc.vehicleManufacturingMonthYear ||
      "",
    rc_expiry_date: rc.rc_expiry_date || rc.rcExpiryDate || "",
    vehicle_tax_upto: rc.vehicle_tax_upto || rc.vehicleTaxUpto || "",
    vehicle_insurance_company_name:
      rc.vehicle_insurance_company_name ||
      rc.vehicleInsuranceCompanyName ||
      "",
    vehicle_insurance_upto:
      rc.vehicle_insurance_upto || rc.vehicleInsuranceUpto || "",
    vehicle_insurance_policy_number:
      rc.vehicle_insurance_policy_number ||
      rc.vehicleInsurancePolicyNumber ||
      "",
    rc_financer: isOnCash ? "" : rawFinancer,
    present_address: rc.present_address || rc.presentAddress || "",
    permanent_address: rc.permanent_address || rc.permanentAddress || "",
    vehicle_cubic_capacity:
      rc.vehicle_cubic_capacity || rc.vehicleCubicCapacity || "",
    gross_vehicle_weight:
      rc.gross_vehicle_weight || rc.grossVehicleWeight || "",
    unladen_weight: rc.unladen_weight || rc.unladenWeight || "",
    vehicle_category: rc.vehicle_category || rc.vehicleCategory || "",
    rc_standard_cap: rc.rc_standard_cap || rc.rcStandardCap || "",
    vehicle_cylinders_no:
      rc.vehicle_cylinders_no || rc.vehicleCylindersNo || "",
    vehicle_seat_capacity:
      rc.vehicle_seat_capacity || rc.vehicleSeatCapacity || "",
    vehicle_sleeper_capacity:
      rc.vehicle_sleeper_capacity ?? rc.vehicleSleeperCapacity ?? "",
    vehicle_standing_capacity:
      rc.vehicle_standing_capacity ?? rc.vehicleStandingCapacity ?? "",
    pucc_number: rc.pucc_number || rc.puccNumber || "",
    pucc_upto: rc.pucc_upto || rc.puccUpto || "",
    blacklist_status: rc.blacklist_status || rc.blacklistStatus || "",
    blacklist_details: rc.blacklist_details || rc.blacklistDetails || [],
    is_commercial: rc.is_commercial ?? rc.isCommercial ?? "",
    noc_details: rc.noc_details ?? rc.nocDetails ?? "",
    rto_code: rc.rto_code || rc.rtoCode || "",
  };
}

function normalizeRcLookupResponse(resJson) {
  if (!resJson || resJson.success === false) return resJson;

  const containerKeys = ["data", "result", "response", "vehicleDetails", "rc"];
  const rcObj = findNestedKey(resJson.data, containerKeys, (node) => {
    if (node.rcDetails && typeof node.rcDetails === "object") return node.rcDetails;
    if (node.rc_details && typeof node.rc_details === "object") return node.rc_details;
    if (node.reg_no || node.regNo || node.vehicleNumber || node.result_code === 103) return node;
    return undefined;
  });

  if (!rcObj) return resJson;

  const matchObj = findNestedKey(resJson.data, ["data", "result", "response"], (node) => {
    if (node.matchResult && typeof node.matchResult === "object") return node.matchResult;
    if (node.match_result && typeof node.match_result === "object") return node.match_result;
    return undefined;
  });

  const normalizedRc = normalizeRcDetailsFields(rcObj);

  return {
    ...resJson,
    data: {
      ...(typeof resJson.data === "object" && resJson.data !== null ? resJson.data : {}),
      rcDetails: normalizedRc,
      ...(matchObj ? { matchResult: matchObj } : {}),
    },
  };
}

function unwrapEncryptedNodeResponse(res) {
  if (res?.data?.code === "DAILY_LIMIT_EXCEEDED") {
    throw new Error(res.data.message || DAILY_LIMIT_FALLBACK_MSG);
  }

  if (res?.data?.encrypted && typeof res.data.data === "string") {
    const decrypted = decryptResponse(res.data.data);
    if (decrypted && typeof decrypted === "object") {
      if ("success" in decrypted) {
        const handled = handleNodeResponse({ data: decrypted });
        return { ...handled, data: unwrapNestedData(handled.data) };
      }
      if ("data" in decrypted && decrypted.data && typeof decrypted.data === "object") {
        return {
          success: true,
          message: decrypted.message || res.data.message || "Success",
          data: unwrapNestedData(decrypted.data),
          pagination: decrypted.meta || null,
        };
      }
    }
    return {
      success: true,
      message: res.data.message || "Success",
      data: unwrapNestedData(decrypted),
      pagination: null,
    };
  }

  const handled = handleNodeResponse(res);
  return { ...handled, data: unwrapNestedData(handled.data) };
}

/**
 * Fetch vehicle RC details from backend
 * @param {string} regNo - Vehicle registration number
 */
export const getRcLookup = async (regNo) => {
  try {
    const cleanRegNo = (regNo || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    const res = await axiosNodeInstance.post(ENDPOINT.rcLookup, {
      reg_no: cleanRegNo,
    });
    return normalizeRcLookupResponse(unwrapEncryptedNodeResponse(res));
  } catch (error) {
    handleLookupError(error);
  }
};

/**
 * Fetch vehicle E-Challan records from backend
 * @param {string} regNo - Vehicle registration number
 */
export const getEChallanLookup = async (regNo) => {
  try {
    const cleanRegNo = (regNo || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    const res = await axiosNodeInstance.post(ENDPOINT.echallanLookup, {
      reg_no: cleanRegNo,
    });
    return unwrapEncryptedNodeResponse(res);
  } catch (error) {
    handleLookupError(error);
  }
};

/**
 * Fetch vehicle resale valuation from backend (v2)
 * @param {{ regNo: string, kmsDriven: number }} params
 */
export const getVehicleValuation = async ({ regNo, kmsDriven }) => {
  try {
    const cleanRegNo = (regNo || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    const cleanKms = Number(String(kmsDriven || 0).replace(/[^0-9]/g, "")) || 0;
    const url = resolveValuationUrl(ENDPOINT.valuation, "../car-valuation/valuation/v2");
    const res = await axiosNodeInstance.post(url, {
      regNo: cleanRegNo,
      kmsDriven: cleanKms,
    });
    return unwrapEncryptedNodeResponse(res);
  } catch (error) {
    handleLookupError(error);
  }
};

/**
 * Fetch all car makers for manual valuation selection
 */
export const getValuationMakers = async () => {
  try {
    const url = resolveValuationUrl(ENDPOINT.valuationMakers, "../car-valuation/valuation/makers");
    const res = await axiosNodeInstance.get(url);
    return unwrapEncryptedNodeResponse(res);
  } catch (error) {
    handleLookupError(error);
  }
};

/**
 * Fetch car models for a given maker and year
 * @param {{ centralMakeId: number, year: number }} params
 */
export const getValuationModels = async ({ centralMakeId, year }) => {
  try {
    const url = resolveValuationUrl(ENDPOINT.valuationModels, "../car-valuation/valuation/models");
    const res = await axiosNodeInstance.get(url, {
      params: { centralMakeId, year },
    });
    return unwrapEncryptedNodeResponse(res);
  } catch (error) {
    handleLookupError(error);
  }
};

/**
 * Fetch car variants for a given model and year
 * @param {{ centralModelId: number, year: number }} params
 */
export const getValuationVariants = async ({ centralModelId, year }) => {
  try {
    const url = resolveValuationUrl(ENDPOINT.valuationVariants, "../car-valuation/valuation/variants");
    const res = await axiosNodeInstance.get(url, {
      params: { centralModelId, year },
    });
    return unwrapEncryptedNodeResponse(res);
  } catch (error) {
    handleLookupError(error);
  }
};

/**
 * Fetch final vehicle valuation using manually selected IDs & metadata
 * @param {object} params
 */
export const getManualVehicleValuation = async ({
  centralVariantId,
  year,
  ownerCount,
  kmsDriven,
  centralMakeId,
  centralModelId,
  make,
  modelName,
  variantName,
  fuelType,
  regNo,
}) => {
  try {
    const url = resolveValuationUrl(
      ENDPOINT.valuationManual,
      "../car-valuation/valuation/v2/manual",
    );
    const cleanRegNo = (regNo || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    const payload = {
      centralVariantId: Number(centralVariantId),
      year: Number(year),
      ownerCount: Math.max(1, Number(ownerCount) || 1),
      kmsDriven: Number(String(kmsDriven || 0).replace(/[^0-9]/g, "")) || 0,
      ...(centralMakeId ? { centralMakeId: Number(centralMakeId) } : {}),
      ...(centralModelId ? { centralModelId: Number(centralModelId) } : {}),
      ...(make ? { make } : {}),
      ...(modelName ? { modelName } : {}),
      ...(variantName ? { variantName } : {}),
      ...(fuelType ? { fuelType } : {}),
      ...(cleanRegNo ? { regNo: cleanRegNo } : {}),
    };
    const res = await axiosNodeInstance.post(url, payload);
    return unwrapEncryptedNodeResponse(res);
  } catch (error) {
    handleLookupError(error);
  }
};
