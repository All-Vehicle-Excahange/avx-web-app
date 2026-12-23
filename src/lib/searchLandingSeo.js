/**
 * Search-landing title / meta / H1 builders, slug aliases, intro copy, and FAQ schema.
 */

import { getCdnImageUrl } from "./cdnImage";

const BASE_URL = "https://www.reecomm.com";

function toCdnCardUrl(src) {
  if (!src || typeof src !== "string") return null;
  const url = getCdnImageUrl(src, { preset: "card" }) || src;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/")) return `${BASE_URL}${url}`;
  return url;
}

function cleanJoin(parts) {
  return parts.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

/** Exact slug → canonical slug (301 redirects). */
export const SEARCH_SLUG_REDIRECTS = {
  "buy-used-bikes": "buy-used-two-wheelers",
  "buy-used-bike": "buy-used-two-wheelers",
  "buy-used-motorcycles": "buy-used-two-wheelers",
  "buy-used-motorcycle": "buy-used-two-wheelers",
  "buy-used-scooters": "buy-used-scooter-two-wheelers",
  "buy-used-creta-cars": "buy-used-hyundai-creta-cars",
  "buy-used-toyota": "buy-used-toyota-cars",
  // Siddhpur spelling aliases (sidhpur → siddhpur)
  "buy-used-cars-sidhpur": "buy-used-cars-siddhpur",
  "buy-used-two-wheelers-sidhpur": "buy-used-two-wheelers-siddhpur",
  "buy-used-bikes-sidhpur": "buy-used-two-wheelers-siddhpur",
  // Two-wheeler models accidentally routed to -cars
  "buy-used-activa-cars": "buy-used-honda-activa-two-wheelers",
  "buy-used-honda-activa-cars": "buy-used-honda-activa-two-wheelers",
  "buy-used-shine-cars": "buy-used-honda-shine-two-wheelers",
  "buy-used-honda-shine-cars": "buy-used-honda-shine-two-wheelers",
  "buy-used-cb-shine-cars": "buy-used-honda-cb-shine-125-two-wheelers",
  "buy-used-honda-cb-shine-sp-125-cars": "buy-used-honda-cb-shine-sp-125-two-wheelers",
  "buy-used-access-125-cars": "buy-used-suzuki-access-125-two-wheelers",
  "buy-used-suzuki-access-125-cars": "buy-used-suzuki-access-125-two-wheelers",
  "buy-used-jupiter-cars": "buy-used-tvs-jupiter-two-wheelers",
  "buy-used-tvs-jupiter-cars": "buy-used-tvs-jupiter-two-wheelers",
  "buy-used-pulsar-cars": "buy-used-bajaj-pulsar-two-wheelers",
  "buy-used-bajaj-pulsar-cars": "buy-used-bajaj-pulsar-two-wheelers",
  "buy-used-splendor-cars": "buy-used-hero-splendor-two-wheelers",
  "buy-used-hero-splendor-cars": "buy-used-hero-splendor-two-wheelers",
  "buy-used-passion-cars": "buy-used-hero-passion-two-wheelers",
  "buy-used-hero-passion-cars": "buy-used-hero-passion-two-wheelers",
  "buy-used-glamour-cars": "buy-used-hero-glamour-two-wheelers",
  "buy-used-hero-glamour-cars": "buy-used-hero-glamour-two-wheelers",
  "buy-used-hf-deluxe-cars": "buy-used-hero-hf-deluxe-two-wheelers",
  "buy-used-hero-hf-deluxe-cars": "buy-used-hero-hf-deluxe-two-wheelers",
  // Two-wheeler brands accidentally routed to -cars
  "buy-used-hero-cars": "buy-used-hero-two-wheelers",
  "buy-used-hero": "buy-used-hero-two-wheelers",
  "buy-used-hero-electric-cars": "buy-used-hero-electric-two-wheelers",
  "buy-used-hero-electric": "buy-used-hero-electric-two-wheelers",
  "buy-used-ktm-cars": "buy-used-ktm-two-wheelers",
  "buy-used-ktm": "buy-used-ktm-two-wheelers",
  "buy-used-tvs-cars": "buy-used-tvs-two-wheelers",
  "buy-used-tvs": "buy-used-tvs-two-wheelers",
  "buy-used-bajaj-cars": "buy-used-bajaj-two-wheelers",
  "buy-used-bajaj": "buy-used-bajaj-two-wheelers",
  "buy-used-royal-enfield-cars": "buy-used-royal-enfield-two-wheelers",
  "buy-used-royal-enfield": "buy-used-royal-enfield-two-wheelers",
  "buy-used-yamaha-cars": "buy-used-yamaha-two-wheelers",
  "buy-used-yamaha": "buy-used-yamaha-two-wheelers",
  "buy-used-ather-cars": "buy-used-ather-two-wheelers",
  "buy-used-ather": "buy-used-ather-two-wheelers",
  "buy-used-ola-cars": "buy-used-ola-two-wheelers",
  "buy-used-ola": "buy-used-ola-two-wheelers",
  "buy-used-kawasaki-cars": "buy-used-kawasaki-two-wheelers",
  "buy-used-kawasaki": "buy-used-kawasaki-two-wheelers",
  // Model-only shortcuts → brand+model
  "buy-used-santro-cars": "buy-used-hyundai-santro-xing-cars",
  "buy-used-santro-cars-siddhpur": "buy-used-hyundai-santro-xing-cars-siddhpur",
  "buy-used-santro-xing-cars": "buy-used-hyundai-santro-xing-cars",
  "buy-used-santro-xing-cars-siddhpur":
    "buy-used-hyundai-santro-xing-cars-siddhpur",
  "buy-used-create-cars": "buy-used-hyundai-creta-cars",
};

/** Common misspellings → canonical slug segment. */
export const MODEL_SLUG_SYNONYMS = {
  creata: "creta",
  creatta: "creta",
  create: "creta",
  // NOTE: do NOT map santro → santro-xing here.
  // That expansion loops on already-canonical slugs (…-santro-xing-… keeps matching "santro").
  // Use SEARCH_SLUG_REDIRECTS / santroCity patterns instead.
};

/** City spelling aliases → canonical city slug segment. */
export const CITY_SLUG_SYNONYMS = {
  sidhpur: "siddhpur",
};

/**
 * Model-only slugs people type → brand+model segment.
 * Longest key first so wagon-r wins over any shorter overlap.
 */
const MODEL_CANONICAL = {
  "wagon-r": "maruti-suzuki-wagon-r",
  "grand-i10": "hyundai-grand-i10",
  brezza: "maruti-suzuki-brezza",
  baleno: "maruti-suzuki-baleno",
  swift: "maruti-suzuki-swift",
  venue: "hyundai-venue",
  nexon: "tata-nexon",
  punch: "tata-punch",
  thar: "mahindra-thar",
  scorpio: "mahindra-scorpio",
  innova: "toyota-innova",
  fortuner: "toyota-fortuner",
  amaze: "honda-amaze",
  seltos: "kia-seltos",
  creta: "hyundai-creta",
  city: "honda-city",
  i20: "hyundai-i20",
};

const MODEL_CANONICAL_KEYS = Object.keys(MODEL_CANONICAL).sort(
  (a, b) => b.length - a.length,
);

const TWO_WHEELER_MODEL_CANONICAL = {
  "activa-125": "honda-activa-125",
  "activa-6g": "honda-activa-6g",
  activa: "honda-activa",
  "cb-shine": "honda-cb-shine",
  "sp-125": "honda-sp125",
  shine: "honda-shine",
  dio: "honda-dio",
  unicorn: "honda-unicorn",
  "access-125": "suzuki-access-125",
  access: "suzuki-access-125",
  "burgman-street": "suzuki-burgman-street",
  burgman: "suzuki-burgman-street",
  gixxer: "suzuki-gixxer",
  hayabusa: "suzuki-hayabusa",
  "jupiter-125": "tvs-jupiter-125",
  jupiter: "tvs-jupiter",
  apache: "tvs-apache",
  ntorq: "tvs-ntorq",
  raider: "tvs-raider",
  "super-splendor": "hero-super-splendor",
  splendor: "hero-splendor",
  "hf-deluxe": "hero-hf-deluxe",
  passion: "hero-passion",
  glamour: "hero-glamour",
  "pulsar-150": "bajaj-pulsar-150",
  "pulsar-ns200": "bajaj-pulsar-ns-200",
  pulsar: "bajaj-pulsar",
  platina: "bajaj-platina",
  avenger: "bajaj-avenger",
  "classic-350": "royal-enfield-classic-350",
  "bullet-350": "royal-enfield-bullet-350",
  "hunter-350": "royal-enfield-hunter-350",
  "meteor-350": "royal-enfield-meteor-350",
  himalayan: "royal-enfield-himalayan",
  r15: "yamaha-r15",
  "mt-15": "yamaha-mt-15",
  fz: "yamaha-fz",
  duke: "ktm-duke",
  rc: "ktm-rc",
  "ather-450": "ather-450",
  "s1-pro": "ola-s1-pro",
};

const TWO_WHEELER_MODEL_CANONICAL_KEYS = Object.keys(
  TWO_WHEELER_MODEL_CANONICAL
).sort((a, b) => b.length - a.length);

function resolveModelShortcut(slug) {
  // 1. Two-Wheeler model shortcuts (with or without brand prefix, or with -cars or -two-wheelers)
  for (const key of TWO_WHEELER_MODEL_CANONICAL_KEYS) {
    const match = slug.match(
      new RegExp(`^buy-used-${key}-(?:cars|two-wheelers)(?:-(.+))?$`)
    );
    if (!match) continue;
    const canonical = TWO_WHEELER_MODEL_CANONICAL[key];
    const place = match[1] ? `-${match[1]}` : "";
    return `buy-used-${canonical}-two-wheelers${place}`;
  }

  // 2. Four-Wheeler model shortcuts (preserved exactly as-is)
  for (const key of MODEL_CANONICAL_KEYS) {
    const match = slug.match(
      new RegExp(`^buy-used-${key}-cars(?:-(.+))?$`),
    );
    if (!match) continue;
    const canonical = MODEL_CANONICAL[key];
    if (slug.includes(canonical)) continue;
    const place = match[1] ? `-${match[1]}` : "";
    return `buy-used-${canonical}-cars${place}`;
  }
  return null;
}

const SHORT_BRAND_NAMES = {
  "maruti suzuki": "Maruti",
  "mercedes benz": "Mercedes",
};

export function searchPhraseName(brand = "", model = "") {
  const brandT = String(brand || "").trim();
  const modelT = String(model || "").trim();
  const short = SHORT_BRAND_NAMES[brandT.toLowerCase()] || brandT;
  return cleanJoin([short, modelT]);
}

/**
 * SERP document-title lead (Head / og only — not used for visible H1).
 * Full brand names. Example: "12 Used Maruti Suzuki Cars in Palanpur"
 * Brand-only titles append "on Reecomm" in buildSearchLandingSeo; city pages use "| Reecomm".
 */
export function formatInventoryLead({
  count = 0,
  brand = "",
  model = "",
  place = "",
  isTwoWheeler = false,
} = {}) {
  const brandT = String(brand || "").trim();
  const modelT = String(model || "").trim();
  if (!brandT && !modelT) return "";
  const n = Number(count) || 0;
  const unit = isTwoWheeler ? "Bikes" : "Cars";
  const subject = modelT
    ? cleanJoin([brandT, modelT])
    : cleanJoin([brandT, unit]);
  const where = place ? ` in ${place}` : "";
  const prefix = n > 0 ? `${n} Used` : "Used";
  return `${prefix} ${subject}${where}`.replace(/\s+/g, " ").trim();
}

export function formatOfficialHeading({
  count = 0,
  brand = "",
  model = "",
  place = "",
  vehicleWord = "Cars",
  isTwoWheeler = false,
} = {}) {
  const n = Number(count) || 0;
  const brandT = String(brand || "").trim();
  const modelT = String(model || "").trim();
  const vw = isTwoWheeler ? "Bikes" : vehicleWord || "Cars";
  const subject = modelT
    ? cleanJoin([brandT, modelT])
    : cleanJoin([brandT, vw]);
  const where = place ? ` in ${place}` : "";
  const prefix = "Used";
  return `${prefix} ${subject}${where}`.replace(/\s+/g, " ").trim();
}

function capitalizeLead(lead) {
  if (!lead) return "";
  return lead.charAt(0).toUpperCase() + lead.slice(1);
}

function formatSampleClause(vehicles = []) {
  const bits = (vehicles || [])
    .slice(0, 3)
    .map((v) => {
      const year = v?.yearOfMfg || v?.year || "";
      const modelName = v?.modelName || "";
      const fuel = formatFuelLabel(v?.fuelType).toLowerCase();
      return cleanJoin([year, modelName, fuel]);
    })
    .filter(Boolean);
  if (!bits.length) return "";
  if (bits.length === 1) return `a ${bits[0]}`;
  if (bits.length === 2) return `a ${bits[0]} and a ${bits[1]}`;
  return `a ${bits[0]}, a ${bits[1]}, and a ${bits[2]}`;
}

/** Tier-1 cities for enriched local copy (GA4 + inventory focus). */
export const TIER1_CITIES = [
  "Ahmedabad",
  "Palanpur",
  "Gandhinagar",
  "Visnagar",
  "Kanodar",
  "Siddhpur",
  "Mehsana",
  "Patan",
  "Unjha",
  "Chhota Udepur",
];

/**
 * Minimum listings required to index non-hub landing pages.
 * Empty / thin non-hubs get noindex,follow — intentional (AdSense + GSC thin crawl).
 * Hubs stay indexable; AdSense uses a higher bar (MIN_ADSENSE_LISTINGS).
 */
export const MIN_INDEXABLE_LISTINGS = 1;

function placeKey(city = "") {
  return String(city || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]/g, "");
}

