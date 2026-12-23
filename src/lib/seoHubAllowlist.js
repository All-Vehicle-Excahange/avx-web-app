import indexableHubs from "@/data/indexableHubs.json";

/**
 * Verified-indexable /search/* hubs.
 *
 * `src/data/indexableHubs.json` is written by `npm run generate:indexable-hubs`,
 * which fetches each candidate hub and keeps only those that return 200 with
 * `index` (no noindex meta, no redirect). Sitemaps emit a /search/* URL only
 * when it is on this list.
 *
 * Pass `req` so the generator can request unfiltered candidates with
 * `?candidates=1`.
 */
const LISTED = new Set(indexableHubs);

function toPath(pathOrUrl) {
  return String(pathOrUrl || "")
    .replace(/^https?:\/\/[^/]+/, "")
    .replace(/\/$/, "");
}

export function isListedHub(pathOrUrl, req) {
  if (req?.query?.candidates === "1") return true;
  const p = toPath(pathOrUrl);
  if (!p.startsWith("/search/")) return true;
  return LISTED.has(p);
}
