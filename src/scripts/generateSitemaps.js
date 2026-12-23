const fs = require("fs");
const path = require("path");

/**
 * Generate per-state city sitemaps directly from live SEO vehicle inventory.
 *
 * Only emits state sitemaps and city/state landing URLs that have >= 1 active
 * vehicle in live inventory (cars or two-wheelers). States with 0 vehicles are
 * never written, and any stale empty state XML files are removed.
 */

const BASE_URL = "https://www.reecomm.com";
const SEO_VEHICLES_API =
  "https://api.reecomm.online/api/v1/website/homefeed/vehicles/seo";
const OUTPUT_DIR = path.join(process.cwd(), "public", "sitemaps");

function slugifyPlace(name) {
  return String(name || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildUrlset(entries, lastmod) {
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  for (const { loc, changefreq, priority } of entries) {
    xml += `  <url>\n`;
    xml += `    <loc>${escapeXml(loc)}</loc>\n`;
    xml += `    <lastmod>${lastmod}</lastmod>\n`;
    xml += `    <changefreq>${changefreq}</changefreq>\n`;
    xml += `    <priority>${priority}</priority>\n`;
    xml += `  </url>\n`;
  }
  xml += `</urlset>\n`;
  return xml;
}

async function fetchAllLiveVehicles() {
  const vehicles = [];
  for (let pageNo = 1; pageNo <= 200; pageNo++) {
    const res = await fetch(`${SEO_VEHICLES_API}?pageNo=${pageNo}&size=100`);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} fetching page ${pageNo}`);
    }
    const json = await res.json();
    const batch = json?.data || [];
    if (!batch.length) break;
    vehicles.push(...batch);
    const totalPages = json?.pageResponse?.totalPages || 0;
    if (totalPages && pageNo >= totalPages) break;
  }
  return vehicles;
}

async function generateSitemaps() {
  console.log("Generating per-state sitemaps from live SEO vehicle inventory...");

  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const vehicles = await fetchAllLiveVehicles();
  console.log(`[generateSitemaps] Loaded ${vehicles.length} live vehicles`);

  // stateSlug -> Map<loc, { loc, changefreq, priority }>
  const byState = new Map();

  for (const v of vehicles) {
    const stateSlug = slugifyPlace(v.stateName || v.address?.state || "");
    if (!stateSlug) continue;

    const cityRaw = String(v.cityName || v.address?.city || "")
      .split(",")[0]
      .trim();
    const citySlug = slugifyPlace(cityRaw);
    const subType = String(v.vehicleSubType || "").toUpperCase();
    const isTwoWheeler =
      String(v.vehicleType || "").toUpperCase().includes("TWO") ||
      /BIKE|SCOOTER/.test(subType) ||
      subType === "CRUISER_AND_RETRO";
    // Ownership (src/lib/seoHubOwnership.js): state files list only the car state hub.
    // City hubs → geo-brands.xml; two-wheeler hubs → two-wheelers.xml.
    if (isTwoWheeler) continue;

    if (!byState.has(stateSlug)) {
      byState.set(stateSlug, new Map());
    }
    const urlMap = byState.get(stateSlug);

    const stateLoc = `${BASE_URL}/search/buy-used-cars-${stateSlug}`;
    if (!urlMap.has(stateLoc)) {
      urlMap.set(stateLoc, {
        loc: stateLoc,
        changefreq: "daily",
        priority: "0.9",
      });
    }
  }

  // Remove any old state sitemap files that no longer have inventory
  const existingFiles = fs
    .readdirSync(OUTPUT_DIR)
    .filter((f) => /^buy-used-cars-.*\.xml$/.test(f));

  const activeFiles = new Set();
  const now = new Date().toISOString();
  const sortedStates = [...byState.keys()].sort();

  for (const stateSlug of sortedStates) {
    const entries = [...byState.get(stateSlug).values()].sort((a, b) =>
      a.loc.localeCompare(b.loc),
    );
    if (entries.length === 0) continue;

    const fileName = `buy-used-cars-${stateSlug}.xml`;
    activeFiles.add(fileName);
    fs.writeFileSync(
      path.join(OUTPUT_DIR, fileName),
      buildUrlset(entries, now),
      "utf8",
    );
    console.log(`  → ${fileName} (${entries.length} URLs)`);
  }

  for (const oldFile of existingFiles) {
    if (!activeFiles.has(oldFile)) {
      fs.unlinkSync(path.join(OUTPUT_DIR, oldFile));
      console.log(`  ✕ removed empty/stale ${oldFile}`);
    }
  }

  console.log(
    `[generateSitemaps] Done: ${activeFiles.size} stocked state sitemaps written.`,
  );
}

generateSitemaps().catch((err) => {
  console.error("Fatal error during generation:", err);
  process.exit(1);
});
