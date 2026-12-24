const fs = require("fs");
const path = require("path");

/**
 * Build src/data/indexableHubs.json: the /search/* hubs that are safe to list
 * in sitemaps. A hub is kept only if its live page returns 200, has no
 * noindex robots meta, and does not redirect. Hubs that fail go to
 * src/data/nonIndexableHubs.json, which search-pages.xml uses to skip them.
 *
 * Usage:
 *   node src/scripts/generateIndexableHubs.js                  (localhost:3000)
 *   node src/scripts/generateIndexableHubs.js --base=https://www.reecomm.com
 *
 * Candidates come from the sitemap routes with ?candidates=1 (unfiltered)
 * plus the existing public/sitemaps/buy-used-cars-*.xml state files.
 */

const BASE = (
  process.argv.find((a) => a.startsWith("--base=")) || "--base=http://localhost:3000"
).slice("--base=".length);
const CONCURRENCY = 12;
const ENDPOINTS = ["brands", "models", "geo-brands", "two-wheelers", "search-pages"];
const OUT_FILE = path.join(process.cwd(), "src", "data", "indexableHubs.json");
const DENY_FILE = path.join(process.cwd(), "src", "data", "nonIndexableHubs.json");
const STATE_DIR = path.join(process.cwd(), "public", "sitemaps");

const LOC_RE = /<loc>https?:\/\/[^/<]+(\/[^<]*)<\/loc>/g;

function decodeXml(s) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

async function collectCandidates() {
  const set = new Set();
  const add = (xml) => {
    for (const m of xml.matchAll(LOC_RE)) {
      const p = decodeXml(m[1]).replace(/\/$/, "");
      if (p.startsWith("/search/")) set.add(p);
    }
  };
  for (const ep of ENDPOINTS) {
    const r = await fetch(`${BASE}/api/sitemap/${ep}.xml?candidates=1`);
    if (!r.ok) throw new Error(`${ep}.xml returned ${r.status}`);
    add(await r.text());
  }
  if (fs.existsSync(STATE_DIR)) {
    for (const f of fs.readdirSync(STATE_DIR)) {
      if (!/^buy-used-cars-.*\.xml$/.test(f)) continue;
      add(fs.readFileSync(path.join(STATE_DIR, f), "utf8"));
    }
  }
  return [...set].sort();
}

async function checkHub(p) {
  try {
    const r = await fetch(BASE + p, { redirect: "manual" });
    if (r.status !== 200) return `status-${r.status}`;
    const html = await r.text();
    const robots = (html.match(/<meta name="robots" content="([^"]+)"/) || [])[1] || "";
    return /noindex/i.test(robots) ? "noindex" : "ok";
  } catch {
    return "error";
  }
}

(async () => {
  const candidates = await collectCandidates();
  console.log(`Checking ${candidates.length} candidate hubs against ${BASE} ...`);

  const results = new Map();
  let next = 0;
  async function worker() {
    while (next < candidates.length) {
      const p = candidates[next++];
      results.set(p, await checkHub(p));
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  const kept = candidates.filter((p) => results.get(p) === "ok");
  const dropped = candidates.filter((p) => results.get(p) !== "ok");

  fs.writeFileSync(OUT_FILE, JSON.stringify(kept, null, 2) + "\n");
  fs.writeFileSync(DENY_FILE, JSON.stringify(dropped, null, 2) + "\n");

  const tally = {};
  for (const p of dropped) tally[results.get(p)] = (tally[results.get(p)] || 0) + 1;
  console.log(`Kept ${kept.length} indexable hubs, dropped ${dropped.length}`);
  if (Object.keys(tally).length) console.log("Dropped by reason:", tally);
  console.log(
    `Wrote ${path.relative(process.cwd(), OUT_FILE)} and ${path.relative(process.cwd(), DENY_FILE)}`,
  );
})().catch((err) => {
  console.error("generateIndexableHubs failed:", err.message);
  process.exit(1);
});
