const FUNNEL_SESSION_KEY = "avx_funnel_session_id";

function createSessionId() {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}_${Math.random().toString(36).slice(2)}`;
  }
}

/**
 * One funnel journey per browser tab.
 * Stored in sessionStorage so a new tab gets a new session_id,
 * while same-tab navigations keep the same journey.
 */
export function getFunnelSessionId() {
  if (typeof window === "undefined") return null;

  try {
    let sessionId = sessionStorage.getItem(FUNNEL_SESSION_KEY);
    if (sessionId) return sessionId;

    sessionId = createSessionId();
    sessionStorage.setItem(FUNNEL_SESSION_KEY, sessionId);
    return sessionId;
  } catch {
    return createSessionId();
  }
}

export default getFunnelSessionId;