/**
 * City-specific buyer notes for money hubs — not a token-swap of the same sentence.
 * Returned as structured paragraphs for SSR SEO body.
 */
const CITY_BUYING_NOTES = {
  ahmedabad: {
    title: "Buying used vehicles in Ahmedabad",
    cars: [
      "Ahmedabad has deep used-car demand across SG Highway, Nikol, Naroda, and satellite towns. Compare year, kilometres, and fuel type carefully — petrol and CNG hatchbacks move fastest for city use, while SUVs sell on weekend highway needs.",
      "Prefer listings with clear exterior and engine photos, then verify RC match and challans on Vahan before paying. For RTO transfer, budget time for local agent paperwork and confirm hypothecation is cleared if the car was financed.",
      "Reecomm consultants in and around Ahmedabad can share inspection reports on eligible stock so you shortlist online, then visit only serious matches.",
    ],
    bikes: [
      "Ahmedabad two-wheeler buyers usually shortlist by commute distance and budget for insurance renewal. Check tyre life, chain/sprocket wear, and cold-start behaviour before negotiating.",
      "Confirm RC ownership and valid insurance on every used bike. Prefer verified consultant listings over informal classifieds when possible.",
    ],
  },
  palanpur: {
    title: "Buying used vehicles in Palanpur",
    cars: [
      "Palanpur and nearby Banaskantha buyers often balance city and highway use on the Ahmedabad–Palanpur corridor. Fair prices depend on year, ownership count, and whether service history is available.",
      "Ask for RC, insurance, and PUC before a test drive. Many local deals involve consultant yards — use Reecomm storefronts to see live stock and inquire without chasing WhatsApp-only ads.",
      "Request an inspection when offered: engine health, structure, and OBD checks reduce surprises after payment. Complete transfer at the relevant Banaskantha RTO after agreement.",
    ],
    bikes: [
      "Used bikes in Palanpur sell well for daily town and village commuting. Prioritise clear ownership papers and recent service before negotiating.",
    ],
  },
  visnagar: {
    title: "Buying used vehicles in Visnagar",
    cars: [
      "Visnagar family buyers often look at MPVs and hatchbacks for school and highway runs toward Mehsana or Ahmedabad. Check clutch feel, underbody rust, and third-row wear on people-carriers like the Ertiga.",
      "Compare at least two similar year/km cars before locking a price. Verify seller name against RC and clear any finance hypothecation in writing.",
      "Reecomm listings for Visnagar help you compare photos and prices first, then inquire with the consultant managing the vehicle.",
    ],
    bikes: [
      "For Visnagar two-wheelers, inspect brakes, frame welds, and tyre remaining life. Keep budget room for insurance and a basic service after purchase.",
    ],
  },
  siddhpur: {
    title: "Buying used vehicles in Siddhpur",
    cars: [
      "Siddhpur buyers often shortlist value hatchbacks and compact SUVs for town plus pilgrim-route travel. Older cars can be fair deals if structure and engine are sound — do not skip a thorough inspection.",
      "Match documents carefully: RC, insurance, and challan status. Prefer consultants who can show service records or previous owner details.",
      "Use Reecomm to compare Siddhpur and nearby Palanpur/Mehsana stock so you are not limited to a single yard.",
    ],
    bikes: [
      "Used bikes around Siddhpur should have matching RC and a clean frame. Test ride on mixed roads before you agree on price.",
    ],
  },
  kanodar: {
    title: "Buying used vehicles in Kanodar",
    cars: [
      "Kanodar sits close to Palanpur inventory — many buyers compare both towns. Focus on ownership history and accident-free structure rather than cosmetic polish alone.",
      "Confirm insurance validity and ask for a short highway test drive toward Palanpur before finalising.",
    ],
    bikes: [
      "Shortlist Kanodar bikes with clear photos and RC match, then inquire through Reecomm instead of cash-only roadside deals.",
    ],
  },
  surat: {
    title: "Buying used vehicles in Surat",
    cars: [
      "Surat’s used market moves quickly for sedans and compact SUVs used for city and industrial-area commuting. Service history and flood/water-damage checks matter in monsoon-prone years.",
      "Compare Honda City, Creta-class SUVs, and hatchbacks by year and variant, then verify RC and challans before payment.",
    ],
    bikes: [
      "Surat two-wheeler buyers should check chain stretch, tyre age, and ABS function on newer bikes. Keep insurance renewal in the budget.",
    ],
  },
  mehsana: {
    title: "Buying used vehicles in Mehsana",
    cars: [
      "Mehsana buyers often bridge Visnagar, Unjha, and Ahmedabad stock. Cross-check prices across nearby cities so you do not overpay for similar year/km cars.",
      "Insist on document match and a proper inspection before negotiating the final amount.",
    ],
    bikes: [
      "For Mehsana bikes, prioritise commuting comfort and paper clarity over cosmetic accessories.",
    ],
  },
  gandhinagar: {
    title: "Buying used vehicles in Gandhinagar",
    cars: [
      "Gandhinagar buyers frequently compare capital-region stock with Ahmedabad yards. Factor commute patterns and parking needs when choosing body type.",
      "Use verified listings, request inspection where available, and complete RC transfer with correct RTO jurisdiction.",
    ],
    bikes: [
      "Gandhinagar two-wheeler deals should include a cold-start test and tyre/brake check before you pay.",
    ],
  },
  patan: {
    title: "Buying used vehicles in Patan",
    cars: [
      "Patan buyers often compare local yards with Mehsana and Palanpur stock for hatchbacks and compact SUVs. Check year, kilometres, and ownership carefully before travelling to view a car.",
      "Verify RC match, insurance, and challans. Prefer consultant listings on Reecomm so you can shortlist photos and prices first.",
      "Request an optional 200-point inspection when the listing supports it — especially on older highway cars used between Patan and Ahmedabad.",
    ],
    bikes: [
      "Used bikes in Patan should have clear RC ownership and a cold-start test. Keep budget for insurance renewal and a basic service after purchase.",
    ],
  },
  unjha: {
    title: "Buying used vehicles in Unjha",
    cars: [
      "Unjha sits on the Mehsana corridor — many buyers compare Unjha, Mehsana, and Visnagar inventory for value hatchbacks and MPVs. Cross-check similar year/km cars across nearby cities.",
      "Insist on document match and a proper inspection before negotiating the final amount. Avoid cash-only deals without RC verification.",
    ],
    bikes: [
      "For Unjha two-wheelers, prioritise commuting comfort, tyre life, and paper clarity. Inquire through Reecomm instead of informal roadside offers.",
    ],
  },
  chhapi: {
    title: "Buying used vehicles in Chhapi",
    cars: [
      "Chhapi buyers often compare local stock with nearby Palanpur and Banaskantha yards. Focus on ownership count, year, and highway readiness on the Ahmedabad–Palanpur corridor.",
      "Shortlist verified listings on Reecomm first, then confirm RC match, insurance, and challans before travelling to view a car.",
      "Request an optional inspection when available — structure and engine checks matter more than a fresh wash on older hatchbacks.",
    ],
    bikes: [
      "Used bikes in Chhapi should have clear RC ownership and a cold-start test. Prefer consultant listings over informal cash-only offers.",
    ],
  },
  tharad: {
    title: "Buying used vehicles in Tharad",
    cars: [
      "Tharad deals often involve practical hatchbacks and utility cars for town and corridor travel. Compare prices with Palanpur and nearby Banaskantha stock before locking a number.",
      "Verify RC, insurance, and finance clearance in writing. Use Reecomm inquiries so conversations stay tied to a structured listing.",
    ],
    bikes: [
      "For Tharad two-wheelers, inspect tyres, brakes, and frame welds, then confirm papers before payment.",
    ],
  },
  himatnagar: {
    title: "Buying used vehicles in Himatnagar",
    cars: [
      "Himatnagar buyers frequently bridge Sabarkantha stock with Ahmedabad and Gandhinagar options. Cross-check similar year/km cars so one yard cannot set the market.",
      "Prefer clear photos, RC match, and inspection when offered. Complete transfer with the correct RTO jurisdiction after agreement.",
    ],
    bikes: [
      "Used bikes around Himatnagar should include a proper test ride and insurance check before you pay.",
    ],
  },
  vadodara: {
    title: "Buying used vehicles in Vadodara",
    cars: [
      "Vadodara’s used market mixes city hatchbacks with highway sedans and compact SUVs toward Ahmedabad and Surat. Service history and flood-year checks matter after heavy monsoon seasons.",
      "Compare at least two similar listings on Reecomm, verify RC and challans, then negotiate after you have seen the car.",
    ],
    bikes: [
      "Vadodara two-wheeler buyers should check chain stretch, tyre age, and cold-start behaviour before agreeing on price.",
    ],
  },
  rajkot: {
    title: "Buying used vehicles in Rajkot",
    cars: [
      "Rajkot buyers often shortlist durable hatchbacks and compact SUVs for city plus Saurashtra highway use. Check underbody rust and ownership history carefully.",
      "Use verified consultant stock on Reecomm to compare photos and prices, then inquire before travelling across town.",
    ],
    bikes: [
      "For Rajkot bikes, prioritise paper clarity and a daylight test ride on mixed roads.",
    ],
  },
  gujarat: {
    title: "Buying used vehicles in Gujarat",
    cars: [
      "Gujarat used-car demand is strongest around Ahmedabad, Surat, Vadodara, Rajkot, and North Gujarat corridors such as Palanpur–Mehsana. Compare city hubs before travelling — petrol and CNG hatchbacks move fastest for dense city use, while diesel SUVs need clean highway service history.",
      "Always verify RC match, insurance, challans, and hypothecation clearance before payment. Monsoon years deserve extra underbody and cabin moisture checks.",
      "Reecomm consultants across Gujarat let you shortlist structured listings online, request optional inspections, and inquire without chasing WhatsApp-only ads.",
    ],
    bikes: [
      "Gujarat two-wheeler buyers should prioritise clear RC ownership, tyre age, and a cold-start test. Heat and dust punish neglected chains and brakes — budget a first service after purchase.",
      "Prefer verified consultant stock on Reecomm over informal cash deals, especially when comparing Ahmedabad and Palanpur bike inventory.",
    ],
  },
  anand: {
    title: "Buying used vehicles in Anand",
    cars: [
      "Anand buyers often bridge local yards with Ahmedabad and Vadodara stock for hatchbacks, compact sedans, and family MPVs. Cross-check similar year and kilometre cars so one yard cannot set the price.",
      "Insist on RC match, insurance validity, and a proper daylight test drive before negotiating. Request an optional inspection when the listing supports it.",
      "Use Reecomm to compare Anand-area photos and prices first, then inquire with the consultant managing the vehicle.",
    ],
    bikes: [
      "Used bikes around Anand should include a cold-start test, tyre and brake checks, and clear ownership papers before you pay.",
    ],
  },
  jalor: {
    title: "Buying used vehicles in Jalor",
    cars: [
      "Jalor deals often involve practical hatchbacks and utility cars for town plus Rajasthan corridor travel. Compare prices with nearby Gujarat border stock when kilometres and year look similar.",
      "Verify RC, insurance, and finance clearance in writing. Prefer structured Reecomm inquiries over cash-only roadside offers.",
      "Inspect underbody rust, clutch feel, and flood signs carefully — older highway cars can hide expensive repairs behind a fresh wash.",
    ],
    bikes: [
      "For Jalor two-wheelers, inspect frame welds, tyre date codes, and brakes, then confirm RC ownership before payment.",
    ],
  },
  rajasthan: {
    title: "Buying used vehicles in Rajasthan",
    cars: [
      "Rajasthan used-car buyers should compare city and border-town inventory carefully — heat, highway kilometres, and dust take a toll on suspension and AC systems. Shortlist by year, ownership, and service history before travelling.",
      "Confirm RC match, insurance, and challans. Prefer verified consultant listings so conversations stay tied to a structured vehicle page.",
      "Request an optional inspection on serious candidates, then negotiate after findings rather than against a single yard’s ask.",
    ],
    bikes: [
      "Rajasthan two-wheeler deals should include a daylight test ride, tyre age check, and clear RC papers. Keep budget for insurance renewal and a basic service.",
    ],
  },
  "banas-kantha": {
    title: "Buying used vehicles in Banaskantha",
    cars: [
      "Banaskantha buyers frequently compare Palanpur, Tharad, Kanodar, and Chhapi stock for hatchbacks and compact SUVs on the Ahmedabad corridor. Cross-check similar year/km cars across nearby towns.",
      "Verify RC match, insurance, and hypothecation clearance before payment. Use Reecomm storefronts to shortlist photos first, then visit only serious matches.",
      "Request an optional 200-point inspection when offered — structure and engine checks matter more than cosmetic polish on older highway cars.",
    ],
    bikes: [
      "Used bikes in Banaskantha should have clear ownership papers, a cold-start test, and tyre/brake life checks before you negotiate.",
    ],
  },
  delhi: {
    title: "Buying used vehicles in Delhi",
    cars: [
      "Delhi and NCR used-car buyers should shortlist only when live stock is listed on Reecomm — compare year, kilometres, ownership, and fuel type before travelling across the city.",
      "Verify RC match, insurance, challans, and hypothecation clearance. Prefer verified consultant storefronts over informal classifieds, especially for SUVs and high-demand hatchbacks.",
      "Request an optional 200-point inspection when available. After monsoon seasons, check underbody rust, carpets, and flood indicators carefully.",
    ],
    bikes: [
      "Delhi two-wheeler buyers should confirm RC ownership, tyre age, and a daylight test ride. Inquire through Reecomm when consultant stock is live in Delhi/NCR.",
    ],
  },
};

