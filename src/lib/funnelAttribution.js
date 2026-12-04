/** Same key Amplitude uses for first-touch UTMs. */
export const UTM_STORAGE_KEY = "amp_first_touch_utms";

function readStoredUtms() {
  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function captureUtmsFromLocation() {
  if (typeof window === "undefined") return null;

  try {
    const params = new URLSearchParams(window.location.search);
    const utms = {
      utm_source: params.get("utm_source") || undefined,
      utm_medium: params.get("utm_medium") || undefined,
      utm_campaign: params.get("utm_campaign") || undefined,
      utm_term: params.get("utm_term") || undefined,
      utm_content: params.get("utm_content") || undefined,
      gclid: params.get("gclid") || undefined,
      fbclid: params.get("fbclid") || undefined,
      landing_path: window.location.pathname || undefined,
      referrer: document.referrer || undefined,
    };

    const hasAny = Object.values(utms).some(Boolean);
    if (!hasAny) return null;

    localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(utms));
    return utms;
  } catch {
    return null;
  }
}

/**
 * First-touch attribution for funnel ingest.
 * Reuses Amplitude localStorage when present; otherwise captures once from URL.
 */
export function getFunnelAttribution() {
  const stored = readStoredUtms() || captureUtmsFromLocation();
  if (!stored) return null;

  return {
    utmSource: stored.utm_source || undefined,
    utmMedium: stored.utm_medium || undefined,
    utmCampaign: stored.utm_campaign || undefined,
    utmTerm: stored.utm_term || undefined,
    utmContent: stored.utm_content || undefined,
    landingPath: stored.landing_path || undefined,
    referrer: stored.referrer || undefined,
  };
}

export default getFunnelAttribution;
