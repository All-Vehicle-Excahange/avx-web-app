export const isCleanImageUrl = (url) => {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  return Boolean(
    trimmed &&
      trimmed !== "/big_card_car.jpg" &&
      trimmed !== "null" &&
      trimmed !== "undefined"
  );
};

/**
 * Nationwide SEO alt for vehicle photos — no city (local GEO stays on page title/URL).
 * Pattern: Used {year} {make} {model} [{variant}] [{fuel}] for sale | Reecomm
 *
 * @param {object|null|undefined} vehicle
 * @param {{ photoIndex?: number, suffix?: string }} [options]
 * @returns {string}
 */
export function buildVehicleImageAlt(vehicle, options = {}) {
  const { photoIndex, suffix } = options;
  const year = vehicle?.yearOfMfg || vehicle?.year || "";
  const make = vehicle?.makerName || vehicle?.makeName || "";
  const model = vehicle?.modelName || "";
  const variant = vehicle?.variantName || "";
  const fuel = String(vehicle?.fuelType || "")
    .replace(/_/g, " ")
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

  // Cards sometimes only expose a prebuilt title — use as name core if make/model missing
  const titleFallback =
    !make && !model
      ? String(vehicle?.title || vehicle?.name || "")
          .replace(/\s*\|\s*Reecomm\s*$/i, "")
          // Keep alts nationwide: strip trailing city / "for sale" from titles
          .replace(/\s+for\s+sale\b.*$/i, "")
          .replace(/\s+in\s+[A-Za-z0-9 .'-]+$/i, "")
          .trim()
      : "";

  const core = [year, make, model, variant, fuel].filter(Boolean).join(" ");
  const name = (core || titleFallback)
    .replace(/\s+for\s+sale\b.*$/i, "")
    .replace(/\s+in\s+[A-Za-z0-9 .'-]+$/i, "")
    .trim();
  const usedName = name
    ? /^used\b/i.test(name)
      ? name
      : `Used ${name}`
    : "Used vehicle";

  let alt = `${usedName} for sale | Reecomm`;

  if (typeof photoIndex === "number" && photoIndex >= 0) {
    alt = `${alt} — photo ${photoIndex + 1}`;
  } else if (suffix) {
    alt = `${alt} — ${suffix}`;
  }

  return alt.replace(/\s+/g, " ").trim();
}

/**
 * Best available still image for a vehicle card / compare thumb.
 * Prefers thumbnailUrl, then first non-video gallery image, then loose image fields.
 */
export function resolveVehicleImageSrc(vehicle) {
  if (!vehicle || typeof vehicle !== "object") return null;

  const thumb =
    vehicle.thumbnailUrl ||
    vehicle.image ||
    vehicle.imageUrl ||
    null;
  if (isCleanImageUrl(thumb)) return thumb.trim();

  if (Array.isArray(vehicle.vehicleImages) && vehicle.vehicleImages.length) {
    const firstStill = [...vehicle.vehicleImages]
      .filter((item) => item && !item.isVideo && isCleanImageUrl(item.imageUrl))
      .sort(
        (a, b) =>
          (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0),
      )[0];
    if (firstStill?.imageUrl) return String(firstStill.imageUrl).trim();
  }

  if (Array.isArray(vehicle.imageUrls) && vehicle.imageUrls.length) {
    for (const entry of vehicle.imageUrls) {
      if (isCleanImageUrl(entry)) return entry.trim();
      const url = entry?.url || entry?.photoUrl || entry?.imageUrl;
      if (isCleanImageUrl(url)) return url.trim();
    }
  }

  return null;
}