/**
 * Structured local buying tips for stocked city landings (AdSense unique-value signal).
 */
export function buildCityBuyingNotes(
  city = "",
  { isTwoWheeler = false, brand = "", model = "", topModels = [] } = {},
) {
  const key = placeKey(city);
  if (!key) return null;
  const entry = CITY_BUYING_NOTES[key];
  const subject = cleanJoin([brand, model]) || (isTwoWheeler ? "bikes" : "cars");
  const modelSnippet = formatModelList(topModels);
  if (!entry) {
    const label = String(city).trim();
    if (!label) return null;
    const modelLine = modelSnippet
      ? ` Live stock near ${label} often includes ${modelSnippet} — compare year, kilometres, and price before you travel.`
      : ` Compare at least two similar year and kilometre options in and around ${label}.`;
    return {
      title: `Buying used ${subject} in ${label}`,
      paragraphs: [
        `When buying used ${subject} near you in ${label}, shortlist verified consultant listings with clear photos and prices, then confirm RC ownership, insurance, and challan status before payment.${modelLine}`,
        `Request an inspection when available on Reecomm, and only negotiate after you have seen the vehicle in person — avoid cash-only deals without document match.`,
      ],
    };
  }
  const paragraphs = isTwoWheeler
    ? entry.bikes?.length
      ? entry.bikes
      : entry.cars
    : entry.cars;
  return {
    title: entry.title,
    paragraphs: paragraphs || [],
  };
}

