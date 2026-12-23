import {
  getSeoConsultationCount,
  getSeoConsultations,
} from "@/services/seo.service";
import { getCdnImageUrl } from "@/lib/cdnImage";

const BASE_URL = "https://www.reecomm.com";
const PAGE_SIZE = 100;
const MAX_URLS = 50000;

/**
 * Dynamic storefront sitemap (<urlset>).
 *
 * Returns a single flat <urlset> containing all SEO-active consultant storefronts
 * so public/sitemap.xml never nests a <sitemapindex> inside another <sitemapindex>.
 */
export default async function handler(req, res) {
  try {
    const totalConsultations = await getSeoConsultationCount();
    const cappedTotal = Math.min(totalConsultations, MAX_URLS);
    const totalPages = Math.max(1, Math.ceil(cappedTotal / PAGE_SIZE));

    const storefronts = [];
    for (let page = 1; page <= totalPages; page++) {
      const result = await getSeoConsultations(page, PAGE_SIZE);
      const batch = result?.data || [];
      if (batch.length === 0) break;
      storefronts.push(...batch);
      if (storefronts.length >= MAX_URLS) break;
    }

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n`;
    xml += `        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;

    const seenUsernames = new Set();
    for (const store of storefronts) {
      if (!store?.username || seenUsernames.has(store.username)) continue;
      seenUsernames.add(store.username);

      const loc = `${BASE_URL}/auto-consultant/${store.username}`;
      const lastmod =
        store.updatedAt || store.createdAt || new Date().toISOString();

      xml += `  <url>\n`;
      xml += `    <loc>${loc}</loc>\n`;
      xml += `    <lastmod>${new Date(lastmod).toISOString()}</lastmod>\n`;
      xml += `    <changefreq>weekly</changefreq>\n`;
      xml += `    <priority>0.7</priority>\n`;

      if (store.logoUrl) {
        const logoCdn =
          getCdnImageUrl(store.logoUrl, { preset: "thumb" }) || store.logoUrl;
        xml += `    <image:image>\n`;
        xml += `      <image:loc>${escapeXml(logoCdn)}</image:loc>\n`;
        if (store.consultationName) {
          xml += `      <image:title>${escapeXml(store.consultationName)}</image:title>\n`;
        }
        xml += `    </image:image>\n`;
      }

      xml += `  </url>\n`;
    }

    xml += `</urlset>`;

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=600"
    );
    res.status(200).send(xml);
  } catch (error) {
    console.error("[sitemap/storefronts.xml] Error:", error.message);
    res.status(500).send("Internal Server Error");
  }
}

function escapeXml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
