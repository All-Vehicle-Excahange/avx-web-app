"use client";
import { useAuthStore } from "@/stores/useAuthStore";
import axios from "axios";
import toast from "react-hot-toast";
import { setupGuestUser } from "@/lib/guest.util";
import { getClientType } from "@/lib/clientType";

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
    "X-Client-Type": getClientType(),
  },
  withCredentials: true,
});

export const axiosNodeInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_NODE_API_URL,
  headers: {
    "Content-Type": "application/json",
    "X-Client-Type": getClientType(),
  },
  withCredentials: true,
});

axiosInstance.interceptors.request.use(
  async (config) => {
    config.headers = config.headers || {};
    config.headers["X-Client-Type"] = getClientType();

    try {
      const guestId = await setupGuestUser();

      if (guestId) {
        config.headers["X-Guest-Id"] = guestId;
      }
    } catch (err) {
      console.error("Failed to attach guestId:", err);
    }

    return config;
  },
  (error) => Promise.reject(error),
);

axiosNodeInstance.interceptors.request.use(
  async (config) => {
    config.headers = config.headers || {};
    config.headers["X-Client-Type"] = getClientType();

    const token = useAuthStore.getState().token;
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    try {
      const guestId = await setupGuestUser();
      if (guestId) {
        config.headers["X-Guest-Id"] = guestId;
      }
    } catch (err) {
      console.error("Failed to attach guestId to node instance:", err);
    }

    return config;
  },
  (error) => Promise.reject(error),
);

axiosNodeInstance.interceptors.response.use(
  async (response) => {
    const originalRequest = response.config;
    if (
      response.data?.code === "TOKEN_EXPIRED" &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      try {
        await refreshUserToken(true);
        const newToken = useAuthStore.getState().token;
        if (!newToken) {
          return response;
        }
        originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
        return axiosNodeInstance(originalRequest);
      } catch (err) {
        return Promise.reject(err);
      }
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const isTokenExpired =
      error.response?.status === 401 ||
      error.response?.data?.code === "TOKEN_EXPIRED";

    if (
      isTokenExpired &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      try {
        await refreshUserToken(true);
        const newToken = useAuthStore.getState().token;
        if (!newToken) {
          forceLogout();
          return Promise.reject(error);
        }
        originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
        return axiosNodeInstance(originalRequest);
      } catch (refreshError) {
        forceLogout();
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  },
);

// Tracks an in-flight refresh so multiple simultaneous 401s share one refresh call
let refreshPromise = null;

const forceLogout = () => {
  useAuthStore.getState().logout();

  let hasToken = false;
  if (typeof window !== "undefined") {
    hasToken =
      window.location.search?.includes("magicToken=") ||
      window.location.search?.includes("token=") ||
      window.location.pathname.includes("/link-expired");
  }

  if (!hasToken) {
    useAuthStore.getState().openLoginPopup({
      entry_context: "direct",
      trigger_action: "login_click",
      user_role_intent: "buyer",
    });
  }
  // Do NOT redirect — let the user stay on the current page with the login popup.
};

axiosInstance.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401) {
      // If a request opts out of token refresh, skip it
      if (originalRequest._skipRefresh) {
        return Promise.reject(error);
      }

      const { user, isLoggedIn } = useAuthStore.getState();

      let hasToken = false;
      if (typeof window !== "undefined") {
        hasToken =
          window.location.search?.includes("magicToken=") ||
          window.location.search?.includes("token=") ||
          window.location.pathname.includes("/link-expired");
      }

      // Not logged in — just reject silently; don't pop the login dialog.
      // BUT if it's a magic token URL, we want to attempt the refresh anyway!
      if (!isLoggedIn && !hasToken) {
        return Promise.reject(error);
      }

      // Already tried to retry this exact request — avoid an infinite loop.
      if (originalRequest._retry) {
        forceLogout();
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      try {
        // If a refresh is already in flight, wait for it instead of making a second call.
        if (!refreshPromise) {
          refreshPromise = axios
            .post(
              `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
              {},
              {
                withCredentials: true,
                headers: {
                  "X-Client-Type": getClientType(),
                },
              },
            )
            .then((res) => {
              refreshPromise = null;

              if (res.data?.data?.accessToken) {
                const currentUser = useAuthStore.getState().user || {};
                const newUserData = {
                  userMaster: {
                    ...currentUser,
                    ...(res.data.data.userMaster || {}),
                  },
                };
                useAuthStore
                  .getState()
                  .login(newUserData, res.data.data.accessToken);
              } else {
                 throw new Error("No access token in refresh response");
              }

              return res;
            })
            .catch((err) => {
              refreshPromise = null;
              throw err;
            });
        }

        await refreshPromise;

        // Retry the original request with the new token attached via the request interceptor.
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        forceLogout();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export const handleResponse = (response) => {
  const api = response.data;

  return {
    success: !api.error,
    message: api.message,
    data: api.data,
    pagination: api.pageResponse || api.data?.pageResponse || null,
    status: api.status,
    statusCode: api.statusCode,
    timestamp: api.timestamp,
  };
};

export const handleNodeResponse = (response) => {
  const api = response.data;

  return {
    success: api.success,
    message: api.message,
    data: api.data,
    pagination: api.meta || null,
    status: api.success ? "OK" : "ERROR",
    statusCode: api.statusCode,
    timestamp: api.timestamp || null,
  };
};

export const handleError = (error) => {
  const api = error?.response?.data;

  return {
    success: false,
    message: api?.message || "Something went wrong",
    data: api?.data || null,
    pagination: null,
    status: api?.status || "ERROR",
    statusCode: api?.statusCode || 500,
  };
};

export const showBackendError = (error) => {
  const api = error?.response?.data;

  if (!api) {
    toast.error("Something went wrong");
    return;
  }

  // If validation errors exist
  if (api?.data?.validationErrors) {
    const errors = api.data.validationErrors;

    // Show first error
    const firstMessage = Object.values(errors)[0];
    toast.error(firstMessage);
    return;
  }

  // Normal message
  toast.error(api?.message || "Request failed");
};

export const refreshUserToken = async (force = false) => {
  const { isLoggedIn } = useAuthStore.getState();
  if (!isLoggedIn && !force) return;

  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = axios
    .post(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
      {},
      {
        withCredentials: true,
        headers: {
          "X-Client-Type": getClientType(),
        },
      },
    )
    .then((res) => {
      refreshPromise = null;
      if (res.data?.data?.accessToken) {
        const currentUser = useAuthStore.getState().user || {};
        const newUserData = {
          userMaster: {
            ...currentUser,
            ...(res.data.data.userMaster || {}),
          },
        };
        useAuthStore.getState().login(newUserData, res.data.data.accessToken);
      }
      return res.data;
    })
    .catch((error) => {
      refreshPromise = null;
      console.error("Manual refresh failed", error);
      throw error;
    });

  return refreshPromise;
};

export default axiosInstance;
