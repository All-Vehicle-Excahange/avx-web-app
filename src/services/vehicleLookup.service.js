import CryptoJS from "crypto-js";
import { axiosNodeInstance, handleNodeResponse } from "@/lib/axiosInstance";

const ENDPOINT = {
  rcLookup: "/rc-lookup",
  echallanLookup: "/echallan-lookup",
  valuation: `${(process.env.NEXT_PUBLIC_NODE_API_URL || "").replace(/\/lookup\/?$/, "")}/car-valuation/valuation/v2`,
};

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

  return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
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

  if (status === 429 || apiData?.code === "DAILY_LIMIT_EXCEEDED") {
    throw new Error(apiData?.message || DAILY_LIMIT_FALLBACK_MSG);
  }

  if (apiData?.message) {
    throw new Error(apiData.message);
  }

  throw error;
}

function unwrapEncryptedNodeResponse(res) {
  if (res?.data?.code === "DAILY_LIMIT_EXCEEDED") {
    throw new Error(res.data.message || DAILY_LIMIT_FALLBACK_MSG);
  }

  if (res?.data?.encrypted && typeof res.data.data === "string") {
    const decrypted = decryptResponse(res.data.data);
    if (decrypted && typeof decrypted === "object" && "success" in decrypted) {
      return handleNodeResponse({ data: decrypted });
    }
    return {
      success: true,
      message: res.data.message || "Success",
      data: decrypted,
      pagination: null,
    };
  }
  return handleNodeResponse(res);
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
    return unwrapEncryptedNodeResponse(res);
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
    const url = ENDPOINT.valuation.startsWith("http")
      ? ENDPOINT.valuation
      : "../car-valuation/valuation/v2";
    const res = await axiosNodeInstance.post(url, {
      regNo: cleanRegNo,
      kmsDriven: cleanKms,
    });
    return unwrapEncryptedNodeResponse(res);
  } catch (error) {
    handleLookupError(error);
  }
};
