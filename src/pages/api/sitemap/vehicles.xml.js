import { getSeoVehicleCount, getSeoVehicles } from "@/services/seo.service";
import { generateVehicleSlug } from "@/lib/helper";
import { getCdnImageUrl } from "@/lib/cdnImage";
import { isTwoWheelerVehicle } from "@/lib/vehicleKind";

const BASE_URL = "https://www.reecomm.com";
const PAGE_SIZE = 100;
const MAX_URLS = 50000;

/**
 * Dynamic vehicle sitemap (<urlset>).
 *
 * Returns a single flat <urlset> containing all SEO-active vehicle detail URLs
 * (up to the Sitemaps protocol limit of 50,000 URLs) so public/sitemap.xml
 * never nests a <sitemapindex> inside another <sitemapindex>.
 */
export default async function handler(req, res) {
  try {
    const totalVehicles = await getSeoVehicleCount();
    const cappedTotal = Math.min(totalVehicles, MAX_URLS);
    const totalPages = Math.max(1, Math.ceil(cappedTotal / PAGE_SIZE));

    const vehicles = [];
    for (let page = 1; page <= totalPages; page++) {
      const result = await getSeoVehicles(page, PAGE_SIZE);
      const batch = result?.data || [];
      if (batch.length === 0) break;
      vehicles.push(...batch);
      if (vehicles.length >= MAX_URLS) break;
    }

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n`;
    xml += `        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;

    const seenIds = new Set();
    for (const vehicle of vehicles) {
      if (!vehicle?.id || seenIds.has(vehicle.id)) continue;
      // Bikes & scooters are listed only in /api/sitemap/two-wheelers.xml (no duplicates)
      if (isTwoWheelerVehicle(vehicle)) continue;
      seenIds.add(vehicle.id);

      const slug = generateVehicleSlug(vehicle);
      const loc = `${BASE_URL}/vehicle/details/${slug}/${vehicle.id}`;
      const lastmod =
        vehicle.updatedAt || vehicle.createdAt || new Date().toISOString();

      xml += `  <url>\n`;
      xml += `    <loc>${loc}</loc>\n`;
      xml += `    <lastmod>${new Date(lastmod).toISOString()}</lastmod>\n`;
      xml += `    <changefreq>daily</changefreq>\n`;
      xml += `    <priority>0.8</priority>\n`;

      const images = [];
      if (vehicle.thumbnailUrl) images.push(vehicle.thumbnailUrl);
      if (Array.isArray(vehicle.imageUrls)) {
        vehicle.imageUrls.forEach((img) => {
          if (img && typeof img === "string" && !images.includes(img)) {
            images.push(img);
          }
        });
      }
      if (Array.isArray(vehicle.vehiclePhotos)) {
        vehicle.vehiclePhotos.forEach((img) => {
          const url = typeof img === "string" ? img : img?.url || img?.photoUrl;
          if (url && !images.includes(url)) images.push(url);
        });
      }

      for (const imgUrl of images) {
        const title =
          `${vehicle.yearOfMfg || ""} ${vehicle.makerName || ""} ${vehicle.modelName || ""} ${vehicle.variantName || ""}`.trim();
        const city = (vehicle.cityName || vehicle.address?.city || "")
          .split(",")[0]
          .trim();
        const fuel = String(vehicle.fuelType || "").replace(/_/g, " ");
        const caption = [title, fuel, city ? `in ${city}` : "", "| Reecomm"]
          .filter(Boolean)
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();
        const cdnImg = getCdnImageUrl(imgUrl, { preset: "card" }) || imgUrl;
        xml += `    <image:image>\n`;
        xml += `      <image:loc>${escapeXml(cdnImg)}</image:loc>\n`;
        xml += `      <image:title>${escapeXml(title)}</image:title>\n`;
        xml += `      <image:caption>${escapeXml(caption)}</image:caption>\n`;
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
    console.error("[sitemap/vehicles.xml] Error:", error.message);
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