/**
 * Slugify a display name for search landing paths.
 */
export function slugifyLandingSegment(value = "") {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Inventory-style related links for brand / model / city landings.
 */
export function buildRelatedInventoryLinks({
  brand = "",
  model = "",
  city = "",
  isTwoWheeler = false,
  placeLinks = [],
  currentPath = "",
  max = 12,
} = {}) {
  const brandT = String(brand || "").trim();
  const modelT = String(model || "").trim();
  const cityT = String(city || "").trim();
  const brandSlug = slugifyLandingSegment(brandT);
  const modelSlug = slugifyLandingSegment(modelT);
  const citySlug = slugifyLandingSegment(cityT);
  const kind = isTwoWheeler ? "two-wheelers" : "cars";
  const unit = isTwoWheeler ? "bikes" : "cars";
  const unitLabel = isTwoWheeler ? "Bikes" : "Cars";
  const links = [];
  const seen = new Set();

  const push = (label, href) => {
    if (!label || !href || href === currentPath || seen.has(href)) return;
    if (links.length >= max) return;
    seen.add(href);
    links.push({ label, href });
  };

  if (citySlug) {
    push(
      `Used ${unit} in ${cityT}`,
      `/search/buy-used-${isTwoWheeler ? "two-wheelers" : "cars"}-${citySlug}`,
    );
  }
  if (brandSlug && citySlug) {
    push(
      `Used ${brandT} ${unitLabel} in ${cityT}`,
      `/search/buy-used-${brandSlug}-${kind}-${citySlug}`,
    );
  }
  if (brandSlug && modelSlug) {
    push(
      `Used ${brandT} ${modelT}`,
      `/search/buy-used-${brandSlug}-${modelSlug}-${kind}`,
    );
  }
  if (brandSlug) {
    push(`Used ${brandT} ${unitLabel}`, `/search/buy-used-${brandSlug}-${kind}`);
  }
  if (brandSlug && modelSlug && citySlug) {
    push(
      `Used ${brandT} ${modelT} in ${cityT}`,
      `/search/buy-used-${brandSlug}-${modelSlug}-${kind}-${citySlug}`,
    );
  }

  for (const item of placeLinks || []) {
    if (!item?.href || !item?.label) continue;
    // Prefer sibling GEO links (same place / brand family)
    push(item.label, item.href);
  }

  return links.slice(0, max);
}

/**
 * Resolve slug to a canonical redirect target, or null.
 */
export function resolveSearchSlugRedirect(slug) {
  if (!slug || typeof slug !== "string") return null;

  // Collapse accidental synonym expansion loops (e.g. santro-xing-xing-xing…)
  const collapsed = collapseRepeatedSlugSegments(slug);
  if (collapsed && collapsed !== slug) {
    return collapsed;
  }

  if (SEARCH_SLUG_REDIRECTS[slug]) {
    return SEARCH_SLUG_REDIRECTS[slug];
  }

  const cretaCity = slug.match(/^buy-used-creta-cars-(.+)$/);
  if (cretaCity) {
    return `buy-used-hyundai-creta-cars-${cretaCity[1]}`;
  }

  // Only bare "santro" / "santro-xing" (no brand prefix) → hyundai-santro-xing
  const santroOnly = slug.match(
    /^buy-used-santro(?:-xing)?-cars(?:-(.+))?$/
  );
  if (santroOnly) {
    const cityPart = santroOnly[1] ? `-${santroOnly[1]}` : "";
    return `buy-used-hyundai-santro-xing-cars${cityPart}`;
  }

  const marutiShortcut = slug.match(/^buy-used-maruti(?!-suzuki)(.*)$/);
  if (marutiShortcut) {
    return `buy-used-maruti-suzuki${marutiShortcut[1]}`;
  }

  const modelShortcut = resolveModelShortcut(slug);
  if (modelShortcut) return modelShortcut;

  // Pure two-wheeler brands accidentally requested with -cars (e.g. buy-used-hero-cars-ahmedabad -> buy-used-hero-two-wheelers-ahmedabad)
  const twBrandCarsMatch = slug.match(/^buy-used-(hero(?:-electric)?|ktm|tvs|bajaj|royal-enfield|yamaha|ather|ola|kawasaki|harley-davidson|ducati|triumph|aprilia|vespa|jawa|yezdi|benelli)-cars(?:-(.+))?$/);
  if (twBrandCarsMatch) {
    const brand = twBrandCarsMatch[1];
    const city = twBrandCarsMatch[2] ? `-${twBrandCarsMatch[2]}` : "";
    return `buy-used-${brand}-two-wheelers${city}`;
  }

  const bikeCity = slug.match(/^buy-used-bikes?-(.+)$/);
  if (bikeCity) {
    return `buy-used-two-wheelers-${bikeCity[1]}`;
  }

  const motoCity = slug.match(/^buy-used-motorcycles?-(.+)$/);
  if (motoCity) {
    return `buy-used-two-wheelers-${motoCity[1]}`;
  }

  return canonicalizeSearchSlug(slug);
}

/**
 * Collapse duplicated hyphen segments: santro-xing-xing-xing → santro-xing
 */
function collapseRepeatedSlugSegments(slug) {
  if (!slug || typeof slug !== "string") return null;
  let next = slug;
  let prev = "";
  while (next !== prev) {
    prev = next;
    next = next.replace(/(-[a-z0-9]+)\1+/gi, "$1");
  }
  return next !== slug ? next : null;
}

/**
 * If slug contains a known misspelling, return canonical slug; else null.
 */
export function canonicalizeSearchSlug(slug) {
  if (!slug || typeof slug !== "string") return null;
  let next = slug;
  let changed = false;
  for (const [from, to] of Object.entries({
    ...MODEL_SLUG_SYNONYMS,
    ...CITY_SLUG_SYNONYMS,
  })) {
    if (from.toLowerCase() === to.toLowerCase()) continue;

    const escapedFrom = from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const escapedTo = to.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    // If "to" already contains "from" (santro → santro-xing), skip when
    // the expanded form is already present to avoid infinite redirects.
    if (to.toLowerCase().includes(from.toLowerCase())) {
      const alreadyExpanded = new RegExp(
        `(^|-)${escapedTo}(-|$)`,
        "i"
      );
      if (alreadyExpanded.test(next)) continue;
    }

    const re = new RegExp(`(^|-)${escapedFrom}(-|$)`, "i");
    if (re.test(next)) {
      next = next.replace(re, `$1${to}$2`);
      changed = true;
    }
  }
  return changed && next !== slug ? next : null;
}

function displayVehicleLabel(vehicleWord, isTwoWheeler) {
  if (isTwoWheeler) return "Bikes";
  return vehicleWord || "Cars";
}

/**
 * Extract unique top model names from prefetched vehicles for meta descriptions.
 */
export function extractTopModels(vehicles = [], limit = 4) {
  const seen = new Set();
  const models = [];
  for (const v of vehicles) {
    const maker = (v.makerName || v.makeName || "").trim();
    const model = (v.modelName || "").trim();
    if (!model) continue;
    const label = maker ? `${maker} ${model}` : model;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    models.push(label);
    if (models.length >= limit) break;
  }
  return models;
}

function formatModelList(models = []) {
  if (!models.length) return "";
  if (models.length === 1) return models[0];
  if (models.length === 2) return `${models[0]} and ${models[1]}`;
  return `${models.slice(0, -1).join(", ")}, and ${models[models.length - 1]}`;
}

/**
 * @param {object} opts
 */
export function buildSearchLandingSeo({
  brand = "",
  model = "",
  city = "",
  vehicleWord = "Cars",
  typePart = "",
  budgetPart = "",
  totalCount = 0,
  isHub = false,
  topModels = [],
  sampleVehicles = [],
  minPrice = null,
} = {}) {
  const count =
    typeof totalCount === "number" && totalCount > 0 ? totalCount : 0;
  const minPriceNum = Number(minPrice);
  const hasMinPrice = Number.isFinite(minPriceNum) && minPriceNum > 0;
  const startingFromBit = hasMinPrice
    ? minPriceNum >= 100000
      ? ` starting from ₹${(minPriceNum / 100000).toFixed(2).replace(/\.00$/, "")}L`
      : ` starting from ₹${minPriceNum.toLocaleString("en-IN")}`
    : "";
  const brandT = (brand || "").trim();
  const modelT = (model || "").trim();
  const cityT = (city || "").trim();
  const typeT = (typePart || "").trim();
  const budgetT = (budgetPart || "").trim();
  const isTwoWheeler = vehicleWord === "Two Wheelers";
  const vw = displayVehicleLabel(vehicleWord, isTwoWheeler);
  const vwLower = isTwoWheeler ? "bikes" : (vehicleWord || "Cars").toLowerCase();
  /** Prefer exact count in meta when known; fall back to N+ only as a soft cue. */
  const countExact = count > 0 ? `${count} ` : "";
  const countBit = count > 0 ? `${count} ` : "";

  /** Document title only — city / model pages use "| Reecomm"; keep count + city when shortening. */
  const withBrand = (core) => {
    let shortCore = String(core || "")
      .replace(/, Second Hand$/i, "")
      .replace(/\s+/g, " ")
      .trim();
    let title = `${shortCore} | Reecomm`;
    if (title.length <= 65) return title;
    shortCore = shortCore
      .replace(` ${vw}`, "")
      .replace(/\s+/g, " ")
      .trim();
    return `${shortCore} | Reecomm`;
  };

  /** Brand-only / hub titles: "... on Reecomm" (no pipe suffix). */
  const withOnReecomm = (core) => {
    let shortCore = String(core || "")
      .replace(/\s+on Reecomm$/i, "")
      .replace(/, Second Hand$/i, "")
      .replace(/\s+/g, " ")
      .trim();
    let title = `${shortCore} on Reecomm`;
    if (title.length <= 65) return title;
    shortCore = shortCore
      .replace(` ${vw}`, "")
      .replace(/\s+/g, " ")
      .trim();
    return `${shortCore} on Reecomm`;
  };

  if (isHub && !brandT && !modelT && !cityT && !typeT && !budgetT) {
    const hubTitle = isTwoWheeler
      ? "Buy Used Bikes in India | Reecomm"
      : count > 0
        ? withOnReecomm(`${count} Used Cars for Sale`)
        : "Buy Used Cars on Reecomm";
    const hubH1 = isTwoWheeler
      ? "Buy Used Bikes in India"
      : "Buy Used Cars";
    const hubDescription = isTwoWheeler
      ? "Buy used bikes and used two-wheelers in India on Reecomm. Compare verified two-wheeler listings with prices, photos, and inspection reports before you buy."
      : `Browse ${countBit}used cars across India on Reecomm. Compare verified listings with prices, photos, and inspection reports before you buy.`;
    return {
      title: hubTitle,
      h1: hubH1,
      description: truncateMeta(hubDescription),
      totalCount: count,
    };
  }

  // Brand-only (no city) — title ends with "on Reecomm"; H1 stays via formatOfficialHeading
  if (brandT && !modelT && !cityT && !typeT && !budgetT) {
    const lead = formatInventoryLead({
      count,
      brand: brandT,
      isTwoWheeler,
    });
    const modelBit = topModels.slice(0, 2).join(", ");
    const brandLead = count > 0 ? `${count} used` : "Used";
    const description =
      hasMinPrice || modelBit
        ? `${brandLead} ${brandT} ${vwLower} on Reecomm${startingFromBit}${
            modelBit ? ` — ${modelBit} & more` : ""
          }. Photos & inspection reports.`
        : `${brandLead} ${brandT} ${vwLower} on Reecomm. Compare photos, prices, fuel type & inspection reports.`;
    return {
      title: withOnReecomm(lead || `Used ${brandT} ${vw}`),
      h1: `Buy Used ${brandT} ${vw}`,
      description: truncateMeta(description),
      totalCount: count,
    };
  }

  // Visible H1 stays legacy phrasing (no UI change)
  let h1 = "";
  let titleCore = "";
  /** Brand/model without city also use "on Reecomm". */
  let useOnReecomm = false;

  if (cityT && brandT && modelT) {
    h1 = `Used ${brandT} ${modelT} near you in ${cityT}`;
    titleCore = formatInventoryLead({
      count,
      brand: brandT,
      model: modelT,
      place: cityT,
      isTwoWheeler,
    });
  } else if (cityT && brandT && !modelT) {
    h1 = `Used ${brandT} ${vw} near you in ${cityT}`;
    titleCore = formatInventoryLead({
      count,
      brand: brandT,
      place: cityT,
      isTwoWheeler,
    });
  } else if (cityT && !brandT && !modelT && !budgetT) {
    h1 = `Buy Used ${vw} near you in ${cityT}`;
    titleCore =
      count > 0
        ? `${count} Used ${vw} in ${cityT}`
        : `Used ${vw} in ${cityT}`;
  } else if (brandT && modelT && !cityT) {
    h1 = `Buy Used ${brandT} ${modelT} ${vw}`;
    titleCore = `Used ${brandT} ${modelT} ${vw} for Sale`;
    useOnReecomm = false;
  } else {
    h1 = cleanJoin([
      "Buy Used",
      typeT,
      brandT,
      modelT,
      vw,
      budgetT,
      cityT ? `in ${cityT}` : "",
    ]);
    titleCore = cleanJoin([
      count > 0 ? `${count} Used` : "Used",
      typeT,
      brandT,
      modelT,
      vw,
      budgetT,
      cityT ? `in ${cityT}` : "",
    ]).replace(/\s+,/g, ",");
    useOnReecomm = !cityT;
  }

  let title = useOnReecomm
    ? withOnReecomm(titleCore || h1)
    : withBrand(titleCore || h1);

  const subject = cleanJoin([
    typeT.toLowerCase(),
    brandT.toLowerCase(),
    modelT.toLowerCase(),
    vwLower,
    cityT ? `in ${cityT}` : "",
  ]);

  const fallbackLead = count > 0 ? `${count} used` : "Used";
  let description = cityT
    ? `${fallbackLead} ${subject} near you in ${cityT} on Reecomm${startingFromBit}. Compare prices, photos & inspection reports.`
    : `${fallbackLead} ${subject} on Reecomm${startingFromBit}. Compare prices, photos & inspection reports.`;

  if (count > 0 && (brandT || modelT) && !typeT && !budgetT) {
    const lead = formatInventoryLead({
      count,
      brand: brandT,
      model: modelT,
      place: cityT,
      isTwoWheeler,
    });
    if (lead) {
      if (!(brandT && modelT && !cityT)) {
        title = cityT ? withBrand(lead) : withOnReecomm(lead);
      }
      // Do not overwrite h1 — visible heading stays unchanged
      const shortSamples = (sampleVehicles || [])
        .slice(0, 2)
        .map((v) =>
          [v?.yearOfMfg || v?.year || "", formatFuelLabel(v?.fuelType)]
            .filter(Boolean)
            .join(" ")
            .toLowerCase(),
        )
        .filter(Boolean);
      const uniqueShortSamples = [...new Set(shortSamples)];
      const sampleBit = uniqueShortSamples.length
        ? count > uniqueShortSamples.length
          ? `${uniqueShortSamples.join(", ")} & more`
          : uniqueShortSamples.join(", ")
        : "";
      const vwSingularOrPlural =
        count === 1
          ? isTwoWheeler
            ? "two-wheeler"
            : "car"
          : vwLower;
      // Count hub + starting price when inventory has a real min
      const priceClause = startingFromBit
        ? `${count} used ${cleanJoin([
            brandT,
            modelT,
            vwSingularOrPlural,
          ])}${cityT ? ` in ${cityT}` : ""} on Reecomm${startingFromBit}`
        : "";
      const nearBit = cityT ? " near you" : "";
      if (priceClause && sampleBit) {
        description = `${priceClause} — ${sampleBit}. Photos & inspection reports.`;
      } else if (priceClause) {
        description = `${priceClause} — verified listings with photos & inspection reports.`;
      } else if (sampleBit) {
        description = `${count} used ${cleanJoin([brandT, modelT, vwLower])}${cityT ? ` in ${cityT}` : ""}${nearBit} on Reecomm — ${sampleBit}. Photos & inspection reports.`;
      } else {
        description = `${count} used ${cleanJoin([brandT, modelT, vwLower])}${cityT ? ` in ${cityT}` : ""}${nearBit} on Reecomm. Compare photos, prices & inspection reports.`;
      }
    }
  }

  const samples = (sampleVehicles || []).slice(0, 3);
  const usedInventoryLead =
    count > 0 && (brandT || modelT) && !typeT && !budgetT;
  if (!usedInventoryLead && (hasMinPrice || topModels.length)) {
    const sampleLead = count > 0 ? `${count} used` : "Used";
    const modelBit = topModels.slice(0, 2).join(", ");
    description = `${sampleLead} ${subject} on Reecomm${startingFromBit}${
      modelBit ? ` — ${modelBit} & more` : ""
    }. Photos & inspection reports.`;
  } else if (!usedInventoryLead && samples.length) {
    const bits = samples.map((v) => {
      const year = v.yearOfMfg || v.year || "";
      const modelName = v.modelName || "";
      const fuel = formatFuelLabel(v.fuelType);
      const owner = formatOwnerLabel(v.ownership);
      const price = formatShortPrice(v.price);
      return [year, modelName, fuel, owner, price].filter(Boolean).join(", ");
    });
    const sampleLead = count > 0 ? `${count} used` : "Used";
    description = `${sampleLead} ${subject} on Reecomm — ${bits[0]}. Compare photos, fuel, ownership & inspection.`;
  } else if (!usedInventoryLead) {
    const modelSnippet = topModels.slice(0, 2).join(", ");
    if (cityT && modelSnippet) {
      description = `${fallbackLead} ${vwLower} in ${cityT} on Reecomm${startingFromBit} — ${modelSnippet} & more. Photos & inspection reports.`;
    } else if (cityT) {
      description = `${fallbackLead} ${vwLower} in ${cityT} on Reecomm${startingFromBit}. Compare prices, photos & inspection reports.`;
    }
  }

  return {
    title,
    h1,
    description: truncateMeta(description),
    totalCount: count,
  };
}

function truncateMeta(text) {
  if (!text) return "";
  return text.length > 160 ? `${text.slice(0, 157).trim()}...` : text;
}

function formatFuelLabel(fuel) {
  if (!fuel) return "";
  return String(fuel)
    .replace(/_PLUS_/gi, "+")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\s*\+\s*/g, "+");
}

