import axiosInstance, { handleResponse } from "@/lib/axiosInstance";

const ENDPOINT = {
  getInspectionByVehicleId: "/vehicle/inspection/active",
  createInpection: "/vehicle/inspection/request",
  complateInspectionPayment:
    "/vehicle/inspection/inspection-payments/create-order",
  completeInspectionPaymentWithWallet:
    "/vehicle/inspection/inspection-payments/wallet-payment",
  getInspectionSnapShot:
    "/consultation/dashboard/inspection/performance-snapshot",
  getVehiclesRequiringAttention:
    "/consultation/dashboard/inspection/vehicles-requiring-attention",
  getRequestedFromBuyers:
    "/consultation/dashboard/inspection/requested-from-buyers",
  getScoreBreakdown: "/consultation/dashboard/inspection/score-breakdown",
  getReportHistory: "/consultation/dashboard/inspection/report-history",
  getAllRequestedInspection: "/vehicle/inspection/requested",
  getAllInsprectionRequest: "/vehicle/inspection/owner/pending",
  acceptInspectionRequest: "/vehicle/inspection/owner/request",
  rejectInspectionRequest: "/vehicle/inspection/owner/request",
  getInspectionPriceAndCount: "/tier/owner/inspction-price",
  getInspectionPricForBuyer: "/tier/buyer/inspction-price",
  getInspectionRefundStatus: "/vehicle/inspection",
  payByWallet: "/vehicle/inspection/inspection-payments/pay-with-wallet",
  generateInspectionCoupon: "/vehicle/inspection/coupon/generate",
};

export const getInspectionByVehicleId = async (vehicleId) => {
  try {
    const res = await axiosInstance.get(
      `${ENDPOINT.getInspectionByVehicleId}/${vehicleId}`,
    );
    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const createInpection = async (vehicleId, data) => {
  try {
    const res = await axiosInstance.post(
      `${ENDPOINT.createInpection}/${vehicleId}`,
      data,
    );
    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const complateInspectionPayment = async (requestId, couponCode) => {
  try {
    const res = await axiosInstance.post(
      `${ENDPOINT.complateInspectionPayment}/${requestId}`,
      null,
      couponCode ? { params: { couponCode } } : undefined
    );
    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const completeInspectionPaymentWithWallet = async (requestId) => {
  try {
    const res = await axiosInstance.post(
      `${ENDPOINT.completeInspectionPaymentWithWallet}/${requestId}`,
    );
    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const getInspectionSnapShot = async () => {
  try {
    const res = await axiosInstance.get(ENDPOINT.getInspectionSnapShot);
    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const getVehiclesRequiringAttention = async () => {
  try {
    const res = await axiosInstance.get(ENDPOINT.getVehiclesRequiringAttention);
    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const getRequestedFromBuyers = async () => {
  try {
    const res = await axiosInstance.get(ENDPOINT.getRequestedFromBuyers);
    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const getScoreBreakdown = async (payload) => {
  try {
    const params = {};

    if (payload?.pageNo !== undefined) {
      params.pageNo = payload.pageNo;
    }
    if (payload?.pageSize !== undefined) {
      params.size = payload.pageSize;
    }

    const res = await axiosInstance.get(ENDPOINT.getScoreBreakdown, {
      params,
    });

    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const getReportHistory = async (payload) => {
  try {
    const params = {};

    if (payload?.overallRiskLevel) {
      params.overallRiskLevel = payload.overallRiskLevel;
    }

    if (payload?.daysRange) {
      params.daysRange = payload.daysRange;
    }

    if (payload?.pageNo !== undefined) {
      params.page = payload.pageNo;

    }
    if (payload?.pageSize !== undefined) {
      params.size = payload.pageSize;
    }

    const res = await axiosInstance.get(ENDPOINT.getReportHistory, {
      params,
    });

    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const getAllRequestedInspection = async (payload) => {
  try {
    const params = {};

    if (payload?.pageNo !== undefined) {
      params.pageNo = payload.pageNo;
    }
    if (payload?.pageSize !== undefined) {
      params.size = payload.pageSize;
    }

    const res = await axiosInstance.get(ENDPOINT.getAllRequestedInspection, {
      params,
    });

    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const getAllInsprectionRequest = async (payload) => {
  try {
    const params = {};

    if (payload?.pageNo !== undefined) {
      params.pageNo = payload.pageNo;
    }
    if (payload?.pageSize !== undefined) {
      params.size = payload.pageSize;
    }

    const res = await axiosInstance.get(ENDPOINT.getAllInsprectionRequest, {
      params,
    });

    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const acceptInspectionRequest = async (requestId) => {
  try {
    const res = await axiosInstance.put(
      `${ENDPOINT.acceptInspectionRequest}/${requestId}/accept`,
    );
    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const rejectInspectionRequest = async (requestId) => {
  try {
    const res = await axiosInstance.put(
      `${ENDPOINT.rejectInspectionRequest}/${requestId}/reject`,
    );
    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const getInspectionPriceAndCount = async (vehicleId) => {
  try {
    const res = await axiosInstance.get(
      `${ENDPOINT.getInspectionPriceAndCount}/${vehicleId}`,
    );
    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const getInspectionPricForBuyer = async (vehicleId, couponCode) => {
  try {
    const res = await axiosInstance.get(
      `${ENDPOINT.getInspectionPricForBuyer}/${vehicleId}`,
      couponCode ? { params: { couponCode } } : undefined
    );
    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const getInspectionRefundStatus = async (requestId) => {
  try {
    const res = await axiosInstance.get(
      `${ENDPOINT.getInspectionRefundStatus}/${requestId}/refund-status`,
    );
    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const payByWallet = async (requestId) => {
  try {
    const res = await axiosInstance.post(
      `${ENDPOINT.payByWallet}/${requestId}`,
    );
    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};

export const generateInspectionCoupon = async () => {
  try {
    const res = await axiosInstance.post(ENDPOINT.generateInspectionCoupon);
    return handleResponse(res);
  } catch (error) {
    throw error;
  }
};
