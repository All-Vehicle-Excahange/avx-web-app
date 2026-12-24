const fs = require("fs");
const path = require("path");
const { generateVehicleSlug } = require("../lib/vehicleSlug");
const { getCdnImageUrl } = require("../lib/cdnImage.cjs");

/**
 * Generate per-state car sitemaps directly from live SEO vehicle inventory.
 *
 * Each state file lists the state hub plus every live car listing in that
 * state, with up to MAX_IMAGES_PER_VEHICLE <image:image> entries per listing.
 * States with 0 cars are never written, and stale state XML files are removed.
 */

const BASE_URL = "https://www.reecomm.com";
const SEO_VEHICLES_API =
  "https://api.reecomm.online/api/v1/website/homefeed/vehicles/seo";
const OUTPUT_DIR = path.join(process.cwd(), "public", "sitemaps");
const MAX_IMAGES_PER_VEHICLE = 3;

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

function collectImages(vehicle) {
  const images = [];
  const add = (url) => {
    if (url && typeof url === "string" && !images.includes(url)) images.push(url);
  };
  add(vehicle.thumbnailUrl);
  (vehicle.imageUrls || []).forEach(add);
  (vehicle.vehiclePhotos || []).forEach((img) =>
    add(typeof img === "string" ? img : img?.url || img?.photoUrl),
  );
  (vehicle.vehicleImages || []).forEach((img) =>
    add(typeof img === "string" ? img : img?.imageUrl || img?.url),
  );
  return images;
}

function buildVehicleEntry(vehicle, fallbackLastmod) {
  const city = String(vehicle.cityName || vehicle.address?.city || "")
    .split(",")[0]
    .trim();
  const fuel = String(vehicle.fuelType || "").replace(/_/g, " ");
  const title =
    `${vehicle.yearOfMfg || ""} ${vehicle.makerName || vehicle.makeName || ""} ${vehicle.modelName || ""} ${vehicle.variantName || ""}`
      .replace(/\s+/g, " ")
      .trim();
  const caption = [title, fuel, city ? `in ${city}` : "", "| Reecomm"]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  const images = collectImages(vehicle)
    .slice(0, MAX_IMAGES_PER_VEHICLE)
    .map((url) => getCdnImageUrl(url, { preset: "card" }) || url);

  return {
    loc: `${BASE_URL}/vehicle/details/${generateVehicleSlug(vehicle)}/${vehicle.id}`,
    lastmod: new Date(
      vehicle.updatedAt || vehicle.createdAt || fallbackLastmod,
    ).toISOString(),
    changefreq: "daily",
    priority: "0.8",
    images,
    title,
    caption,
  };
}

function buildUrlset(entries, fallbackLastmod) {
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n`;
  xml += `        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;
  for (const entry of entries) {
    xml += `  <url>\n`;
    xml += `    <loc>${escapeXml(entry.loc)}</loc>\n`;
    xml += `    <lastmod>${entry.lastmod || fallbackLastmod}</lastmod>\n`;
    xml += `    <changefreq>${entry.changefreq}</changefreq>\n`;
    xml += `    <priority>${entry.priority}</priority>\n`;
    for (const img of entry.images || []) {
      xml += `    <image:image>\n`;
      xml += `      <image:loc>${escapeXml(img)}</image:loc>\n`;
      xml += `      <image:title>${escapeXml(entry.title)}</image:title>\n`;
      xml += `      <image:caption>${escapeXml(entry.caption)}</image:caption>\n`;
      xml += `    </image:image>\n`;
    }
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

  const now = new Date().toISOString();

  // stateSlug -> Map<loc, entry>
  const byState = new Map();

  for (const v of vehicles) {
    const stateSlug = slugifyPlace(v.stateName || v.address?.state || "");
    if (!stateSlug) continue;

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
        lastmod: now,
        changefreq: "daily",
        priority: "0.9",
        isHub: true,
      });
    }

    if (v.id) {
      const entry = buildVehicleEntry(v, now);
      if (!urlMap.has(entry.loc)) urlMap.set(entry.loc, entry);
    }
  }

  // Remove any old state sitemap files that no longer have inventory
  const existingFiles = fs
    .readdirSync(OUTPUT_DIR)
    .filter((f) => /^buy-used-cars-.*\.xml$/.test(f));

  const activeFiles = new Set();
  const sortedStates = [...byState.keys()].sort();

  for (const stateSlug of sortedStates) {
    const entries = [...byState.get(stateSlug).values()].sort((a, b) => {
      if (a.isHub !== b.isHub) return a.isHub ? -1 : 1;
      return a.loc.localeCompare(b.loc);
    });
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
