import { axiosNodeInstance, handleNodeResponse } from "@/lib/axiosInstance";

const ENDPOINT = {
  rcLookup: "/rc-lookup",
  echallanLookup: "/echallan-lookup",
  popularMakers: "/popular-makers",
};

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
    return handleNodeResponse(res);
  } catch (error) {
    throw error;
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
    return handleNodeResponse(res);
  } catch (error) {
    throw error;
  }
};

/**
 * Fetch popular vehicle makers from backend
 */
export const getPopularMakers = async () => {
  try {
    const res = await axiosNodeInstance.get(ENDPOINT.popularMakers);
    return handleNodeResponse(res);
  } catch (error) {
    throw error;
  }
};