function formatOwnerLabel(ownership) {
  if (ownership == null || ownership === "") return "";
  const n = Number(ownership);
  if (Number.isNaN(n)) return String(ownership);
  const suffix = n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th";
  return `${n}${suffix} Owner`;
}

function formatShortPrice(price) {
  if (price == null || price === "") return "";
  const num = Number(price);
  if (Number.isNaN(num)) return String(price);
  if (num >= 100000) {
    return `from ₹${(num / 100000).toFixed(2).replace(/\.00$/, "")}L`;
  }
  return `from ₹${num.toLocaleString("en-IN")}`;
}

/**
 * Human-readable line for one listing (links + crawlable lists).
 */
export function formatVehicleListingLine(v = {}) {
  const name =
    `${v.yearOfMfg || v.year || ""} ${v.makerName || v.makeName || ""} ${v.modelName || ""}`.trim() ||
    "Used Vehicle";
  const owner = formatOwnerLabel(v.ownership);
  const fuel = formatFuelLabel(v.fuelType);
  const price = (() => {
    if (v.price == null || v.price === "") return "";
    const num = Number(v.price);
    if (Number.isNaN(num)) return String(v.price);
    if (num >= 100000) {
      return `₹${(num / 100000).toFixed(2).replace(/\.00$/, "")}L`;
    }
    return `₹${num.toLocaleString("en-IN")}`;
  })();
  const specs = [owner, fuel, price].filter(Boolean).join(" · ");
  return specs ? `${name} — ${specs}` : name;
}

