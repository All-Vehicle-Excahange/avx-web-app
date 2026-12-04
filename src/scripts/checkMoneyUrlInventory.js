/**
 * Inventory gate for SEO/AEO content — report which money URLs are allowlisted
 * (stocked) before shipping blogs or sitemap pushes.
 *
 * Usage: node src/scripts/checkMoneyUrlInventory.js
 * Exit 0 always (report only). CI can parse JSON with --json.
 */

const fs = require("fs");
const path = require("path");

const ALLOWLIST_PATH = path.join(
  process.cwd(),
  "public",
  "seo_sitemap_slugs.json",
);

/** Candidates from the 90-day growth plan (Gujarat + Delhi + Hilux). */
const CANDIDATES = [
  {
    slug: "buy-used-toyota-fortuner-cars-ahmedabad",
    label: "Fortuner × Ahmedabad",
    priority: "P0",
  },
  {
    slug: "buy-used-toyota-cars-ahmedabad",
    label: "Toyota × Ahmedabad",
    priority: "P0",
  },
  {
    slug: "buy-used-hyundai-creta-cars-ahmedabad",
    label: "Creta × Ahmedabad",
    priority: "P0",
  },
  {
    slug: "buy-used-hyundai-cars-ahmedabad",
    label: "Hyundai × Ahmedabad (Creta fallback hub)",
    priority: "P0",
  },
  {
    slug: "buy-used-hyundai-creta-cars",
    label: "Creta national",
    priority: "P0",
  },
  {
    slug: "buy-used-maruti-suzuki-ertiga-cars-ahmedabad",
    label: "Ertiga × Ahmedabad",
    priority: "P0",
  },
  {
    slug: "buy-used-maruti-suzuki-cars-ahmedabad",
    label: "Maruti × Ahmedabad (Ertiga fallback hub)",
    priority: "P0",
  },
  {
    slug: "buy-used-cars-ahmedabad",
    label: "Cars Ahmedabad",
    priority: "P0",
  },
  {
    slug: "buy-used-hyundai-creta-cars-palanpur",
    label: "Creta × Palanpur",
    priority: "P0",
  },
  {
    slug: "buy-used-toyota-hilux-cars",
    label: "Hilux national",
    priority: "P1",
  },
  {
    slug: "buy-used-toyota-hilux-cars-ahmedabad",
    label: "Hilux × Ahmedabad",
    priority: "P1",
  },
  {
    slug: "buy-used-toyota-hilux-cars-gujarat",
    label: "Hilux × Gujarat",
    priority: "P1",
  },
  {
    slug: "buy-used-cars-delhi",
    label: "Cars Delhi",
    priority: "P1",
  },
  {
    slug: "buy-used-hyundai-cars-delhi",
    label: "Hyundai × Delhi",
    priority: "P1",
  },
  {
    slug: "buy-used-toyota-cars-delhi",
    label: "Toyota × Delhi",
    priority: "P1",
  },
  {
    slug: "buy-used-maruti-suzuki-cars-delhi",
    label: "Maruti × Delhi",
    priority: "P1",
  },
];

function loadAllowlist() {
  if (!fs.existsSync(ALLOWLIST_PATH)) {
    console.error(`Missing ${ALLOWLIST_PATH}`);
    return { generatedAt: null, slugs: [] };
  }
  try {
    return JSON.parse(fs.readFileSync(ALLOWLIST_PATH, "utf8"));
  } catch (err) {
    console.error(`Failed to parse allowlist: ${err.message}`);
    return { generatedAt: null, slugs: [] };
  }
}

function main() {
  const wantJson = process.argv.includes("--json");
  const data = loadAllowlist();
  const set = new Set(Array.isArray(data.slugs) ? data.slugs : []);

  const rows = CANDIDATES.map((c) => {
    const green = set.has(c.slug);
    return {
      ...c,
      status: green ? "green" : "red",
      moneyUrl: `/search/${c.slug}`,
      contentAllowed: green,
    };
  });

  if (wantJson) {
    console.log(
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          allowlistGeneratedAt: data.generatedAt || null,
          allowlistCount: set.size,
          results: rows,
        },
        null,
        2,
      ),
    );
    return;
  }

  console.log("Money URL inventory gate (allowlist = typically ≥3 live listings)");
  console.log(`Allowlist: ${set.size} slugs @ ${data.generatedAt || "unknown"}`);
  console.log("");
  for (const r of rows) {
    const mark = r.status === "green" ? "GREEN" : "RED  ";
    console.log(`${mark}  [${r.priority}] ${r.label}`);
    console.log(`       ${r.moneyUrl}`);
  }
  const green = rows.filter((r) => r.status === "green").length;
  const red = rows.length - green;
  console.log("");
  console.log(`Summary: ${green} green (ship content OK) · ${red} red (stock first)`);
  console.log("Rule: do not publish guides or force-sitemap red URLs.");
}

main();
