const fs = require("fs");
const path = require("path");

/**
 * Generate per-state city sitemaps with allowlist filtering.
 *
 * Only emits stocked place landings that appear in public/seo_sitemap_slugs.json
 * as pure city/state hubs (buy-used-cars-{place} / buy-used-two-wheelers-{place}).
 * Brand×model×city URLs stay in /api/sitemap/{brands,models,geo-brands,search-pages}.
 *
 * Avoids reintroducing thousands of empty doorway city URLs (AdSense thin-crawl).
 */

const statesData = {
  data: [
    { id: 4023, name: "Andaman and Nicobar Islands" },
    { id: 4017, name: "Andhra Pradesh" },
    { id: 4024, name: "Arunachal Pradesh" },
    { id: 4027, name: "Assam" },
    { id: 4037, name: "Bihar" },
    { id: 4031, name: "Chandigarh" },
    { id: 4040, name: "Chhattisgarh" },
    { id: 4033, name: "Dadra and Nagar Haveli and Daman and Diu" },
    { id: 4021, name: "Delhi" },
    { id: 4009, name: "Goa" },
    { id: 4030, name: "Gujarat" },
    { id: 4007, name: "Haryana" },
    { id: 4020, name: "Himachal Pradesh" },
    { id: 4029, name: "Jammu and Kashmir" },
    { id: 4025, name: "Jharkhand" },
    { id: 4026, name: "Karnataka" },
    { id: 4028, name: "Kerala" },
    { id: 4852, name: "Ladakh" },
    { id: 4019, name: "Lakshadweep" },
    { id: 4039, name: "Madhya Pradesh" },
    { id: 4008, name: "Maharashtra" },
    { id: 4010, name: "Manipur" },
    { id: 4006, name: "Meghalaya" },
    { id: 4036, name: "Mizoram" },
    { id: 4018, name: "Nagaland" },
    { id: 4013, name: "Odisha" },
    { id: 4011, name: "Puducherry" },
    { id: 4015, name: "Punjab" },
    { id: 4014, name: "Rajasthan" },
    { id: 4034, name: "Sikkim" },
    { id: 4035, name: "Tamil Nadu" },
    { id: 4012, name: "Telangana" },
    { id: 4038, name: "Tripura" },
    { id: 4022, name: "Uttar Pradesh" },
    { id: 4016, name: "Uttarakhand" },
    { id: 4853, name: "West Bengal" },
  ],
};

const BASE_URL = "https://www.reecomm.com";
const CITY_API_ENDPOINT =
  "https://api.reecomm.online/api/v1/website/util/address/cities";
const OUTPUT_DIR = path.join(process.cwd(), "public", "sitemaps");
const ALLOWLIST_PATH = path.join(
  process.cwd(),
  "public",
  "seo_sitemap_slugs.json",
);

/** Non-place hubs that match buy-used-cars-* but are not city/state landings. */
const NON_PLACE_SUFFIX =
  /^(under-|petrol-|diesel-|cng-|electric-|suv-|sedan-|hatchback-|inspected-)/;

/**
 * Pure place landing: buy-used-cars-{place} or buy-used-two-wheelers-{place}
 * (not brand/model/fuel/price hubs).
 */
function isPlaceLandingSlug(slug) {
  const m = String(slug || "").match(
    /^buy-used-(cars|two-wheelers)-([a-z0-9-]+)$/,
  );
  if (!m) return false;
  const place = m[2];
  if (!place || NON_PLACE_SUFFIX.test(place)) return false;
  return true;
}

function loadAllowlistedPlaceSlugs() {
  if (!fs.existsSync(ALLOWLIST_PATH)) {
    console.warn(
      `[generateSitemaps] Missing ${ALLOWLIST_PATH} — refusing to emit unfiltered city URLs.`,
    );
    return new Set();
  }
  let data;
  try {
    data = JSON.parse(fs.readFileSync(ALLOWLIST_PATH, "utf8"));
  } catch (err) {
    console.warn(
      `[generateSitemaps] Failed to parse allowlist: ${err.message}`,
    );
    return new Set();
  }
  const slugs = Array.isArray(data?.slugs) ? data.slugs : [];
  if (slugs.length < 50) {
    console.warn(
      `[generateSitemaps] Allowlist too small (${slugs.length}) — refusing unfiltered emit.`,
    );
    return new Set();
  }
  const place = slugs.filter(isPlaceLandingSlug);
  console.log(
    `[generateSitemaps] Allowlisted place landings: ${place.length} of ${slugs.length} slugs`,
  );
  return new Set(place);
}

function slugifyPlace(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]/g, "");
}

