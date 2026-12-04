import axiosInstance from "@/lib/axiosInstance";

const ENDPOINT = {
  funnelEvents: "/analytics/funnel/events",
};

/**
 * Timed / foreground flush via axios (attaches X-Guest-Id + cookies).
 */
export async function postFunnelEvents(payload) {
  const res = await axiosInstance.post(ENDPOINT.funnelEvents, payload, {
    _skipRefresh: true,
  });
  return res?.data;
}

export function getFunnelEventsUrl() {
  const base = process.env.NEXT_PUBLIC_API_URL || "/api/v1/website";
  return `${base.replace(/\/$/, "")}${ENDPOINT.funnelEvents}`;
}

/**
 * Unload-safe flush. Uses fetch keepalive so custom headers (X-Guest-Id) work.
 * sendBeacon cannot set X-Guest-Id reliably.
 */
export function postFunnelEventsBeacon(payload, { guestId, device, token } = {}) {
  if (typeof window === "undefined") return false;

  const headers = {
    "Content-Type": "application/json",
    "X-Client-Type": device || "WEB-DESKTOP",
  };

  if (guestId) {
    headers["X-Guest-Id"] = guestId;
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const body = JSON.stringify(payload);
    fetch(getFunnelEventsUrl(), {
      method: "POST",
      headers,
      body,
      credentials: "include",
      keepalive: true,
    }).catch(() => {
      // fail-soft
    });
    return true;
  } catch {
    return false;
  }
}

export default postFunnelEvents;
