import { isOwnedBy, OWNERS } from "@/lib/seoHubOwnership";
import { isListedHub } from "@/lib/seoHubAllowlist";
import { getSeoVehicles, getSeoVehicleCount } from "@/services/seo.service";
import { isTwoWheelerVehicle } from "@/lib/vehicleKind";
import { generateVehicleSlug } from "@/lib/helper";
import { getCdnImageUrl } from "@/lib/cdnImage";

const BASE_URL = "https://www.reecomm.com";

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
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

/**
 * Dedicated two-wheeler (bikes & scooters) sitemap (<urlset>).
 *
 * URL: /api/sitemap/two-wheelers.xml
 * Emits all live two-wheeler listings plus stocked brand, model, city, and state hubs.
 */
export default async function handler(req, res) {
  try {
    const now = new Date().toISOString();
    const urlEntries = new Map();

    function addUrl(locPath, priority = 0.8, changefreq = "daily", lastmod = now, image = null, imageTitle = "") {
      if (!locPath) return;
      if (locPath.startsWith("/search/") && !isOwnedBy(OWNERS.TWO_WHEELERS, locPath)) return;
      if (!isListedHub(locPath, req)) return;
      if (!urlEntries.has(locPath)) {
        urlEntries.set(locPath, { priority, changefreq, lastmod, image, imageTitle });
        return;
      }
      const existing = urlEntries.get(locPath);
      if (priority > existing.priority) existing.priority = priority;
      if (!existing.image && image) {
        existing.image = image;
        existing.imageTitle = imageTitle;
      }
    }

    const total = await getSeoVehicleCount();
    const pageSize = 100;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    let bikeCount = 0;

    for (let page = 1; page <= totalPages && page <= 200; page++) {
      const { data: vehicles } = await getSeoVehicles(page, pageSize);
      for (const vehicle of vehicles || []) {
        if (!isTwoWheelerVehicle(vehicle)) continue;
        bikeCount++;

        const rawImg =
          vehicle.thumbnailUrl ||
          vehicle.imageUrl ||
          (Array.isArray(vehicle.imageUrls) ? vehicle.imageUrls[0] : null) ||
          null;
        const cdnImg = rawImg
          ? getCdnImageUrl(rawImg, { preset: "card" }) || rawImg
          : null;
        const imageLoc = cdnImg
          ? cdnImg.startsWith("/")
            ? `${BASE_URL}${cdnImg}`
            : cdnImg
          : null;
        const title = [
          vehicle.yearOfMfg,
          vehicle.makerName,
          vehicle.modelName,
          vehicle.variantName,
        ]
          .filter(Boolean)
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();

        const lastmod =
          vehicle.updatedAt || vehicle.createdAt
            ? new Date(vehicle.updatedAt || vehicle.createdAt).toISOString()
            : now;

        // 1. Individual two-wheeler detail page
        if (vehicle.id) {
          const slug = generateVehicleSlug(vehicle);
          addUrl(
            `/vehicle/details/${slug}/${vehicle.id}`,
            0.8,
            "daily",
            lastmod,
            imageLoc,
            title
          );
        }

        // 2. Stocked two-wheeler brand, model, city, and state hubs
        const brandSlug = slugify(vehicle.makerName);
        const modelSlug = slugify(vehicle.modelName);
        const citySlug = slugify(
          String(vehicle.cityName || vehicle.address?.city || "").split(",")[0]
        );
        const stateSlug = slugify(
          vehicle.stateName || vehicle.address?.state || ""
        );

        if (brandSlug) {
          addUrl(`/search/buy-used-${brandSlug}-two-wheelers`, 0.9, "daily", now, imageLoc, title);
          if (modelSlug) {
            addUrl(
              `/search/buy-used-${brandSlug}-${modelSlug}-two-wheelers`,
              0.85,
              "daily",
              now,
              imageLoc,
              title
            );
          }
          if (citySlug) {
            addUrl(`/search/buy-used-two-wheelers-${citySlug}`, 0.85, "daily", now, imageLoc, title);
            addUrl(
              `/search/buy-used-${brandSlug}-two-wheelers-${citySlug}`,
              0.8,
              "weekly",
              now,
              imageLoc,
              title
            );
            if (modelSlug) {
              addUrl(
                `/search/buy-used-${brandSlug}-${modelSlug}-two-wheelers-${citySlug}`,
                0.8,
                "weekly",
                now,
                imageLoc,
                title
              );
            }
          }
          if (stateSlug) {
            addUrl(`/search/buy-used-two-wheelers-${stateSlug}`, 0.8, "weekly", now, imageLoc, title);
            addUrl(
              `/search/buy-used-${brandSlug}-two-wheelers-${stateSlug}`,
              0.75,
              "weekly",
              now,
              imageLoc,
              title
            );
            if (modelSlug) {
              addUrl(
                `/search/buy-used-${brandSlug}-${modelSlug}-two-wheelers-${stateSlug}`,
                0.75,
                "weekly",
                now,
                imageLoc,
                title
              );
            }
          }
        }
      }
    }

    // National two-wheeler hubs (indexable without local stock; moved from pages-sitemap.xml)
    const nationalBikeHubs = [
      "/search/buy-used-two-wheelers",
      "/search/buy-used-scooter-two-wheelers",
      "/search/buy-used-two-wheelers-under-30k",
      "/search/buy-used-two-wheelers-under-50k",
      "/search/buy-used-two-wheelers-under-80k",
      "/search/buy-used-two-wheelers-under-1-lakh",
      "/search/buy-used-two-wheelers-under-1.5-lakh",
      "/search/buy-used-two-wheelers-under-2-lakh",
    ];
    nationalBikeHubs.forEach((url) => addUrl(url, 0.8, "daily", now));

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n`;
    xml += `        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;

    for (const [locPath, meta] of urlEntries.entries()) {
      xml += `  <url>\n`;
      xml += `    <loc>${BASE_URL}${escapeXml(locPath)}</loc>\n`;
      xml += `    <lastmod>${meta.lastmod}</lastmod>\n`;
      xml += `    <changefreq>${meta.changefreq}</changefreq>\n`;
      xml += `    <priority>${meta.priority}</priority>\n`;
      if (meta.image) {
        xml += `    <image:image>\n`;
        xml += `      <image:loc>${escapeXml(meta.image)}</image:loc>\n`;
        if (meta.imageTitle) {
          xml += `      <image:title>${escapeXml(meta.imageTitle)}</image:title>\n`;
          xml += `      <image:caption>${escapeXml(meta.imageTitle)}</image:caption>\n`;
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
    console.error("[sitemap/two-wheelers.xml] Error:", error.message);
    res.status(500).send("Internal Server Error");
  }
}