/**
 * Derive listing stats from sample vehicles for quotable SEO copy.
 */
export function deriveListingStats(vehicles = [], totalCount = 0) {
  const safeVehicles = Array.isArray(vehicles) ? vehicles : [];
  const prices = safeVehicles
    .map((v) => Number(v?.price))
    .filter((n) => Number.isFinite(n) && n > 0);
  const years = safeVehicles
    .map((v) => Number(v?.yearOfMfg || v?.year))
    .filter((n) => Number.isFinite(n) && n > 1990);
  const fuels = [
    ...new Set(
      safeVehicles
        .map((v) => String(v?.fuelType || "").replace(/_/g, " ").trim())
        .filter(Boolean),
    ),
  ].slice(0, 3);

  return {
    totalCount: totalCount > 0 ? totalCount : safeVehicles.length || 0,
    minPrice: prices.length ? Math.min(...prices) : null,
    maxPrice: prices.length ? Math.max(...prices) : null,
    minYear: years.length ? Math.min(...years) : null,
    maxYear: years.length ? Math.max(...years) : null,
    fuels,
  };
}

function formatInr(n) {
  if (n == null || Number.isNaN(Number(n))) return null;
  return `₹${Number(n).toLocaleString("en-IN")}`;
}

/**
 * Unique intro copy for landing pages (SEO body content) — stats-driven for all brands/cities.
 */
