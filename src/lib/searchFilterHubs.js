import { isTwoWheelerVehicle } from "@/lib/vehicleKind";
import { isOwnedBy, OWNERS } from "@/lib/seoHubOwnership";

/**
 * Multi-filter car landing URLs for search-pages.xml, built from live inventory.
 *
 * Patterns (slug order matches generateSeoSlug in src/lib/seo.js):
 *   buy-used-{brand}-{model}-cars-under-{step}-lakhs[-{city|state}]
 *   buy-used-{brand}-cars-under-{step}-lakhs[-{city|state}]
 *   buy-used-cars-under-{step}-lakhs-{city|state}
 *   buy-used-{fuel}-cars-{city|state}
 *   buy-used-{body}-cars-{city|state}
 *
 * A URL is emitted only when it has >= MIN_FILTER_LISTINGS live cars and
 * shows a different set of cars than its parent page (and, for budgets, than
 * the next smaller budget step), so no two listed URLs show identical results.
 */

export const BUDGET_STEPS_LAKHS = [2, 3, 5, 10, 15, 20, 25, 30, 50];
export const MIN_FILTER_LISTINGS = 3;

const FUEL_SLUGS = { PETROL: "petrol", DIESEL: "diesel", CNG: "cng" };
const BODY_SLUGS = { SUV: "suv", SEDAN: "sedan", HATCHBACK: "hatchback" };

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function brandModelPrefix(brand, model) {
  if (!model) return `${brand}-cars`;
  return model.startsWith(`${brand}-`) ? `${model}-cars` : `${brand}-${model}-cars`;
}

function imageOf(vehicle) {
  return (
    vehicle.thumbnailUrl ||
    vehicle.imageUrl ||
    (Array.isArray(vehicle.imageUrls) ? vehicle.imageUrls[0] : null) ||
    null
  );
}

function titleOf(vehicle) {
  return [vehicle.yearOfMfg, vehicle.makerName, vehicle.modelName, "| Reecomm"]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * @param {Array<object>} vehicles live SEO feed vehicles
 * @returns {Array<{ path: string, count: number, image: string|null, imageTitle: string }>}
 */
export function buildSearchFilterHubs(vehicles, { minListings = MIN_FILTER_LISTINGS } = {}) {
  // `${prefix}|${place}` -> { total, stepCounts, stepImages }
  const budgetGroups = new Map();
  // `${prefix}|${place}` -> { count, image, imageTitle } for fuel/body × place
  const typeGroups = new Map();

  const bumpBudget = (prefix, place, priceLakhs, image, imageTitle) => {
    const key = `${prefix}|${place}`;
    let g = budgetGroups.get(key);
    if (!g) {
      g = {
        prefix,
        place,
        total: 0,
        stepCounts: BUDGET_STEPS_LAKHS.map(() => 0),
        stepImages: BUDGET_STEPS_LAKHS.map(() => null),
      };
      budgetGroups.set(key, g);
    }
    g.total += 1;
    if (!(priceLakhs > 0)) return;
    BUDGET_STEPS_LAKHS.forEach((step, i) => {
      if (priceLakhs > step) return;
      g.stepCounts[i] += 1;
      if (!g.stepImages[i] && image) g.stepImages[i] = { image, imageTitle };
    });
  };

  const bumpType = (prefix, place, image, imageTitle) => {
    const key = `${prefix}|${place}`;
    let g = typeGroups.get(key);
    if (!g) {
      g = { prefix, place, count: 0, image: null, imageTitle: "" };
      typeGroups.set(key, g);
    }
    g.count += 1;
    if (!g.image && image) {
      g.image = image;
      g.imageTitle = imageTitle;
    }
  };

  for (const v of vehicles || []) {
    if (!v || isTwoWheelerVehicle(v)) continue;
    const brand = slugify(v.makerName);
    if (!brand) continue;
    const model = slugify(v.modelName);
    const city = slugify(String(v.cityName || v.address?.city || "").split(",")[0]);
    const state = slugify(v.stateName || v.address?.state || "");
    const priceLakhs = Number(v.price) / 100000;
    const image = imageOf(v);
    const imageTitle = titleOf(v);
    const places = [...new Set(["", city, state].filter((p, i) => i === 0 || p))];

    for (const place of places) {
      if (model) bumpBudget(brandModelPrefix(brand, model), place, priceLakhs, image, imageTitle);
      bumpBudget(`${brand}-cars`, place, priceLakhs, image, imageTitle);
      bumpBudget("cars", place, priceLakhs, image, imageTitle);
      if (!place) continue;
      const fuel = FUEL_SLUGS[String(v.fuelType || "").toUpperCase()];
      const body = BODY_SLUGS[String(v.vehicleSubType || "").toUpperCase()];
      if (fuel) bumpType(`${fuel}-cars`, place, image, imageTitle);
      if (body) bumpType(`${body}-cars`, place, image, imageTitle);
    }
  }

  const out = new Map();
  const emit = (path, count, img) => {
    if (out.has(path) || !isOwnedBy(OWNERS.SEARCH_PAGES, path)) return;
    out.set(path, {
      path,
      count,
      image: img?.image || null,
      imageTitle: img?.imageTitle || "",
    });
  };

  for (const g of budgetGroups.values()) {
    let prevCount = 0;
    g.stepCounts.forEach((count, i) => {
      const distinct = count > prevCount && count < g.total;
      prevCount = count;
      if (count < minListings || !distinct) return;
      const suffix = g.place ? `-${g.place}` : "";
      emit(
        `/search/buy-used-${g.prefix}-under-${BUDGET_STEPS_LAKHS[i]}-lakhs${suffix}`,
        count,
        g.stepImages[i],
      );
    });
  }

  for (const g of typeGroups.values()) {
    const parentTotal = budgetGroups.get(`cars|${g.place}`)?.total || 0;
    if (g.count < minListings || g.count >= parentTotal) continue;
    emit(`/search/buy-used-${g.prefix}-${g.place}`, g.count, g);
  }

  return [...out.values()].sort((a, b) => b.count - a.count || a.path.localeCompare(b.path));
}
