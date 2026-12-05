/** Same key Amplitude uses for first-touch UTMs. */
export const UTM_STORAGE_KEY = "amp_first_touch_utms";

/**
 * Fill missing utm_source / utm_medium from click IDs and bare referrers.
 * Mutates and returns the same object.
 */
export function enrichAttributionFields(utms = {}) {
  const next = { ...utms };
  const source = (next.utm_source || "").trim();
  const medium = (next.utm_medium || "").trim();

  if (!source && next.gclid) {
    next.utm_source = "google";
    if (!medium) next.utm_medium = "cpc";
  } else if (!source && next.fbclid) {
    next.utm_source = "facebook";
    if (!medium) next.utm_medium = "paid";
  } else if (!source) {
    const ref = String(next.referrer || "").toLowerCase();
    if (!ref) {
      next.utm_source = "direct";
      if (!medium) next.utm_medium = "none";
    } else if (ref.includes("google.") || ref.includes("googleusercontent.")) {
      next.utm_source = "google";
      if (!medium) next.utm_medium = "organic";
    } else if (
      ref.includes("instagram.") ||
      ref.includes("l.instagram.") ||
      ref.includes("ig.me")
    ) {
      next.utm_source = "instagram";
      if (!medium) next.utm_medium = "social";
    } else if (
      ref.includes("facebook.") ||
      ref.includes("fb.") ||
      ref.includes("fbclid") ||
      ref.includes("m.facebook.")
    ) {
      next.utm_source = "facebook";
      if (!medium) next.utm_medium = "social";
    } else if (ref.includes("youtube.") || ref.includes("youtu.be")) {
      next.utm_source = "youtube";
      if (!medium) next.utm_medium = "social";
    } else {
      next.utm_source = "referral";
      if (!medium) next.utm_medium = "referral";
    }
  }

  return next;
}

function readStoredUtms() {
  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return null;
    return enrichAttributionFields(JSON.parse(raw));
  } catch {
    return null;
  }
}

function captureUtmsFromLocation() {
  if (typeof window === "undefined") return null;

  try {
    const params = new URLSearchParams(window.location.search);
    let utms = {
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

    utms = enrichAttributionFields(utms);

    // Always persist first-touch (including Direct) so later pages keep the channel.
    localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(utms));
    return utms;
  } catch {
    return null;
  }
}

/**
 * First-touch attribution for funnel ingest.
 * Reuses Amplitude localStorage when present; otherwise captures once from URL.
 * Always returns a channel when possible (Direct / Google / Instagram / …).
 */
export function getFunnelAttribution() {
  const stored = readStoredUtms() || captureUtmsFromLocation();
  if (!stored) {
    return {
      utmSource: "direct",
      utmMedium: "none",
    };
  }

  const enriched = enrichAttributionFields(stored);

  return {
    utmSource: enriched.utm_source || "direct",
    utmMedium: enriched.utm_medium || undefined,
    utmCampaign: enriched.utm_campaign || undefined,
    utmTerm: enriched.utm_term || undefined,
    utmContent: enriched.utm_content || undefined,
    landingPath: enriched.landing_path || undefined,
    referrer: enriched.referrer || undefined,
  };
}

export default getFunnelAttribution;