export function buildSearchLandingIntro({
  brand = "",
  model = "",
  city = "",
  vehicleWord = "Cars",
  budgetPart = "",
  totalCount = 0,
  isHub = false,
  sampleVehicles = [],
} = {}) {
  const isTwoWheeler = vehicleWord === "Two Wheelers";
  const vw = displayVehicleLabel(vehicleWord, isTwoWheeler).toLowerCase();
  const brandT = (brand || "").trim();
  const modelT = (model || "").trim();
  const cityT = (city || "").trim();
  const stats = deriveListingStats(sampleVehicles, totalCount);
  const count = stats.totalCount > 0 ? stats.totalCount : null;

  if (isHub && !brandT && !modelT && !cityT) {
    return isTwoWheeler
      ? "Find verified used bikes, scooters, and motorcycles listed by trusted consultants across India. Every listing on Reecomm can include inspection details, transparent pricing, and direct seller contact — so you buy with confidence, not guesswork."
      : "Find verified used cars listed by trusted automotive consultants across India. Reecomm helps you compare second-hand cars with real photos, fair prices, and optional inspection reports — a safer way to buy than unverified classifieds.";
  }

  const subject = cleanJoin([
    brandT,
    modelT,
    vw,
    budgetPart,
    cityT ? `in ${cityT}` : "",
  ]);
  const countLead = formatInventoryLead({
    count: stats.totalCount,
    brand: brandT,
    model: modelT,
    place: cityT,
    isTwoWheeler,
  });
  const countLine = countLead
    ? `${capitalizeLead(countLead)} on Reecomm.`
    : count
      ? `Browse ${count}+ used ${subject} on Reecomm.`
      : `Browse used ${subject} on Reecomm.`;

  const priceBand =
    stats.minPrice != null && stats.maxPrice != null
      ? stats.minPrice === stats.maxPrice
        ? ` Listed prices around ${formatInr(stats.minPrice)}.`
        : ` Current listings range from about ${formatInr(stats.minPrice)} to ${formatInr(stats.maxPrice)}.`
      : "";

  const yearBand =
    stats.minYear != null && stats.maxYear != null
      ? stats.minYear === stats.maxYear
        ? ` Available model years include ${stats.minYear}.`
        : ` Available model years span ${stats.minYear}–${stats.maxYear}.`
      : "";

  const fuelLine =
    stats.fuels.length > 0
      ? ` Common fuel options on this page: ${stats.fuels.join(", ")}.`
      : "";

  const localLine = cityT
    ? ` Compare verified pre-owned ${vw} in ${cityT} from automotive consultants and sellers — with photos, transparent pricing, and optional inspection reports.`
    : ` Compare verified listings with photos, transparent pricing, and optional inspection reports.`;

  const trustLine =
    " Send an inquiry directly from the listing and verify RC, insurance, and condition before you decide.";

  const howReecomm =
    count && cityT
      ? ` Reecomm is a used-vehicle marketplace for verified automotive consultants — browse live ${vw} stock in ${cityT}, compare photos and prices, then inquire securely instead of relying on unverified classifieds.`
      : count
        ? ` Reecomm is a used-vehicle marketplace for verified automotive consultants — compare photos, prices, and optional inspection reports, then inquire securely.`
        : "";

  return `${countLine}${priceBand}${yearBand}${fuelLine}${localLine}${trustLine}${howReecomm}`;
}

/**
 * Contextual FAQ items + FAQPage schema — parameterized for every brand/model/city.
 */