function urlEntry(loc, changefreq, priority) {
  return [
    "  <url>",
    `    <loc>${loc}</loc>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    "  </url>",
  ].join("\n");
}

function buildUrlset(entries) {
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...entries,
    `</urlset>`,
    "",
  ].join("\n");
}

/**
 * Offline filter: rewrite existing state XMLs against the allowlist
 * (no city API needed). Used when --filter-existing is passed or as fallback.
 */
function filterExistingStateSitemaps(allowed) {
  if (!fs.existsSync(OUTPUT_DIR)) {
    console.warn(`[generateSitemaps] No ${OUTPUT_DIR}`);
    return;
  }
  const files = fs
    .readdirSync(OUTPUT_DIR)
    .filter((f) => f.startsWith("buy-used-cars-") && f.endsWith(".xml"));

  let totalIn = 0;
  let totalOut = 0;

  for (const file of files) {
    const filePath = path.join(OUTPUT_DIR, file);
    const xml = fs.readFileSync(filePath, "utf8");
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    totalIn += locs.length;

    const entries = [];
    for (const loc of locs) {
      const slug = loc.replace(/^https?:\/\/[^/]+\/search\//, "");
      if (!allowed.has(slug)) continue;
      const isTwoWheeler = slug.startsWith("buy-used-two-wheelers-");
      const isStateFileHub = file.replace(/^buy-used-cars-|\.xml$/g, "");
      const place = slug.replace(/^buy-used-(cars|two-wheelers)-/, "");
      const isStateLevel = place === isStateFileHub;
      entries.push(
        urlEntry(
          loc,
          "daily",
          isTwoWheeler ? (isStateLevel ? "0.85" : "0.75") : isStateLevel ? "0.9" : "0.8",
        ),
      );
    }
    totalOut += entries.length;
    fs.writeFileSync(filePath, buildUrlset(entries), "utf8");
    console.log(
      `[generateSitemaps] ${file}: ${locs.length} → ${entries.length} URLs`,
    );
  }

  console.log(
    `[generateSitemaps] Filtered existing: ${totalIn} → ${totalOut} place URLs`,
  );
}

async function generateFromApi(allowed) {
  if (allowed.size === 0) {
    console.warn(
      "[generateSitemaps] Empty allowlist — writing empty state urlsets only.",
    );
  }

  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  let emitted = 0;

  for (const state of statesData.data) {
    const stateSlug = slugifyPlace(state.name);
    console.log(`Processing ${state.name}...`);

    try {
      const response = await fetch(`${CITY_API_ENDPOINT}/${state.id}`);
      if (!response.ok) {
        console.error(`Error: Could not fetch cities for ${state.name}`);
        continue;
      }

      const result = await response.json();
      const cities = result.data || [];
      const entries = [];

      const stateCars = `buy-used-cars-${stateSlug}`;
      const stateTw = `buy-used-two-wheelers-${stateSlug}`;
      if (allowed.has(stateCars)) {
        entries.push(
          urlEntry(`${BASE_URL}/search/${stateCars}`, "daily", "0.9"),
        );
      }
      if (allowed.has(stateTw)) {
        entries.push(
          urlEntry(`${BASE_URL}/search/${stateTw}`, "daily", "0.85"),
        );
      }

      for (const city of cities) {
        const citySlug = slugifyPlace(city.name);
        const cars = `buy-used-cars-${citySlug}`;
        const tw = `buy-used-two-wheelers-${citySlug}`;
        if (allowed.has(cars)) {
          entries.push(urlEntry(`${BASE_URL}/search/${cars}`, "daily", "0.8"));
        }
        if (allowed.has(tw)) {
          entries.push(urlEntry(`${BASE_URL}/search/${tw}`, "daily", "0.75"));
        }
      }

      emitted += entries.length;
      const filePath = path.join(OUTPUT_DIR, `buy-used-cars-${stateSlug}.xml`);
      fs.writeFileSync(filePath, buildUrlset(entries), "utf8");
      console.log(
        `  → buy-used-cars-${stateSlug}.xml (${entries.length} allowlisted URLs)`,
      );
    } catch (err) {
      console.error(`Failed to process ${state.name}:`, err.message);
    }
  }

  console.log(`[generateSitemaps] API pass emitted ${emitted} URLs total`);
}

async function generateSitemaps() {
  console.log("Starting allowlist-filtered state sitemap generation...");
  const allowed = loadAllowlistedPlaceSlugs();

  const args = process.argv.slice(2);
  const filterExisting =
    args.includes("--filter-existing") || args.includes("--offline");

  if (filterExisting || allowed.size === 0) {
    if (allowed.size === 0) {
      console.warn(
        "[generateSitemaps] No allowlisted place slugs — filtering existing files to empty urlsets.",
      );
    }
    filterExistingStateSitemaps(allowed);
    return;
  }

  // Prefer API rebuild when network works; fall back to offline filter.
  try {
    await generateFromApi(allowed);
  } catch (err) {
    console.warn(
      `[generateSitemaps] API generation failed (${err.message}); falling back to --filter-existing`,
    );
    filterExistingStateSitemaps(allowed);
  }
}

generateSitemaps()
  .then(() => console.log("Sitemap generation completed!"))
  .catch((err) => console.error("Fatal error during generation:", err));
