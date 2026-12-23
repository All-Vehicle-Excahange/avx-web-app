import { MAKER_NAME_MAPPING } from "@/data/makers";

/**
 * Single source of truth for which sitemap owns each /search/* hub URL.
 *
 * Every hub URL appears in exactly one sitemap:
 *   brands.xml         → car brand hubs         /search/buy-used-{brand}-cars
 *   models.xml         → car model hubs         /search/buy-used-{brand}-{model}-cars
 *   geo-brands.xml     → car city hubs, brand×city, model×city, brand×state,
 *                        model×state, and national car category hubs
 *   two-wheelers.xml   → every two-wheeler hub  (brand, model, city, state, national)
 *   public/sitemaps/   → car state hub only     /search/buy-used-cars-{state}
 *   search-pages.xml   → leftovers that match none of the above
 *
 * Generators call ownerOfPath(url) and only emit URLs they own.
 */

export const OWNERS = {
  BRANDS: "brands",
  MODELS: "models",
  GEO: "geo-brands",
  TWO_WHEELERS: "two-wheelers",
  STATE: "state",
  SEARCH_PAGES: "search-pages",
};

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

/** Longest brand slugs first so "maruti-suzuki" wins over "maruti". */
const BRAND_SLUGS = Object.values(MAKER_NAME_MAPPING)
  .map(slugify)
  .filter(Boolean)
  .sort((a, b) => b.length - a.length);

/** All 36 state/UT slugs (matches src/scripts/generateSitemaps.js). */
const STATE_SLUGS = new Set(
  [
    "Andaman and Nicobar Islands",
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chandigarh",
    "Chhattisgarh",
    "Dadra and Nagar Haveli and Daman and Diu",
    "Delhi",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jammu and Kashmir",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Ladakh",
    "Lakshadweep",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Puducherry",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal",
  ].map(slugify),
);

/** National car category hubs (no place, no brand). Owned by geo-brands.xml. */
const NATIONAL_CAR_HUBS = new Set([
  "buy-used-cars",
  "buy-used-suv-cars",
  "buy-used-sedan-cars",
  "buy-used-hatchback-cars",
  "buy-used-petrol-cars",
  "buy-used-diesel-cars",
  "buy-used-cng-cars",
  "buy-used-cars-under-2-lakhs",
  "buy-used-cars-under-3-lakhs",
  "buy-used-cars-under-5-lakhs",
  "buy-used-cars-under-10-lakhs",
  "buy-used-cars-under-15-lakhs",
  "buy-used-cars-under-20-lakhs",
  "buy-used-cars-under-25-lakhs",
  "buy-used-cars-under-30-lakhs",
  "buy-used-cars-under-50-lakhs",
]);

/** Words that mean a segment is a body/fuel/budget filter, not a place. */
const NON_PLACE_TOKENS =
  /(under|above|petrol|diesel|cng|electric|suv|sedan|hatchback|luxury|wagon|mpv|manual|automatic|lakh|\d)/;

function brandOf(head) {
  for (const b of BRAND_SLUGS) {
    if (head === b || head.startsWith(`${b}-`)) return b;
  }
  return null;
}

function isPlace(segment) {
  return Boolean(segment) && !NON_PLACE_TOKENS.test(segment);
}

/**
 * Return the owning sitemap for a /search/... path (with or without the
 * leading "/search/" or "https://www.reecomm.com").
 */
export function ownerOfPath(pathOrUrl) {
  const s = String(pathOrUrl || "")
    .replace(/^https?:\/\/[^/]+/, "")
    .replace(/^\/search\//, "")
    .replace(/\/$/, "");

  if (!s.startsWith("buy-used-")) return OWNERS.SEARCH_PAGES;
  if (NATIONAL_CAR_HUBS.has(s)) return OWNERS.GEO;
  if (s.includes("two-wheelers")) return OWNERS.TWO_WHEELERS;

  // State hub: buy-used-cars-{state}
  if (s.startsWith("buy-used-cars-")) {
    const rest = s.slice("buy-used-cars-".length);
    if (STATE_SLUGS.has(rest)) return OWNERS.STATE;
    if (isPlace(rest)) return OWNERS.GEO; // city hub
    return OWNERS.SEARCH_PAGES;
  }

  const rest = s.slice("buy-used-".length); // e.g. toyota-cars, toyota-fortuner-cars-ahmedabad

  // brand-only or model-only: {head}-cars
  if (rest.endsWith("-cars") && !rest.includes("-cars-")) {
    const head = rest.slice(0, -"-cars".length);
    const brand = brandOf(head);
    if (brand && head === brand) return OWNERS.BRANDS;
    if (brand) return OWNERS.MODELS;
    return OWNERS.SEARCH_PAGES;
  }

  // brand×place or model×place: {head}-cars-{place}
  const idx = rest.indexOf("-cars-");
  if (idx > 0) {
    const head = rest.slice(0, idx);
    const place = rest.slice(idx + "-cars-".length);
    if (!brandOf(head)) return OWNERS.SEARCH_PAGES;
    if (STATE_SLUGS.has(place) || isPlace(place)) return OWNERS.GEO;
    return OWNERS.SEARCH_PAGES;
  }

  return OWNERS.SEARCH_PAGES;
}

/** True when the given generator is the owner of this URL. */
export function isOwnedBy(owner, pathOrUrl) {
  return ownerOfPath(pathOrUrl) === owner;
}