export function buildSearchLandingFaq({
  brand = "",
  model = "",
  city = "",
  vehicleWord = "Cars",
  isHub = false,
  sampleVehicles = [],
  totalCount = 0,
} = {}) {
  const isTwoWheeler = vehicleWord === "Two Wheelers";
  const vw = displayVehicleLabel(vehicleWord, isTwoWheeler).toLowerCase();
  const brandT = (brand || "").trim();
  const modelT = (model || "").trim();
  const cityT = (city || "").trim();
  const stats = deriveListingStats(sampleVehicles, totalCount);
  const subject = cleanJoin([brandT, modelT]) || vw;
  const phrase = searchPhraseName(brandT, modelT) || subject;
  const whereLabel = cityT ? `${phrase} in ${cityT}` : phrase;
  const singularLead = formatInventoryLead({
    count: 1,
    brand: brandT,
    model: modelT,
    place: cityT,
    isTwoWheeler,
  });
  const buyTarget = singularLead
    ? singularLead.replace(/\bcars\b/gi, "car").replace(/\bbikes\b/gi, "bike")
    : "";
  const buyQuestion = buyTarget
    ? `Where can I buy a ${buyTarget}?`
    : cityT
      ? `Where can I buy used ${whereLabel}?`
      : `Where can I buy used ${subject} on Reecomm?`;

  const items = [];

  if (isHub) {
    items.push({
      question: isTwoWheeler
        ? "Where can I buy verified used bikes in India?"
        : "Where can I buy verified used cars in India?",
      answer: isTwoWheeler
        ? "Reecomm lists verified used bikes, scooters, and motorcycles from trusted consultants across India. You can filter by brand, city, and budget, then send an inquiry directly from the listing."
        : "Reecomm lists verified used cars from trusted automotive consultants across India. Browse by brand, city, fuel type, and budget, then contact the seller through a secure inquiry.",
    });
  } else {
    items.push({
      question: buyQuestion,
      answer: cityT
        ? `Buy used ${whereLabel} on Reecomm: browse live consultant listings, compare photos and prices, then inquire before you travel. Prefer verified storefront stock over informal classifieds, and request an optional inspection when available.`
        : `Buy used ${subject} on Reecomm by browsing verified consultant listings, comparing photos and prices, requesting inspection when available, and sending a secure inquiry to the seller.`,
    });
  }

  const priceAnswer =
    stats.minPrice != null && stats.maxPrice != null
      ? cityT
        ? `On Reecomm, recent used ${subject} listings${cityT ? ` in ${cityT}` : ""} typically range from about ${formatInr(stats.minPrice)} to ${formatInr(stats.maxPrice)}, depending on year, variant, kilometres, and condition. Always compare similar listings and inspection findings before negotiating.`
        : `Recent used ${subject} listings on Reecomm typically range from about ${formatInr(stats.minPrice)} to ${formatInr(stats.maxPrice)}. Year, variant, kilometres, and condition drive the final price.`
      : `Used ${subject} prices depend on year, variant, kilometres driven, and city. Compare similar Reecomm listings and factor in inspection findings when negotiating.`;

  items.push({
    question: cityT
      ? `What is the used ${subject} price range in ${cityT}?`
      : `What affects the price of a used ${subject}?`,
    answer: priceAnswer,
  });

  items.push({
    question: "Are vehicles on Reecomm inspected?",
    answer:
      "Many listings include Reecomm inspection reports covering engine health, structural checks, OBD diagnostics, and tyre condition. Look for the inspection badge on the vehicle detail page before you inquire.",
  });

  items.push({
    question: isTwoWheeler
      ? "What documents should I check when buying a used bike?"
      : "What documents should I check when buying a used car?",
    answer: isTwoWheeler
      ? "Verify the RC, valid insurance, PUC, and that the seller name matches the RC. For bikes, also confirm there are no pending challans or finance hypothecation before payment."
      : "Verify the RC, insurance, PUC, service records, and that the seller name matches the RC. Check challan and loan status on the Vahan portal before making payment.",
  });

  if (cityT) {
    items.push({
      question: `Are these used ${subject} listings near me in ${cityT}?`,
      answer: `Yes — this Reecomm page shows used ${whereLabel} from verified consultants so you can shortlist near you in ${cityT}, compare photos and prices, request inspection when available, and inquire before you travel.`,
    });

    items.push({
      question: `Is Reecomm a safer way to buy used ${vw} near ${cityT}?`,
      answer: `Reecomm focuses on verified consultants and structured listings with optional inspection reports — helping reduce the risk of misleading ads. For buyers near ${cityT}, you can shortlist ${subject} online, inquire securely, and verify documents before payment.`,
    });

    const cityNotes = buildCityBuyingNotes(cityT, {
      isTwoWheeler,
      brand: brandT,
      model: modelT,
    });
    const tip =
      cityNotes?.paragraphs?.[0] ||
      `In ${cityT}, compare similar year and kilometre ${vw}, confirm RC match, and inspect before you pay.`;
    items.push({
      question: `What should ${cityT} buyers verify before paying for a used ${subject}?`,
      answer: `${tip} Always match the seller name to the RC, check insurance and challans, and use a Reecomm inquiry so the conversation stays on a structured listing.`,
    });
  } else {
    items.push({
      question: `Why buy used ${vw} on Reecomm instead of open classifieds?`,
      answer:
        "Reecomm focuses on verified consultants and structured listings with optional inspection reports — reducing the risk of misleading ads. Always verify documents and inspect before payment.",
    });
  }

  const safeItems = Array.isArray(items) ? items : [];
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: safeItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return { items, schema };
}

/**
 * Marketplace Organization / areaServed JSON-LD for search landings.
 */
export function buildSearchLandingOrgSchema({
  city = "",
  brand = "",
  model = "",
  canonical = "",
} = {}) {
  const cityT = (city || "").trim();
  const nameParts = ["Reecomm"];
  if (brand || model || cityT) {
    nameParts.push("Used");
    if (brand) nameParts.push(brand);
    if (model) nameParts.push(model);
    nameParts.push("Marketplace");
    if (cityT) nameParts.push(`— ${cityT}`);
  }

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Reecomm",
    url: "https://www.reecomm.com",
    logo: "https://www.reecomm.com/logo/logo1.webp",
    description:
      "Verified used cars and bikes marketplace with consultant storefronts and optional inspection reports.",
    telephone: "+91-84601-60697",
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "First Floor, Loriya Complex, Part B/D, Survey No 268/2, Chhapi, Palanpur Ahmedabad Highway",
      addressLocality: "Palanpur",
      addressRegion: "Gujarat",
      postalCode: "385210",
      addressCountry: "IN",
    },
    ...(cityT
      ? {
          areaServed: {
            "@type": "City",
            name: cityT,
          },
        }
      : {
          areaServed: [
            { "@type": "Country", name: "India" },
            { "@type": "State", name: "Gujarat" },
          ],
        }),
    ...(canonical ? { mainEntityOfPage: canonical } : {}),
  };
}

/**
 * Build ItemList schema with vehicle entries for rich results.
 */
export function buildSearchItemListSchema({
  title,
  description,
  canonical,
  vehicles = [],
  totalCount = 0,
  isTwoWheeler = false,
}) {
  const vehicleSchemaType = isTwoWheeler ? "Motorcycle" : "Car";
  const fallbackHub = isTwoWheeler
    ? `${BASE_URL}/search/buy-used-two-wheelers`
    : `${BASE_URL}/search/buy-used-cars`;

  const safeVehicles = Array.isArray(vehicles) ? vehicles : [];
  const itemListElement = safeVehicles.slice(0, 10).map((v, index) => {
    const name =
      `${v.yearOfMfg || v.year || ""} ${v.makerName || v.makeName || ""} ${v.modelName || ""}`.trim() ||
      "Used Vehicle";
    const slug = v.slug || v.id;
    const url = v.id
      ? `${BASE_URL}/vehicle/details/${slug}/${v.id}`
      : canonical;
    const rawImage =
      v.thumbnailUrl ||
      v.imageUrl ||
      (Array.isArray(v.vehiclePhotos) ? v.vehiclePhotos[0]?.url : null) ||
      null;
    const image = rawImage ? toCdnCardUrl(rawImage) : null;
    const price = v.price != null ? Number(v.price) : null;

    const vehicleItem = {
      "@type": vehicleSchemaType,
      name,
      url,
      ...(image ? { image } : {}),
      ...(v.yearOfMfg || v.year
        ? { vehicleModelDate: String(v.yearOfMfg || v.year) }
        : {}),
      ...(v.fuelType ? { fuelType: String(v.fuelType).replace(/_/g, " ") } : {}),
      ...(v.ownership != null && v.ownership !== ""
        ? { numberOfPreviousOwners: Number(v.ownership) || v.ownership }
        : {}),
      ...(price && !Number.isNaN(price)
        ? {
            offers: {
              "@type": "Offer",
              price: String(price),
              priceCurrency: "INR",
              availability: "https://schema.org/InStock",
              itemCondition: "https://schema.org/UsedCondition",
            },
          }
        : {}),
    };

    return {
      "@type": "ListItem",
      position: index + 1,
      url,
      name,
      item: vehicleItem,
    };
  });

  const count =
    typeof totalCount === "number" && totalCount > 0
      ? totalCount
      : vehicles.length;

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: title || "Used Vehicles on Reecomm",
    description: description || "Browse verified used vehicles for sale.",
    url: canonical || fallbackHub,
    numberOfItems: count,
    itemListElement,
  };
}

export { BASE_URL as SEO_BASE_URL };
