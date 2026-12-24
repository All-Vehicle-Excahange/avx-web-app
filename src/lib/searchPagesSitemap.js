import fs from "fs";
import path from "path";
import { isOwnedBy, OWNERS } from "@/lib/seoHubOwnership";
import { isKnownNonIndexable, isListedHub } from "@/lib/seoHubAllowlist";
import { buildSearchFilterHubs } from "@/lib/searchFilterHubs";
import { getSeoVehicles, getSeoVehicleCount } from "@/services/seo.service";
import { getCdnImageUrl } from "@/lib/cdnImage";

export const BASE_URL = "https://www.reecomm.com";
export const URLS_PER_SITEMAP = 4500;
const MAX_INVENTORY_PAGES = 200;
const INVENTORY_PAGE_SIZE = 100;

function escapeXml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function fetchLiveVehicles() {
  const total = await getSeoVehicleCount();
  const pages = Math.min(
    MAX_INVENTORY_PAGES,
    Math.max(1, Math.ceil(total / INVENTORY_PAGE_SIZE)),
  );
  const vehicles = [];
  for (let page = 1; page <= pages; page++) {
    const { data } = await getSeoVehicles(page, INVENTORY_PAGE_SIZE);
    if (!data?.length) break;
    vehicles.push(...data);
  }
  return vehicles;
}

/**
 * All search-pages.xml entries: live-inventory filter combos
 * (src/lib/searchFilterHubs.js) plus verified leftovers from search_index.json.
 */
export async function loadSearchPageEntries(req) {
  const entries = new Map();
  try {
    const vehicles = await fetchLiveVehicles();
    for (const hub of buildSearchFilterHubs(vehicles)) {
      if (isKnownNonIndexable(hub.path, req)) continue;
      entries.set(hub.path, hub);
    }
  } catch (err) {
    console.warn("[sitemap/search-pages] inventory combos failed:", err.message);
  }
  for (const p of loadSearchPageUrls()) {
    if (entries.has(p)) continue;
    if (!isOwnedBy(OWNERS.SEARCH_PAGES, p) || !isListedHub(p, req)) continue;
    entries.set(p, { path: p, count: 0, image: null, imageTitle: "" });
  }
  return [...entries.values()];
}

export function renderSearchPagesXml(entries, lastmod = new Date().toISOString()) {
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n`;
  xml += `        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;
  for (const { path: locPath, image, imageTitle } of entries) {
    xml += `  <url>\n`;
    xml += `    <loc>${BASE_URL}${locPath}</loc>\n`;
    xml += `    <lastmod>${lastmod}</lastmod>\n`;
    xml += `    <changefreq>daily</changefreq>\n`;
    xml += `    <priority>0.6</priority>\n`;
    if (image) {
      const cdn = getCdnImageUrl(image, { preset: "detail" }) || image;
      const loc = cdn.startsWith("/") ? `${BASE_URL}${cdn}` : cdn;
      xml += `    <image:image>\n`;
      xml += `      <image:loc>${escapeXml(loc)}</image:loc>\n`;
      if (imageTitle) {
        xml += `      <image:title>${escapeXml(imageTitle)}</image:title>\n`;
        xml += `      <image:caption>${escapeXml(imageTitle)}</image:caption>\n`;
      }
      xml += `    </image:image>\n`;
    }
    xml += `  </url>\n`;
  }
  xml += `</urlset>`;
  return xml;
}

/**
 * Resolve /search/{slug} path from a search_index vehicle_filter item.
 */
export function searchPathFromIndexItem(item) {
  if (!item || item.type !== "vehicle_filter") return null;
  if (item.params?.slug) {
    return `/search/${item.params.slug}`;
  }
  if (typeof item.id === "string" && item.id.startsWith("filter_")) {
    const slug = item.id.slice("filter_".length).replace(/_/g, "-");
    if (slug.startsWith("buy-used-") || slug.includes("cars") || slug.includes("two-wheelers")) {
      return `/search/${slug}`;
    }
  }
  if (item.link && String(item.link).includes("/search/")) {
    try {
      const p = String(item.link).startsWith("http")
        ? new URL(item.link).pathname
        : item.link;
      return p.startsWith("/search/") ? p : null;
    } catch {
      return null;
    }
  }
  return null;
}

function loadSitemapAllowlist() {
  try {
    const allowPath = path.join(process.cwd(), "public", "seo_sitemap_slugs.json");
    if (!fs.existsSync(allowPath)) return null;
    const data = JSON.parse(fs.readFileSync(allowPath, "utf8"));
    const slugs = Array.isArray(data) ? data : data?.slugs;
    if (!Array.isArray(slugs) || slugs.length < 50) return null;
    return new Set(slugs);
  } catch {
    return null;
  }
}

/**
 * Search landing URLs for sitemap shards.
 * When seo_sitemap_slugs.json exists, only allowlisted slugs are emitted
 * (hubs + inventory + focus GEO) — skips empty exotic brand×state doorway URLs.
 */
export function loadSearchPageUrls() {
  try {
    const indexPath = path.join(process.cwd(), "public", "search_index.json");
    if (!fs.existsSync(indexPath)) return [];
    const items = JSON.parse(fs.readFileSync(indexPath, "utf8"));
    if (!Array.isArray(items)) return [];

    const allow = loadSitemapAllowlist();
    const urls = [];
    const seen = new Set();
    for (const item of items) {
      const locPath = searchPathFromIndexItem(item);
      if (!locPath || seen.has(locPath)) continue;
      if (allow) {
        const slug = locPath.replace(/^\/search\//, "");
        if (!allow.has(slug)) continue;
      }
      seen.add(locPath);
      urls.push(locPath);
    }
    return urls;
  } catch (e) {
    console.warn("[sitemap/search-pages] load failed:", e.message);
    return [];
  }
}
