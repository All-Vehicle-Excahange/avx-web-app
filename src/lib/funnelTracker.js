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
  "session_started",
  "landing_page_viewed",
  "homepage_viewed",
  "search_submitted",
  "search_results_viewed",
  "vehicle_detail_viewed",
  "inquiry_form_opened",
  "inquiry_form_abandoned",
  "inquiry_submitted",
  "page_left",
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
