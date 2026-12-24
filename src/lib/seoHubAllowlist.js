import indexableHubs from "@/data/indexableHubs.json";
import nonIndexableHubs from "@/data/nonIndexableHubs.json";

/**
 * Verified /search/* hub lists, written by `npm run generate:indexable-hubs`,
 * which fetches each candidate hub and checks for 200 + `index` (no noindex
 * meta, no redirect).
 *
 * - indexableHubs.json: hubs that passed. Fixed hub sitemaps (brands, models,
 *   geo-brands, two-wheelers) list a /search/* URL only if it is here.
 * - nonIndexableHubs.json: hubs that failed. search-pages.xml builds its filter
 *   combos from live inventory, so new combos appear without a rerun; it only
 *   skips combos already known to fail.
 *
 * Pass `req` so the generator can request unfiltered candidates with
 * `?candidates=1`.
 */
const LISTED = new Set(indexableHubs);
const DENIED = new Set(nonIndexableHubs);

function toPath(pathOrUrl) {
  return String(pathOrUrl || "")
    .replace(/^https?:\/\/[^/]+/, "")
    .replace(/\/$/, "");
}

function wantsCandidates(req) {
  return req?.query?.candidates === "1";
}

export function isListedHub(pathOrUrl, req) {
  if (wantsCandidates(req)) return true;
  const p = toPath(pathOrUrl);
  if (!p.startsWith("/search/")) return true;
  return LISTED.has(p);
}

export function isKnownNonIndexable(pathOrUrl, req) {
  if (wantsCandidates(req)) return false;
  return DENIED.has(toPath(pathOrUrl));
}
