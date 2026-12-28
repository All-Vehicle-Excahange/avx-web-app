"use client";

import {
  ArrowRight,
  BadgeCheck,
  Bike,
  Car,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Flame,
  Headphones,
  Heart,
  HeartPulse,
  Landmark,
  LayoutGrid,
  Loader2,
  LogIn,
  LogOut,
  MapPin,
  ShieldCheck,
  Tag,
  TrendingUp,
  User,
  UserPlus,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Button from "@/components/ui/button";
import { useAuthStore } from "@/stores/useAuthStore";
import { logoutUser } from "@/services/auth.service";
import {
  getAndSearchMakers,
  getPopularMakers,
} from "@/services/filter";
import NavbarSearch from "@/components/layout/NavbarSearch";

/* ------------------------------------------------------------------ */
/*  Data — every link from the old drawer is preserved                 */
/* ------------------------------------------------------------------ */

const L = (label, href, description) => ({ label, href, description });

const TOOL_LINKS = [
  { ...L("E-Challan Check", "/vehicle-tools/e-challan-check", "Check pending challans"), icon: FileText },
  { ...L("RC Details", "/vehicle-tools/rc-check", "Registration details"), icon: ClipboardCheck },
  { ...L("Finance Check", "/vehicle-tools/finance-check", "Loan & hypothecation"), icon: Landmark },
  { ...L("Insurance Validity", "/vehicle-tools/insurance-check", "Policy status"), icon: ShieldCheck },
  { ...L("PUC & Fitness", "/vehicle-tools/puc-fitness-check", "PUC and fitness status"), icon: HeartPulse },
  { ...L("Vehicle Valuation", "/vehicle-tools/used-vehicle-valuation", "Know the right price"), icon: TrendingUp },
];

const CITY_LINKS = [
  L("India", "/search/buy-used-cars"),
  L("Delhi", "/search/buy-used-cars-delhi"),
  L("Mumbai", "/search/buy-used-cars-mumbai"),
  L("Ahmedabad", "/search/buy-used-cars-ahmedabad"),
  L("Bangalore", "/search/buy-used-cars-bangalore"),
  L("Pune", "/search/buy-used-cars-pune"),
  L("Surat", "/search/buy-used-cars-surat"),
  L("Hyderabad", "/search/buy-used-cars-hyderabad"),
  L("Jaipur", "/search/buy-used-cars-jaipur"),
  L("Vadodara", "/search/buy-used-cars-vadodara"),
  L("Chennai", "/search/buy-used-cars-chennai"),
  L("Kolkata", "/search/buy-used-cars-kolkata"),
  L("Rajkot", "/search/buy-used-cars-rajkot"),
  L("Palanpur", "/search/buy-used-cars-palanpur"),
  L("Gandhinagar", "/search/buy-used-cars-gandhinagar"),
  L("Noida", "/search/buy-used-cars-noida"),
  L("Gurgaon", "/search/buy-used-cars-gurgaon"),
  L("Thane", "/search/buy-used-cars-thane"),
  L("Indore", "/search/buy-used-cars-indore"),
  L("Nagpur", "/search/buy-used-cars-nagpur"),
  L("Ludhiana", "/search/buy-used-cars-ludhiana"),
  L("Nashik", "/search/buy-used-cars-nashik"),
  L("Chandigarh", "/search/buy-used-cars-chandigarh"),
  L("Lucknow", "/search/buy-used-cars-lucknow"),
];

const STATE_LINKS = [
  L("Used Cars in India", "/search/buy-used-cars"),
  L("Used Cars in Gujarat", "/search/buy-used-cars-gujarat"),
  L("Used Cars in Maharashtra", "/search/buy-used-cars-maharashtra"),
  L("Used Cars in Punjab", "/search/buy-used-cars-punjab"),
  L("Used Cars in Rajasthan", "/search/buy-used-cars-rajasthan"),
  L("Used Cars in Haryana", "/search/buy-used-cars-haryana"),
  L("Used Cars in Karnataka", "/search/buy-used-cars-karnataka"),
  L("Used Cars in Tamil Nadu", "/search/buy-used-cars-tamil-nadu"),
  L("Used Cars in Uttar Pradesh", "/search/buy-used-cars-uttar-pradesh"),
  L("Used Cars in Madhya Pradesh", "/search/buy-used-cars-madhya-pradesh"),
  L("Used Bikes in Delhi", "/search/buy-used-two-wheelers-delhi"),
  L("Used Bikes in Mumbai", "/search/buy-used-two-wheelers-mumbai"),
  L("Used Bikes in Ahmedabad", "/search/buy-used-two-wheelers-ahmedabad"),
  L("Used Bikes in Bangalore", "/search/buy-used-two-wheelers-bangalore"),
  L("Used Bikes in Pune", "/search/buy-used-two-wheelers-pune"),
  L("Used Bikes in Gujarat", "/search/buy-used-two-wheelers-gujarat"),
];

function getSections(sellHref) {
  return [
    {
      id: "cars",
      label: "Buy Used Cars",
      icon: Car,
      href: "/search/buy-used-cars",
      tagline: "Explore by brand, body type, budget and fuel.",
      groups: [
        {
          title: "Popular Brands",
          layout: "brands",
          vehicleType: "car",
          links: [
            L("Maruti Suzuki", "/search/buy-used-maruti-suzuki-cars"),
            L("Hyundai", "/search/buy-used-hyundai-cars"),
            L("Tata", "/search/buy-used-tata-cars"),
            L("Mahindra", "/search/buy-used-mahindra-cars"),
            L("Toyota", "/search/buy-used-toyota-cars"),
            L("Honda", "/search/buy-used-honda-cars"),
            L("Kia", "/search/buy-used-kia-cars"),
            L("Luxury Cars", "/search/buy-used-luxury-cars"),
          ],
        },
        {
          title: "Body Type",
          layout: "chips",
          links: [
            L("SUV", "/search/buy-used-suv-cars"),
            L("Sedan", "/search/buy-used-sedan-cars"),
            L("Hatchback", "/search/buy-used-hatchback-cars"),
            L("Luxury", "/search/buy-used-luxury-cars"),
          ],
        },
        {
          title: "Budget",
          layout: "chips",
          links: [
            L("Under ₹3 Lakh", "/search/buy-used-cars-under-3-lakhs"),
            L("Under ₹5 Lakh", "/search/buy-used-cars-under-5-lakhs"),
            L("Under ₹10 Lakh", "/search/buy-used-cars-under-10-lakhs"),
            L("Under ₹15 Lakh", "/search/buy-used-cars-under-15-lakhs"),
          ],
        },
        {
          title: "Fuel Type",
          layout: "chips",
          links: [
            L("Petrol", "/search/buy-used-petrol-cars"),
            L("Diesel", "/search/buy-used-diesel-cars"),
            L("CNG", "/search/buy-used-cng-cars"),
            L("Electric", "/search/buy-used-electric-cars"),
          ],
        },
        { title: "Popular Cities", layout: "chips", links: CITY_LINKS.slice(0, 10) },
      ],
    },
    {
      id: "bikes",
      label: "Buy Used Bikes",
      icon: Bike,
      href: "/search/buy-used-two-wheelers",
      tagline: "Bikes and scooters by brand, category and budget.",
      groups: [
        {
          title: "Popular Brands",
          layout: "brands",
          vehicleType: "bike",
          links: [
            L("Royal Enfield", "/search/buy-used-royal-enfield-two-wheelers"),
            L("Hero", "/search/buy-used-hero-two-wheelers"),
            L("TVS", "/search/buy-used-tvs-two-wheelers"),
            L("Bajaj", "/search/buy-used-bajaj-two-wheelers"),
            L("Yamaha", "/search/buy-used-yamaha-two-wheelers"),
            L("OLA Electric", "/search/buy-used-ola-two-wheelers"),
          ],
        },
        {
          title: "Categories",
          layout: "chips",
          links: [
            L("All Two-Wheelers", "/search/buy-used-two-wheelers"),
            L("Electric 2W", "/search/buy-used-electric-two-wheelers"),
            L("Scooters", "/search/buy-used-scooter-two-wheelers"),
            L("Sports Bikes", "/search/buy-used-sports-bikes-two-wheelers"),
          ],
        },
        {
          title: "Budget",
          layout: "chips",
          links: [
            L("Under ₹50,000", "/search/buy-used-two-wheelers-under-50k"),
            L("Under ₹1 Lakh", "/search/buy-used-two-wheelers-under-1-lakh"),
            L("Under ₹2 Lakh", "/search/buy-used-two-wheelers-under-2-lakh"),
          ],
        },
      ],
    },
    {
      id: "browse",
      label: "All Vehicles",
      icon: LayoutGrid,
      href: "/search",
      tagline: "Every car and bike, in one place.",
      groups: [
        {
          title: "Browse",
          layout: "cards",
          links: [
            L("Buy Used Cars", "/search/buy-used-cars"),
            L("Buy Used Bikes", "/search/buy-used-two-wheelers"),
            L("Trending Vehicles", "/search?sort=trending"),
            L("Trending Bikes", "/search/buy-used-two-wheelers?sort=trending"),
          ],
        },
        {
          title: "Popular Categories",
          layout: "chips",
          links: [
            L("SUVs", "/search?bodyType=suv"),
            L("Sedans", "/search?bodyType=sedan"),
            L("Hatchbacks", "/search?bodyType=hatchback"),
            L("Luxury Cars", "/search?budget=50-200"),
            L("Electric Cars", "/search?fuelType=Electric"),
          ],
        },
        { title: "Explore by City", layout: "chips", links: CITY_LINKS.slice(0, 10) },
      ],
    },
    {
      id: "trending",
      label: "Trending",
      icon: Flame,
      badge: "Hot",
      href: "/search?sort=trending",
      tagline: "What buyers are searching for right now.",
      groups: [
        {
          title: "Trending Now",
          layout: "cards",
          links: [
            L("Trending Vehicles", "/search?sort=trending"),
            L("Trending Bikes", "/search/buy-used-two-wheelers?sort=trending"),
            L("Used SUVs in Ahmedabad", "/search/buy-used-cars-ahmedabad?bodyType=suv"),
            L("Luxury Cars in Ahmedabad", "/search/buy-used-cars-ahmedabad?budget=50-200"),
          ],
        },
        {
          title: "Popular Searches",
          layout: "chips",
          links: [
            L("Used Cars in Ahmedabad", "/search/buy-used-cars-ahmedabad"),
            L("Used Cars in Surat", "/search/buy-used-cars-surat"),
            L("Used Cars in Vadodara", "/search/buy-used-cars-vadodara"),
            L("Used Cars in Mumbai", "/search/buy-used-cars-mumbai"),
            L("Used Cars in Delhi", "/search/buy-used-cars-delhi"),
          ],
        },
        {
          title: "Trending Brands",
          layout: "chips",
          links: [
            L("Tata", "/search/buy-used-tata-cars"),
            L("Hyundai", "/search/buy-used-hyundai-cars"),
            L("Mahindra", "/search/buy-used-mahindra-cars"),
            L("Toyota", "/search/buy-used-toyota-cars"),
            L("Kia", "/search/buy-used-kia-cars"),
          ],
        },
      ],
    },
    {
      id: "tools",
      label: "Vehicle Tools",
      icon: Wrench,
      href: "/vehicle-tools",
      tagline: "Quick and reliable checks for any vehicle.",
      groups: [
        { title: "All Checks", layout: "tools", links: TOOL_LINKS },
        {
          title: "More",
          layout: "chips",
          links: [
            L("All Vehicle Tools", "/vehicle-tools"),
            L("Saved Wishlist", "/user/details/wishlist"),
          ],
        },
      ],
    },
    {
      id: "sell",
      label: "Sell Your Vehicle",
      icon: Tag,
      href: sellHref,
      tagline: "Sell with inspection support and high-intent buyers.",
      groups: [
        {
          title: "Sell With Reecomm",
          layout: "cards",
          links: [
            L("Sell Your Vehicle", sellHref),
            L("Get Vehicle Inspected", "/inspection-request"),
            L("Become a Consultant", "/become-consultant"),
            L("Consultant Pricing Plans", "/consult/pricing"),
          ],
        },
        {
          title: "Why Sell With Reecomm",
          layout: "list",
          links: [
            L("Verified Marketplace", "/why-chose-us"),
            L("Inspection Support", "/inspection-process"),
            L("High Intent Buyers", "/aboutus"),
            L("Premium Visibility", "/why-chose-us"),
          ],
        },
      ],
    },
    {
      id: "consultants",
      label: "Consultants",
      icon: Users,
      href: "/consult/discovery",
      tagline: "Find verified consultants near you.",
      groups: [
        {
          title: "Find Consultants",
          layout: "cards",
          links: [
            L("All Consultants", "/consult/discovery"),
            L("Premium Consultants", "/consult/discovery?sort=recommended"),
            L("Verified Consultants", "/consult/discovery?sort=subscribers_high_low"),
            L("Reecomm Inspected Specialists", "/consult/discovery?service=AVX_Inspected_Specialists"),
          ],
        },
        {
          title: "By City",
          layout: "chips",
          links: ["Ahmedabad", "Surat", "Vadodara", "Mumbai", "Delhi"].map((city) =>
            L(city, `/consult/discovery?location=${city}`)
          ),
        },
        {
          title: "By Category",
          layout: "chips",
          links: [
            L("SUV Specialists", "/consult/discovery?service=SUV_Specialists"),
            L("Luxury Car Specialists", "/consult/discovery?service=Luxury_Car_Specialists"),
            L("Commercial Vehicle Specialists", "/consult/discovery?service=Commercial_Vehicle_Specialists"),
            L("EV Specialists", "/consult/discovery?service=EV_Specialists"),
          ],
        },
      ],
    },
    {
      id: "resources",
      label: "Resources",
      icon: Headphones,
      href: "/help",
      tagline: "About Reecomm, safety and support.",
      groups: [
        {
          title: "Company & Support",
          layout: "cards",
          links: [
            L("About Reecomm", "/aboutus"),
            L("Why Choose Reecomm", "/why-chose-us"),
            L("Inspection Process", "/inspection-process"),
            L("Safety & Transparency", "/safety-transparency"),
            L("Help Center", "/help"),
            L("Contact Us", "/contactus"),
            L("Blog", "/blog"),
          ],
        },
      ],
    },
  ];
}

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */

const ACCENT = "var(--color-fourth,#007bff)";

function DrawerLink({ item, onClose, className, children }) {
  if (!item.href && item.onClick) {
    return (
      <button type="button" onClick={item.onClick} className={className}>
        {children}
      </button>
    );
  }
  return (
    <Link prefetch={false} href={item.href} onClick={onClose} className={className}>
      {children}
    </Link>
  );
}


/* ------------------------------------------------------------------ */
/*  Popular Brands — makers API                                        */
/* ------------------------------------------------------------------ */

function slugify(value = "") {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Accept the common response shapes: res.data, res.data.data, res.data.makers, res.makers ... */
function extractMakerList(response) {
  const candidates = [
    response?.data,
    response?.data?.data,
    response?.data?.makers,
    response?.data?.items,
    response?.data?.results,
    response?.makers,
    response?.items,
    response,
  ];
  return candidates.find((item) => Array.isArray(item)) || [];
}

/**
 * Normalise one maker from the API into { id, name, slug, logo, vehicleType, isPopular }.
 * Field names are checked in several common forms, so if your API uses
 * e.g. `makerName` + `logoUrl`, it still works. If your logo field has a
 * different name, add it to the `logo` line below — that is the only change needed.
 */
function normalizeMaker(item, isPopular = false) {
  if (!item || typeof item !== "object") return null;
  const name =
    item.makeDisplay ||
    item.makeName ||
    item.name ||
    item.makerName ||
    item.brandName ||
    item.title ||
    item.label;
  if (!name) return null;

  const rawType = String(
    item.vehicleType || item.type || item.category || item.vehicleCategory || ""
  ).toLowerCase();

  return {
    id: item._id || item.id || item.makerId || slugify(name),
    name,
    slug: item.slug || slugify(name),
    logo:
      item.url ||
      item.logo ||
      item.logoUrl ||
      item.logo_url ||
      item.makeLogo ||
      item.makerLogo ||
      item.makeLogoUrl ||
      item.makerLogoUrl ||
      item.brandLogo ||
      item.image ||
      item.imageUrl ||
      item.icon ||
      null,
    vehicleType: rawType.includes("bike") || rawType.includes("two")
      ? "bike"
      : rawType.includes("car") || rawType.includes("four")
        ? "car"
        : null, // unknown type = show in both car and bike sections
    isPopular: Boolean(isPopular || item.isPopular || item.popular),
    href: item.href || null,
  };
}

function brandHref(brand, vehicleType) {
  if (brand.href) return brand.href;
  return vehicleType === "bike"
    ? `/search/buy-used-${brand.slug}-two-wheelers`
    : `/search/buy-used-${brand.slug}-cars`;
}

/**
 * Proper API call, based on your snippet:
 * popular makers first, then all makers, merged and de-duplicated.
 * One API failing does not break the other (Promise.allSettled).
 */
async function fetchMakers() {
  const [carMakersRes, bikeMakersRes] = await Promise.allSettled([
    getAndSearchMakers({ page: 1, limit: 100, bodyType: "FOUR_WHEELER" }),
    getAndSearchMakers({ page: 1, limit: 100, bodyType: "TWO_WHEELER" }),
  ]);

  const carMakers =
    carMakersRes.status === "fulfilled"
      ? extractMakerList(carMakersRes.value)
        .map((item) => {
          const norm = normalizeMaker(item, false);
          return norm ? { ...norm, vehicleType: "car" } : null;
        })
        .filter(Boolean)
      : [];

  const bikeMakers =
    bikeMakersRes.status === "fulfilled"
      ? extractMakerList(bikeMakersRes.value)
        .map((item) => {
          const norm = normalizeMaker(item, false);
          return norm ? { ...norm, vehicleType: "bike" } : null;
        })
        .filter(Boolean)
      : [];

  return [...carMakers, ...bikeMakers];
}

function _unusedOldFetchMakers() {
  const [makersRes, popularRes] = [null, null];

  const popular =
    popularRes.status === "fulfilled"
      ? extractMakerList(popularRes.value)
        .map((item) => normalizeMaker(item, true))
        .filter(Boolean)
      : [];

  const all =
    makersRes.status === "fulfilled" &&
      makersRes.value?.data &&
      Array.isArray(makersRes.value.data)
      ? makersRes.value.data
        .map((item) => normalizeMaker(item))
        .filter(Boolean)
      : makersRes.status === "fulfilled"
        ? extractMakerList(makersRes.value)
          .map((item) => normalizeMaker(item))
          .filter(Boolean)
        : [];

  const bySlug = new Map();
  // Popular first so they keep their position and badge,
  // then fill in logo/type details from the full list.
  [...popular, ...all].forEach((brand) => {
    const existing = bySlug.get(brand.slug);
    if (!existing) {
      bySlug.set(brand.slug, brand);
    } else {
      bySlug.set(brand.slug, {
        ...existing,
        logo: existing.logo || brand.logo,
        vehicleType: existing.vehicleType || brand.vehicleType,
        isPopular: existing.isPopular || brand.isPopular,
      });
    }
  });

  return [...bySlug.values()].sort((a, b) =>
    a.isPopular === b.isPopular
      ? a.name.localeCompare(b.name)
      : a.isPopular
        ? -1
        : 1
  );
}

function BrandCard({ brand, vehicleType, onClose }) {
  const [logoFailed, setLogoFailed] = useState(false);
  const showLogo = brand.logo && !logoFailed;

  return (
    <Link
      prefetch={false}
      href={brandHref(brand, vehicleType)}
      onClick={onClose}
      className="group relative flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white px-2 py-2.5 text-center shadow-sm transition-all duration-200 hover:border-[#4da3ff] hover:shadow-[0_6px_18px_rgba(0,123,255,0.2)]"
    >
      {/* logo */}
      <span className="flex h-10 w-12 shrink-0 items-center justify-center">
        {showLogo ? (
          // Plain <img> on purpose: API logo domains may not be allowed
          // in next.config images yet. Switch to next/image once they are.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={brand.logo}
            alt={`${brand.name} logo`}
            onError={() => setLogoFailed(true)}
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="text-sm font-semibold text-[#121212]">
            {brand.name.charAt(0)}
          </span>
        )}
      </span>
      <span className="line-clamp-1 text-xs font-semibold leading-tight text-[#121212]">
        {brand.name}
      </span>
    </Link>
  );
}

const CAR_PRIORITY = [
  "maruti suzuki",
  "hyundai",
  "mahindra",
  "toyota",
  "tata",
  "kia",
  "honda",
  "ford",
];

const BIKE_PRIORITY = [
  "honda",
  "hero",
  "tvs",
  "suzuki",
  "yamaha",
  "bajaj",
  "royal enfield",
  "ktm",
];

function BrandGrid({ group, brands, brandsLoading, onClose }) {
  const [showAll, setShowAll] = useState(false);

  const rawApiBrands = (brands || []).filter(
    (brand) => !brand.vehicleType || brand.vehicleType === group.vehicleType
  );
  const priority = group.vehicleType === "bike" ? BIKE_PRIORITY : CAR_PRIORITY;
  const apiBrands = [...rawApiBrands].sort((a, b) => {
    const aName = a.name.toLowerCase();
    const bName = b.name.toLowerCase();
    const aIdx = priority.findIndex((p) => aName.includes(p));
    const bIdx = priority.findIndex((p) => bName.includes(p));
    if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
    if (aIdx !== -1) return -1;
    if (bIdx !== -1) return 1;
    return 0;
  });
  const fallback = group.links.map((item) => ({
    id: item.label,
    name: item.label,
    slug: slugify(item.label),
    logo: null,
    isPopular: false,
    href: item.href,
  }));
  const list = apiBrands.length ? apiBrands : fallback;
  const visible = showAll ? list : list.slice(0, 8);

  if (brandsLoading && !apiBrands.length) {
    return (
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2.5 xl:grid-cols-8">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-4"
          >
            <div className="mx-auto h-14 w-full max-w-[112px] rounded-xl bg-white/10" />
            <div className="mx-auto mt-3 h-3 w-16 rounded bg-white/10" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2.5 xl:grid-cols-8">
        {visible.map((brand) => (
          <BrandCard
            key={brand.id}
            brand={brand}
            vehicleType={group.vehicleType}
            onClose={onClose}
          />
        ))}
      </div>
      {list.length > 8 && (
        <button
          type="button"
          onClick={() => setShowAll((value) => !value)}
          className="mt-3 inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-[var(--color-third,#bebebe)] transition hover:border-[#007bff]/70 hover:text-white"
        >
          {showAll ? "Show less" : `Show all brands (${list.length})`}
          <ChevronDown
            size={15}
            className={`transition ${showAll ? "rotate-180" : ""}`}
          />
        </button>
      )}
    </div>
  );
}

function GroupBlock({ group, onClose, brands, brandsLoading }) {
  return (
    <section>
      <h3 className="mb-3 text-[13px] font-medium text-[var(--color-third,#bebebe)]">
        {group.title}
      </h3>

      {group.layout === "brands" && (
        <BrandGrid
          group={group}
          brands={brands}
          brandsLoading={brandsLoading}
          onClose={onClose}
        />
      )}

      {group.layout === "cards" && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5 xl:grid-cols-3">
          {group.links.map((item) => (
            <DrawerLink
              key={item.label + item.href}
              item={item}
              onClose={onClose}
              className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-left text-sm font-medium text-white transition duration-200 hover:border-[#007bff]/60 hover:bg-white/[0.07]"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#007bff]/15 text-xs font-medium text-[#4da3ff]">
                {item.label.charAt(0)}
              </span>
              <span className="min-w-0 flex-1 truncate leading-snug">{item.label}</span>
              <ChevronRight
                size={15}
                className="shrink-0 text-white/30 transition group-hover:translate-x-0.5 group-hover:text-[#4da3ff]"
              />
            </DrawerLink>
          ))}
        </div>
      )}

      {group.layout === "tools" && (
        <div className="grid grid-cols-2 gap-2.5">
          {group.links.map((item) => {
            const Icon = item.icon || Wrench;
            const toolSvg =
              item.label.includes("Challan") ? "/echallan.svg" :
              item.label.includes("RC") ? "/rc.svg" :
              item.label.includes("Finance") ? "/finance.svg" :
              item.label.includes("Insurance") ? "/insurance.svg" :
              item.label.includes("PUC") ? "/puc.svg" :
              item.label.includes("Valuation") ? "/valuation.svg" : null;
            return (
              <DrawerLink
                key={item.label}
                item={item}
                onClose={onClose}
                className="group rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 text-left transition duration-200 hover:border-[#007bff]/60 hover:bg-white/[0.07]"
              >
                <span className="mb-2.5 grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-white">
                  {toolSvg ? (
                    <img
                      src={toolSvg}
                      alt=""
                      className="h-5 w-5 object-contain brightness-0 invert"
                    />
                  ) : (
                    <Icon size={18} />
                  )}
                </span>
                <span className="block text-sm font-medium text-white">{item.label}</span>
                {item.description && (
                  <span className="mt-0.5 block text-xs text-[var(--color-third,#bebebe)]">
                    {item.description}
                  </span>
                )}
              </DrawerLink>
            );
          })}
        </div>
      )}

      {group.layout === "chips" && (
        <div className="flex flex-wrap gap-2">
          {group.links.map((item) => (
            <DrawerLink
              key={item.label + item.href}
              item={item}
              onClose={onClose}
              className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[13px] font-medium text-[var(--color-third,#bebebe)] transition hover:border-[#007bff]/70 hover:bg-[#007bff]/10 hover:text-white"
            >
              {item.label}
            </DrawerLink>
          ))}
        </div>
      )}

      {group.layout === "list" && (
        <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
          {group.links.map((item) => (
            <DrawerLink
              key={item.label + item.href}
              item={item}
              onClose={onClose}
              className="group flex items-center gap-2 rounded-xl px-2 py-2 text-left text-sm text-[var(--color-third,#bebebe)] transition hover:bg-white/[0.04] hover:text-white"
            >
              <BadgeCheck size={16} className="shrink-0 text-[#4da3ff]" />
              {item.label}
            </DrawerLink>
          ))}
        </div>
      )}
    </section>
  );
}

function SeoDetails({ onClose }) {
  return (
    <details open className="group rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
      <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-medium text-[var(--color-third,#bebebe)] [&::-webkit-details-marker]:hidden">
        Popular searches · Cities &amp; States
        <ChevronDown size={16} className="transition group-open:rotate-180" />
      </summary>
      <div className="mt-4 space-y-4">
        <div className="flex flex-wrap gap-2">
          {CITY_LINKS.map((item) => (
            <DrawerLink
              key={item.href}
              item={item}
              onClose={onClose}
              className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-[var(--color-third,#bebebe)] transition hover:border-[#007bff]/70 hover:text-white"
            >
              Used Cars in {item.label}
            </DrawerLink>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {STATE_LINKS.map((item) => (
            <DrawerLink
              key={item.href}
              item={item}
              onClose={onClose}
              className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-[var(--color-third,#bebebe)] transition hover:border-[#007bff]/70 hover:text-white"
            >
              {item.label}
            </DrawerLink>
          ))}
        </div>
      </div>
    </details>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function HamburgerDrawer({
  open,
  onClose,
  locationLabel,
  onCompleteKyc,
}) {
  const { isLoggedIn, user, openLoginPopup, logout } = useAuthStore();
  const [activeId, setActiveId] = useState("cars"); // desktop panel
  const [mobileOpenId, setMobileOpenId] = useState("cars"); // mobile accordion
  const [brands, setBrands] = useState([]);
  const [brandsLoading, setBrandsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  const makersFetchedRef = useRef(false);
  const panelRef = useRef(null);
  const closeRef = useRef(null);

  const isConsultant =
    isLoggedIn &&
    ["CONSULTATION", "CONSULTANT_APPLICANT"].includes(user?.userRole);
  const isSeller =
    isLoggedIn &&
    ["USER_SELLER", "USER_SELLER_APPLICANT"].includes(user?.userRole);

  const welcomeName = isLoggedIn
    ? user?.consultationName || user?.firstname || "User"
    : "Guest";
  const roleLabel = !isLoggedIn
    ? "Guest"
    : isConsultant
      ? "Consultant"
      : isSeller
        ? "Seller"
        : "Buyer";

  const sellHref = !isLoggedIn
    ? "/become-seller"
    : isConsultant
      ? "/consult/dashboard/inventory"
      : "/user/details/myvehicle";

  const sections = useMemo(() => getSections(sellHref), [sellHref]);
  const activeSection =
    sections.find((section) => section.id === activeId) || sections[0];

  const handleSignIn = () => {
    onClose();
    openLoginPopup({
      entry_context: "home",
      trigger_action: "login_click",
      user_role_intent: "buyer",
    });
  };

  const handleRegister = () => {
    onClose();
    openLoginPopup();
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logoutUser();
    } catch (err) {
      console.error("Logout API error:", err);
    } finally {
      logout();
      setIsLoggingOut(false);
      setShowLogoutConfirm(false);
      onClose();
    }
  };

  const accountLinks = !isLoggedIn
    ? [
      { label: "Sign In / Register", icon: LogIn, onClick: handleSignIn },
      L("Sell Vehicle", "/become-seller"),
      L("Become Consultant", "/become-consultant"),
    ]
    : isConsultant
      ? [
        L("Dashboard", "/consult/dashboard/overview"),
        L("Inventory", "/consult/dashboard/inventory"),
        L("Inquiries", "/consult/dashboard/inquiries"),
        L("Storefront", "/consult/dashboard/storefront"),
        L("Analytics", "/consult/dashboard/analytics"),
        L("Billing", "/consult/dashboard/billing"),
      ]
      : [
        L("My Activity", "/user/details/myprofile"),
        L("Saved Vehicles", "/user/details/wishlist"),
        L(
          "Inquiries",
          isSeller
            ? "/user/details/received-inquiries"
            : "/user/details/sent-inquiries"
        ),
        L("Sell Your Vehicle", sellHref),
      ];

  /* Load popular brands when drawer opens if not already loaded */
  useEffect(() => {
    if (!open || brands.length > 0) return;
    setBrandsLoading(true);
    fetchMakers()
      .then(setBrands)
      .catch(() => setBrands([]))
      .finally(() => setBrandsLoading(false));
  }, [open, brands.length]);

  /* Esc key + body scroll lock + inert when closed */
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (panelRef.current) panelRef.current.inert = !open;
    if (open) closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!mounted) return null;

  return createPortal(
    <div
      className={`font-secondary fixed inset-0 z-[9999] [&_a]:cursor-pointer [&_button]:cursor-pointer [&_summary]:cursor-pointer ${open ? "visible" : "invisible pointer-events-none"}`}
      aria-hidden={!open}
    >
      {/* Backdrop — click outside to close */}
      <button
        type="button"
        aria-label="Close menu"
        onClick={onClose}
        className={`absolute inset-0 h-full w-full cursor-default bg-black/70 backdrop-blur-sm transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"
          }`}
      />

      {/* Drawer panel — slides in from the left */}
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Reecomm menu"
        className={`absolute inset-0 flex w-full flex-col overflow-hidden bg-[var(--color-secondary,#121212)] text-[var(--color-primary,#fff)] shadow-[30px_0_80px_rgba(0,0,0,0.55)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]  ${open ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        {/* Header */}
        <header className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#121212]/90 px-4 py-3 backdrop-blur sm:px-6 lg:grid lg:grid-cols-[1fr_minmax(0,36rem)_1fr]">
          <div className="flex items-center gap-3">
            <Link
              prefetch={false}
              href="/"
              onClick={onClose}
              className="inline-flex shrink-0 flex-col items-start rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 leading-none transition hover:border-white/25"
            >
              <img
                src="/logo/logo.webp"
                alt="Reecomm"
                className="h-5 w-auto object-contain"
              />
              <span className="mt-0.5 text-[7px] font-medium uppercase tracking-wider text-[var(--color-third,#bebebe)]">
                Product by Quba Infotech
              </span>
            </Link>
          </div>

          <div className="hidden lg:flex w-full justify-center">
            <div className="w-full max-w-xl">
              <NavbarSearch />
            </div>
          </div>

          {locationLabel && (
            <span className="ml-2 hidden items-center gap-1.5 text-sm text-[var(--color-third,#bebebe)] md:flex">
              <MapPin size={16} className="text-[#4da3ff]" />
              {locationLabel}
            </span>
          )}

          <div className="ml-auto flex items-center gap-2.5">
            <div className="relative group/account hidden sm:block">
              <button
                type="button"
                onClick={!isLoggedIn ? handleSignIn : undefined}
                className="flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 transition hover:border-white/25 cursor-pointer"
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#007bff] text-white">
                  <User size={16} />
                </span>
                <span className="hidden leading-tight text-left xl:block">
                  <span className="block text-[10px] text-[var(--color-third,#bebebe)]">
                    {isLoggedIn ? `Hello, ${welcomeName}` : "Sign in"}
                  </span>
                  <span className="block text-xs font-semibold text-white">
                    Account
                  </span>
                </span>
              </button>

              {/* Hover Account Dropdown */}
              <div className="invisible opacity-0 group-hover/account:visible group-hover/account:opacity-100 transition-all duration-200 absolute right-0 top-full pt-2 z-50 w-80">
                <div className="rounded-2xl border border-white/10 bg-[#141414] p-5 shadow-2xl">
                  {!isLoggedIn ? (
                    <button
                      type="button"
                      onClick={handleSignIn}
                      className="w-full rounded-full bg-white py-2.5 text-sm font-semibold text-[#121212] transition hover:bg-white/90 cursor-pointer"
                    >
                      Sign in
                    </button>
                  ) : (
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div>
                        <p className="text-[11px] text-[var(--color-third,#bebebe)]">Hello, {welcomeName}</p>
                        <p className="text-sm font-semibold text-white">{roleLabel}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowLogoutConfirm(true)}
                        className="flex items-center gap-1 text-xs font-medium text-red-400 hover:text-red-300 cursor-pointer"
                      >
                        <LogOut size={13} /> Logout
                      </button>
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-4 text-[13px]">
                    <div>
                      <p className="font-semibold text-white mb-2">Buyer Tools</p>
                      <div className="space-y-1.5 text-[var(--color-third,#bebebe)]">
                        <Link href="/user/details/wishlist" onClick={onClose} className="block hover:text-white">Saved Vehicles</Link>
                        <Link href="/user/details/sent-inquiries" onClick={onClose} className="block hover:text-white">My Inquiries</Link>
                      </div>
                    </div>
                    <div>
                      <p className="font-semibold text-white mb-2">Sell &amp; Earn</p>
                      <div className="space-y-1.5 text-[var(--color-third,#bebebe)]">
                        <Link href={sellHref} onClick={onClose} className="block hover:text-white">Sell Your Vehicle</Link>
                        <Link href="/inspection" onClick={onClose} className="block hover:text-white">Request Inspection</Link>
                      </div>
                    </div>
                    <div>
                      <p className="font-semibold text-white mb-2">Business</p>
                      <div className="space-y-1.5 text-[var(--color-third,#bebebe)]">
                        <Link href="/become-consultant" onClick={onClose} className="block hover:text-white">Become a Consultant</Link>
                        <Link href="/pricing" onClick={onClose} className="block hover:text-white">Consultant Pricing</Link>
                      </div>
                    </div>
                    <div>
                      <p className="font-semibold text-white mb-2">Support</p>
                      <div className="space-y-1.5 text-[var(--color-third,#bebebe)]">
                        <Link href="/help" onClick={onClose} className="block hover:text-white">Help Center</Link>
                        <Link href="/contact" onClick={onClose} className="block hover:text-white">Contact Reecomm</Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {onCompleteKyc && (
              <button
                type="button"
                onClick={onCompleteKyc}
                className="hidden rounded-full bg-[#007bff] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0066d6] sm:block"
              >
                Complete KYC
              </button>
            )}

            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-white transition hover:rotate-90 hover:border-[#007bff]/70 hover:bg-[#007bff]/15"
            >
              <X size={19} />
            </button>
          </div>
        </header>

        {/* Scrollable body */}
        <div className="relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {/* ---------- DESKTOP / LAPTOP ---------- */}
          <div className="hidden min-h-full lg:grid lg:grid-cols-[284px_minmax(0,1fr)] xl:grid-cols-[304px_minmax(0,1fr)_344px]">
            {/* 1) Navigation rail */}
            <nav
              aria-label="Menu sections"
              className="flex flex-col gap-1.5 border-r border-white/10 p-4"
            >
              <p className="px-2 pb-2 text-[13px] font-medium text-[var(--color-third,#bebebe)]">
                Menu
              </p>
              {sections.map((section, index) => {
                const Icon = section.icon;
                const isActive = section.id === activeId;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onMouseEnter={() => setActiveId(section.id)}
                    onFocus={() => setActiveId(section.id)}
                    onClick={() => setActiveId(section.id)}
                    className={`group flex items-center gap-3 rounded-2xl px-3.5 py-3 text-left text-[15px] font-medium transition duration-200 ${isActive
                      ? "border border-white/20 bg-white/10 text-white shadow-sm"
                      : "border border-transparent text-[var(--color-third,#bebebe)] hover:border-white/10 hover:bg-white/[0.04] hover:text-white"
                      }`}
                  >
                    <Icon size={19} className="shrink-0" />
                    <span className="flex-1">{section.label}</span>
                    {section.badge && (
                      <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-medium text-white">
                        {section.badge}
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-medium ${isActive ? "text-white/70" : "text-white/25"
                        }`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <ChevronRight
                      size={16}
                      className={`transition ${isActive ? "translate-x-0.5" : "opacity-0 group-hover:opacity-60"}`}
                    />
                  </button>
                );
              })}

              <Link
                prefetch={false}
                href="/help"
                onClick={onClose}
                className="mt-auto flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition hover:border-[#007bff]/60"
              >
                <Headphones size={20} className="shrink-0 text-[#4da3ff]" />
                <span className="flex-1 leading-tight">
                  <span className="block text-sm font-medium text-white">Need Help?</span>
                  <span className="block text-xs text-[var(--color-third,#bebebe)]">
                    Talk to our experts
                  </span>
                </span>
                <ArrowRight size={16} className="text-white/40" />
              </Link>
            </nav>

            {/* 2) Active section content */}
            <main key={activeSection.id} className="space-y-7 p-6 xl:p-8 2xl:px-10">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-[26px] font-semibold leading-tight tracking-tight">
                    {activeSection.label}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-third,#bebebe)]">
                    {activeSection.tagline}
                  </p>
                </div>
                <Link
                  prefetch={false}
                  href={activeSection.href}
                  onClick={onClose}
                  className="flex items-center gap-1 rounded-full border border-[#007bff]/50 bg-[#007bff]/10 px-4 py-2 text-sm font-medium text-[#4da3ff] transition hover:bg-[#007bff] hover:text-white"
                >
                  View All <ChevronRight size={15} />
                </Link>
              </div>

              {activeSection.groups.map((group) => (
                <GroupBlock
                  key={group.title}
                  group={group}
                  onClose={onClose}
                  brands={brands}
                  brandsLoading={brandsLoading}
                />
              ))}

              <SeoDetails onClose={onClose} />
            </main>

            {/* 3) Utility rail — large screens */}
            <aside className="hidden flex-col gap-5 border-l border-white/10 p-5 xl:flex">
              {/* Quick Marketplace Links */}
              <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 space-y-2.5">
                <h3 className="text-[13px] font-medium text-[var(--color-third,#bebebe)] px-1">
                  Quick Links
                </h3>
                <div className="space-y-1.5">
                  {[
                    { label: "Become a Consultant", href: "/become-consultant" },
                    { label: "Sell Your Vehicle", href: sellHref },
                    { label: "Get Vehicle Inspected", href: "/inspection" },
                    { label: "Saved Wishlist", href: "/user/details/wishlist" },
                  ].map((item) => (
                    <Link
                      key={item.label}
                      prefetch={false}
                      href={item.href}
                      onClick={onClose}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-white/90 transition hover:border-[#007bff]/60 hover:text-white"
                    >
                      <span>{item.label}</span>
                      <ChevronRight size={14} className="text-white/40" />
                    </Link>
                  ))}
                  {!isLoggedIn && (
                    <button
                      type="button"
                      onClick={handleSignIn}
                      className="mt-1 w-full rounded-xl bg-[#007bff] py-2.5 text-xs font-semibold text-white transition hover:bg-[#0066d6] cursor-pointer"
                    >
                      Sign In / Register
                    </button>
                  )}
                </div>
              </section>

              {/* Tools grid */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-[13px] font-medium text-[var(--color-third,#bebebe)]">
                    Vehicle Tools &amp; Checks
                  </h3>
                  <Link
                    prefetch={false}
                    href="/vehicle-tools"
                    onClick={onClose}
                    className="flex items-center gap-0.5 text-xs font-medium text-[#4da3ff] hover:text-white"
                  >
                    View All <ChevronRight size={13} />
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {TOOL_LINKS.map((item) => {
                    const Icon = item.icon;
                    const toolSvg =
                      item.label.includes("Challan") ? "/echallan.svg" :
                      item.label.includes("RC") ? "/rc.svg" :
                      item.label.includes("Finance") ? "/finance.svg" :
                      item.label.includes("Insurance") ? "/insurance.svg" :
                      item.label.includes("PUC") ? "/puc.svg" :
                      item.label.includes("Valuation") ? "/valuation.svg" : null;
                    return (
                      <DrawerLink
                        key={item.label}
                        item={item}
                        onClose={onClose}
                        className="group rounded-2xl border border-white/10 bg-white/[0.04] px-2 py-3.5 text-center transition hover:border-[#007bff]/60"
                      >
                        {toolSvg ? (
                          <img
                            src={toolSvg}
                            alt=""
                            className="mx-auto h-5 w-5 object-contain brightness-0 invert"
                          />
                        ) : (
                          <Icon size={20} className="mx-auto text-white" />
                        )}
                        <span className="mt-2 block text-[11px] font-medium leading-tight text-white">
                          {item.label.replace(" Check", "").replace(" Validity", "")}
                        </span>
                      </DrawerLink>
                    );
                  })}
                </div>
              </section>

              {/* Popular SEO Searches */}
              <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 space-y-2.5">
                <h3 className="text-[13px] font-medium text-[var(--color-third,#bebebe)] px-1">
                  Popular Searches
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: "Used Cars in India", href: "/search/buy-used-cars" },
                    { label: "Cars Under ₹5 Lakh", href: "/search/buy-used-cars-under-5-lakh" },
                    { label: "Used SUV Cars", href: "/search/buy-used-suv-cars" },
                    { label: "Used Electric Cars", href: "/search/buy-used-electric-cars" },
                    { label: "Used Bikes in India", href: "/search/buy-used-two-wheelers" },
                  ].map((item) => (
                    <Link
                      key={item.label}
                      prefetch={false}
                      href={item.href}
                      onClick={onClose}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-white/80 transition hover:border-[#007bff]/60 hover:text-white"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </section>

              {/* Sell CTA */}
              <section className="relative mt-auto overflow-hidden rounded-3xl bg-gradient-to-br from-[#007bff] to-[#004a99] p-5">
                <Car
                  aria-hidden
                  className="absolute -bottom-4 -right-3 h-28 w-28 text-white/15"
                />
                <h3 className="relative text-xl font-semibold">Sell Your Vehicle</h3>
                <p className="relative mt-1 max-w-[200px] text-sm text-white/80">
                  Inspection support and high-intent buyers, in one place.
                </p>
                <Link
                  prefetch={false}
                  href={sellHref}
                  onClick={onClose}
                  className="relative mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-[#005fd1] transition hover:bg-white/90"
                >
                  Sell Now <ArrowRight size={15} />
                </Link>
              </section>
            </aside>
          </div>

          {/* ---------- MOBILE / SMALL SCREEN ---------- */}
          <div className="space-y-4 p-4 pb-6 lg:hidden">
            {/* Account card */}
            <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#007bff] text-white">
                  <User size={20} />
                </span>
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="text-xs text-[var(--color-third,#bebebe)]">
                    Hello, {welcomeName}
                  </p>
                  <p className="truncate font-medium">{roleLabel}</p>
                </div>
                {onCompleteKyc && (
                  <button
                    type="button"
                    onClick={onCompleteKyc}
                    className="shrink-0 rounded-full bg-[#007bff] px-3.5 py-2 text-[13px] font-medium text-white"
                  >
                    Complete KYC
                  </button>
                )}
              </div>
              {locationLabel && (
                <p className="mt-3 flex items-center gap-1.5 text-[13px] text-[var(--color-third,#bebebe)]">
                  <MapPin size={15} className="text-[#4da3ff]" /> {locationLabel}
                </p>
              )}
              <div className="mt-3.5 flex flex-wrap gap-2">
                {accountLinks.map((item) => (
                  <DrawerLink
                    key={item.label}
                    item={item}
                    onClose={onClose}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-[13px] font-medium text-[var(--color-third,#bebebe)] transition hover:border-[#007bff]/60 hover:text-white"
                  >
                    {item.label}
                  </DrawerLink>
                ))}
              </div>
            </section>

            {/* Accordion sections — tap to open the dropdown */}
            <nav aria-label="Menu sections" className="overflow-hidden rounded-3xl border border-white/10">
              {sections.map((section) => {
                const Icon = section.icon;
                const expanded = mobileOpenId === section.id;
                return (
                  <div key={section.id} className="border-b border-white/10 last:border-b-0">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setMobileOpenId(expanded ? null : section.id)}
                      className={`flex w-full items-center gap-3 px-4 py-4 text-left text-[15px] font-medium transition ${expanded
                        ? "bg-gradient-to-r from-[#007bff]/25 to-transparent text-white"
                        : "bg-white/[0.02] text-[var(--color-third,#bebebe)]"
                        }`}
                    >
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${expanded ? "bg-[#007bff] text-white" : "bg-white/[0.06] text-[#4da3ff]"
                          }`}
                      >
                        <Icon size={18} />
                      </span>
                      <span className="flex-1">{section.label}</span>
                      {section.badge && (
                        <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-medium text-white">
                          {section.badge}
                        </span>
                      )}
                      <ChevronDown
                        size={18}
                        className={`shrink-0 transition duration-300 ${expanded ? "rotate-180 text-[#4da3ff]" : ""}`}
                      />
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows] duration-300 ease-out ${expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                        }`}
                    >
                      <div className="min-h-0 overflow-hidden">
                        <div className="space-y-5 px-4 pb-5 pt-1">
                          <Link
                            prefetch={false}
                            href={section.href}
                            onClick={onClose}
                            className="inline-flex items-center gap-1 text-sm font-medium text-[#4da3ff]"
                          >
                            View All {section.label} <ChevronRight size={15} />
                          </Link>
                          {section.groups.map((group) => (
                            <GroupBlock
                              key={group.title}
                              group={group}
                              onClose={onClose}
                              brands={brands}
                              brandsLoading={brandsLoading}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </nav>

            <SeoDetails onClose={onClose} />

            <p className="flex items-center gap-2 px-1 pt-1 text-xs text-[var(--color-third,#bebebe)]">
              <Heart size={14} className="text-[#4da3ff]" />
              <Link
                prefetch={false}
                href="/user/details/wishlist"
                onClick={onClose}
                className="font-medium text-white"
              >
                Saved Wishlist
              </Link>
              <span aria-hidden>·</span>
              <Link
                prefetch={false}
                href="/help"
                onClick={onClose}
                className="font-medium text-white"
              >
                Help Center
              </Link>
            </p>
          </div>
        </div>
      </aside>

      {showLogoutConfirm && (
        <div
          className="fixed inset-0 z-9999 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => !isLoggingOut && setShowLogoutConfirm(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-logout-title"
          style={{ animation: "modalBackdropIn 0.15s ease-out" }}
        >
          <div
            className="w-[90%] max-w-[440px] rounded-xl bg-secondary border border-white/10 shadow-2xl p-6 text-center"
            onClick={(e) => e.stopPropagation()}
            style={{ animation: "modalCardIn 0.15s ease-out" }}
          >
            <h2 id="drawer-logout-title" className="text-lg font-bold text-primary mb-2">
              Confirm Logout
            </h2>

            <p className="text-sm text-primary/70 mb-6">
              Are you sure you want to logout?
            </p>

            <div className="flex gap-3">
              <Button
                variant="outlineSecondary"
                full
                size="sm"
                onClick={() => setShowLogoutConfirm(false)}
                disabled={isLoggingOut}
              >
                Cancel
              </Button>

              <Button
                variant="ghost"
                full
                size="sm"
                onClick={handleLogout}
                loading={isLoggingOut}
                loadingText="Logging out..."
                className="flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {isLoggingOut ? (
                  <>
                    <Loader2 size={16} className="animate-spin shrink-0" />
                    <span>Logging out...</span>
                  </>
                ) : (
                  "Yes, Logout"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
