import { getClientType } from "@/lib/clientType";
import { getFunnelAttribution } from "@/lib/funnelAttribution";
import { getFunnelSessionId } from "@/lib/funnelSession";
import { setupGuestUser } from "@/lib/guest.util";
import {
  postFunnelEvents,
  postFunnelEventsBeacon,
} from "@/services/funnel.service";
import { useAuthStore } from "@/stores/useAuthStore";

/** Must match backend FunnelEventName allowlist. */
const FUNNEL_EVENT_ALLOWLIST = new Set([
  // Session / navigation
  "session_started",
  "homepage_viewed",
  "page_left",
  // Marketplace browse
  "search_submitted",
  "search_results_viewed",
  "filter_applied",
  "vehicle_detail_viewed",
  "storefront_viewed",
  // Inquire
  "inquiry_login_required",
  "inquiry_initiated",
  "inquiry_form_opened",
  "inquiry_type_selected",
  "inquiry_form_abandoned",
  "inquiry_submitted",
  // Call / offer
  "call_initiated",
  "call_submitted",
  "make_offer_initiated",
  "make_offer_option_selected",
  "make_offer_submitted",
  // Inspection
  "inspection_started",
  "inspection_schedule_opened",
  "inspection_slot_selected",
  "inspection_payment_started",
  "inspection_payment_success",
  "inspection_payment_failed",
  "inspection_report_available",
  // Auth
  "wishlist_login_required",
  "login_started",
  "login_completed",
  "signup_completed",
  "otp_requested",
  "otp_submitted",
  "otp_verified",
  "otp_failed",
  "mobile_verification_started",
  "mobile_verification_completed",
  "mobile_verification_failed",
  "profile_setup_started",
  "profile_setup_completed",
  "preferences_started",
  "preferences_completed",
  // Consultant
  "become_consultant_page_viewed",
  "plan_selected",
  "subscription_payment_success",
  "seller_panel_accessed",
]);

const BLOCKED_PROPERTY_KEYS = new Set([
  "phone",
  "phonenumber",
  "mobile",
  "email",
  "otp",
  "password",
  "token",
  "accesstoken",
  "refreshtoken",
]);

const FLUSH_INTERVAL_MS = 2000;
const MAX_BATCH_SIZE = 50;

let queue = [];
let flushTimer = null;
let listenersBound = false;
let cachedGuestId = null;
let flushing = false;

function isBrowser() {
  return typeof window !== "undefined";
}

function ensureLifecycleListeners() {
  if (!isBrowser() || listenersBound) return;
  listenersBound = true;

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      flushFunnelEvents({ useBeacon: true });
    }
  });

  window.addEventListener("pagehide", () => {
    flushFunnelEvents({ useBeacon: true });
  });
}

function scheduleFlush() {
  if (flushTimer || !isBrowser()) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    flushFunnelEvents({ useBeacon: false });
  }, FLUSH_INTERVAL_MS);
}

function pickVehicleId(properties = {}) {
  const value =
    properties.vehicle_id ??
    properties.vehicleId ??
    properties.vehicleID ??
    null;
  return value != null && value !== "" ? String(value) : undefined;
}

function pickPagePath(properties = {}) {
  return (
    properties.path ||
    properties.pathname ||
    (isBrowser() ? window.location.pathname : undefined) ||
    undefined
  );
}

function sanitizeProperties(properties = {}) {
  const reserved = new Set([
    "vehicle_id",
    "vehicleId",
    "vehicleID",
    "path",
    "pathname",
    "consultation_id",
    "consultationId",
  ]);

  const cleaned = {};
  for (const [key, value] of Object.entries(properties)) {
    if (value === undefined || value === null) continue;
    if (reserved.has(key)) continue;

    const normalized = String(key).toLowerCase().replace(/_/g, "");
    if (BLOCKED_PROPERTY_KEYS.has(normalized)) continue;

    cleaned[key] = value;
  }

  return Object.keys(cleaned).length > 0 ? cleaned : undefined;
}

function toEventItem(eventName, properties = {}) {
  return {
    eventName,
    eventTime: new Date().toISOString(),
    pagePath: pickPagePath(properties),
    vehicleId: pickVehicleId(properties),
    consultationId:
      properties.consultation_id || properties.consultationId
        ? String(properties.consultation_id || properties.consultationId)
        : undefined,
    properties: sanitizeProperties(properties),
  };
}

async function resolveGuestId() {
  if (cachedGuestId) return cachedGuestId;
  try {
    cachedGuestId = await setupGuestUser();
  } catch {
    cachedGuestId = null;
  }
  return cachedGuestId;
}

function buildPayload(events) {
  const attribution = getFunnelAttribution();
  return {
    sessionId: getFunnelSessionId(),
    device: getClientType(),
    ...(attribution ? { attribution } : {}),
    events,
  };
}

/**
 * Enqueue an Amplitude-mirrored funnel event for DB ingest.
 * Fail-soft: never throws into product UI.
 */
export function enqueueFunnelEvent(eventName, properties = {}) {
  try {
    if (!isBrowser()) return;
    if (!eventName || !FUNNEL_EVENT_ALLOWLIST.has(eventName)) return;

    ensureLifecycleListeners();
    // Warm guest id early so unload flush already has it cached.
    resolveGuestId();

    queue.push(toEventItem(eventName, properties || {}));

    if (queue.length >= MAX_BATCH_SIZE) {
      flushFunnelEvents({ useBeacon: false });
      return;
    }

    scheduleFlush();
  } catch {
    // fail-soft
  }
}

/**
 * Flush queued events to website-service.
 */
export async function flushFunnelEvents({ useBeacon = false } = {}) {
  if (!isBrowser() || flushing) return;
  if (queue.length === 0) return;

  flushing = true;
  const batch = queue.splice(0, MAX_BATCH_SIZE);

  try {
    const payload = buildPayload(batch);
    if (!payload.sessionId || !payload.events?.length) return;

    if (useBeacon) {
      const guestId = cachedGuestId || (await resolveGuestId());
      const token = useAuthStore.getState()?.token || undefined;
      postFunnelEventsBeacon(payload, {
        guestId,
        device: payload.device,
        token,
      });
      return;
    }

    await resolveGuestId();
    await postFunnelEvents(payload);
  } catch {
    // Re-queue failed batch at the front (best-effort, cap size).
    queue = [...batch, ...queue].slice(0, MAX_BATCH_SIZE * 2);
  } finally {
    flushing = false;
    if (queue.length > 0) {
      scheduleFlush();
    }
  }
}

export function getFunnelQueueSizeForTests() {
  return queue.length;
}

export default enqueueFunnelEvent;
