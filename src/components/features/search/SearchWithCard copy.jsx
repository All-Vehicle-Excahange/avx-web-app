"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import VehicleCard from "@/components/ui/const/VehicleCard";
import ReecommInventoryCard, {
  isReecommInventoryVehicle,
} from "@/components/ui/const/ReecommInventoryCard";
import Button from "@/components/ui/button";
import ChipGroup from "@/components/ui/chipGroup";
import PromoCardRow from "./PromoCardRow";
import AdSenseAd from "@/components/common/AdSenseAd";
import Chip from "@/components/ui/chip";
import Pagination from "@/components/ui/Pagination";
import VehicleCardSkeleton from "@/components/ui/skeleton/VehicleCardSkeleton";
import { FilterIcon, MapPin, X, SearchX, RefreshCw, ShieldCheck, Car } from "lucide-react";
import SponsoredCars from "./SponsoredCars";
import FilterSection from "./FilterSection";
import BrandModelFilter from "./BrandModelFilter";
import PriceBased from "./PriceBased";
import ReletedToSearch from "./ReletedToSearch";
import CustomSelect from "@/components/ui/custom-select";
import EmptyState from "@/components/ui/EmptyState";
import { useSearchParams, usePathname } from "next/navigation";
import { useRouter } from "next/router";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {
  getFilteredVehiclesQuery,
  getFilterConsualtQuery,
} from "@/queries/user.queries";
import {
  getAndSearchMakers,
  getAndSearchModel,
  getFilteredVehicles,
  getFuelTypeByModelId,
  getTransmissionTypeByModelId,
  getAndSearchVariant,
  getYearByModelId,
  getFilterConsualt,
} from "@/services/filter";
import { MAKER_NAME_MAPPING } from "@/data/makers";
import { TWO_WHEELER_MAKERS } from "@/lib/searchIntent";
import { getState, getCities, getAllTown } from "@/services/user.service";
import { getUserCityAndStateByLatLong } from "@/services/consult.filter.service";
import { addClickEvent, getAddRecomandedVehicle } from "@/services/ppc.service";
import { generateSeoSlug } from "@/lib/seo";
import { trackSearchResults } from "@/lib/gtag";
import { detectFamilyFromSelection } from "@/data/modelFamilies";
import {
  setPreferredLocation,
  trackFilterApplied,
  trackSearchResultsViewed,
} from "@/lib/amplitude";
import {
  pickPrimaryVehicleBucket,
  resolveDisplayTotalElements,
} from "@/lib/searchVehicleBucket";

/* ================= MOBILE DETECTION ================= */
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(max-width: 1023px)").matches;
  });

  useEffect(() => {
    const media = window.matchMedia("(max-width: 1023px)");

    const listener = (e) => setIsMobile(e.matches);

    media.addEventListener("change", listener);

    return () => media.removeEventListener("change", listener);
  }, []);

  return isMobile;
}

const DEFAULT_FUEL_TYPES = [
  { value: "Petrol", label: "Petrol" },
  { value: "Diesel", label: "Diesel" },
  { value: "Electric", label: "Electric" },
  { value: "Hybrid", label: "Hybrid" },
  { value: "LPG", label: "LPG" },
  { value: "CNG", label: "CNG" },
];

const standardizeFuelType = (fuelStr) => {
  if (!fuelStr) return "";
  const t = fuelStr.trim();
  const match = DEFAULT_FUEL_TYPES.find(
    (f) => f.value.toLowerCase() === t.toLowerCase()
  );
  if (match) return match.value;
  return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
};

const VEHICLE_CATEGORIES_BY_TYPE = {
  FOUR_WHEELER: [
    { value: "URBAN_RIDE", label: "Urban Rides", slug: "urban-rides" },
    { value: "CITY_COMPACT", label: "City Compact", slug: "city-compact" },
    { value: "COMFORT_SEDAN", label: "Comfort Sedans", slug: "comfort-sedans" },
    { value: "COMPACT_SUV", label: "Compact SUVs", slug: "compact-suvs" },
    { value: "FULL_SIZE_SUV_MUV", label: "SUVs & MUVs", slug: "fullsize-suvs-muvs" },
    { value: "PREMIUM_LUXURY", label: "Premium & Luxury", slug: "premium-luxury" },
  ],
  TWO_WHEELER: [
    { value: "SCOOTER", label: "Scooters", slug: "scooters" },
    { value: "COMMUTER_BIKE", label: "Commuter Bikes", slug: "commuter-bikes" },
    { value: "SPORTS_BIKE", label: "Sports Bikes", slug: "sports-bikes" },
    { value: "CRUISER_AND_RETRO", label: "Cruiser & Retro", slug: "cruiser-retro" },
    { value: "ADVENTURE_AND_TOURING", label: "Adventure & Touring", slug: "adventure-touring" },
    { value: "ELECTRIC_2WHEELER", label: "Electric 2W", slug: "electric-2w" },
  ],
};

const OWNED_BANNERS = [
  {
    badge: "REECOMM OWNED",
    title: "Direct From Reecomm.",
    highlight: "Zero Middlemen.",
    desc: "Every vehicle is directly owned by Reecomm, quality-checked, and priced transparently for complete peace of mind.",
    pills: ["Directly Owned", "Transparent Pricing", "Zero Commission"],
    image: "/owned-banner-1.jpg",
  },
  {
    badge: "210+ POINT INSPECTED",
    title: "Certified Quality",
    highlight: "You Can Trust.",
    desc: "Comprehensive engine, chassis, and document verification on every Reecomm Owned vehicle before it hits the floor.",
    pills: ["210+ Checkpoints", "Verified History", "Expert Report"],
    image: "/owned-banner-2.jpg",
  },
  {
    badge: "BEST VALUE GUARANTEE",
    title: "Hassle-Free",
    highlight: "Instant Paperwork.",
    desc: "Verified RC & insurance status, clear ownership records, and fast, guided transfer with zero hidden charges.",
    pills: ["Verified RC", "No Hidden Fees", "Fast Transfer"],
    image: "/owned-banner-3.jpg",
  },
];

function OwnedPromoBanner() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % OWNED_BANNERS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const slide = OWNED_BANNERS[idx];

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-fourth/30 bg-[#061224] p-5 sm:p-7 md:p-8 shadow-xl">
      <img
        src={slide.image}
        alt={slide.badge}
        className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#061224]/95 via-[#061224]/75 to-transparent" />
      <div className="relative z-10 flex flex-col gap-3 max-w-2xl">
        <span className="inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full bg-fourth/20 border border-fourth/40 text-fourth text-[10px] sm:text-xs font-bold uppercase tracking-wider">
          <ShieldCheck size={13} />
          {slide.badge}
        </span>
        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white font-primary leading-tight">
          {slide.title}{" "}
          <span className="text-fourth">{slide.highlight}</span>
        </h2>
        <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
          {slide.desc}
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {slide.pills.map((pill) => (
            <span
              key={pill}
              className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-white/90"
            >
              {pill}
            </span>
          ))}
        </div>
      </div>

      {/* Slide Dots */}
      <div className="relative z-10 flex items-center gap-1.5 mt-4">
        {OWNED_BANNERS.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIdx(i)}
            aria-label={`Slide ${i + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${i === idx ? "w-6 bg-fourth" : "w-1.5 bg-white/30 hover:bg-white/50"
              }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function SearchWithCard({
  onPageResponseChange,
  onFilterChange,
  onRemoveFilterHandlerChange,
  onClearAllHandlerChange,
  onSortChangeHandlerChange,
  onRelatedChange,
  onConsultChange,
  onConsultPayloadChange,
  onLoadingChange,
  initialFilters = {},
  /** When false, no AdSense rail (empty/noindex/low-inventory landings). Default off. */
  adsEnabled = false,
}) {
  const isMobile = useIsMobile();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const vehicleType =
    searchParams.get("vehicleType") || initialFilters.vehicleType;
  const bodyType = searchParams.get("bodyType") || initialFilters.bodyType;
  const apiBodyType = useMemo(() => {
    if (!vehicleType) return "FOUR_WHEELER";
    const normalized = vehicleType.toLowerCase();
    if (normalized.includes("2") || normalized.includes("two")) {
      return "TWO_WHEELER";
    }
    return "FOUR_WHEELER";
  }, [vehicleType]);

  const MIN = 0;
  const fallbackMax = apiBodyType === "TWO_WHEELER" ? 500000 : 2000000;
  const [serverMaxPrice, setServerMaxPrice] = useState(null);
  const userPriceInteractedRef = useRef(false);
  const MAX_KM = 200000;
  const fuelType = searchParams.get("fuelType") || initialFilters.fuelType;

  const rawBrand = searchParams.get("brand") || initialFilters.brand || initialFilters.brandName;
  const rawMakerId = searchParams.get("makerId") || initialFilters.makerId;
  const isNumeric = (val) => val && !isNaN(val) && val.trim() !== "";

  // 1. Resolve makerId (the numeric ID needed by the API)
  let makerId = rawMakerId;
  if (!makerId) {
    if (isNumeric(rawBrand)) {
      makerId = rawBrand;
    } else if (rawBrand) {
      // Reverse lookup: Name -> ID
      const candidateMakers = apiBodyType === "TWO_WHEELER" ? TWO_WHEELER_MAKERS : MAKER_NAME_MAPPING;
      const allMakers = candidateMakers;
      const entries = Object.entries(allMakers);
      const found = entries.find(
        ([id, name]) => name.toLowerCase() === rawBrand.toLowerCase(),
      );
      if (found) makerId = found[0];
    }
  }

  // 2. Resolve brandParam (the string name needed for UI labels)
  let brandParam = searchParams.get("brandName") || initialFilters.brandName;
  if (!brandParam) {
    if (isNumeric(rawBrand)) {
      const candidateMakers = apiBodyType === "TWO_WHEELER" ? TWO_WHEELER_MAKERS : MAKER_NAME_MAPPING;
      const allMakers = candidateMakers;
      brandParam = allMakers[rawBrand];
    } else {
      brandParam = rawBrand;
    }
  }
  const modelIdParam =
    searchParams.get("modelIds") ||
    searchParams.get("modelId") ||
    (Array.isArray(initialFilters.modelIds)
      ? initialFilters.modelIds.join(",")
      : initialFilters.modelIds) ||
    initialFilters.modelId;
  const modelParam = searchParams.get("model") || initialFilters.model;
  const variantIdParam =
    searchParams.get("variantId") || initialFilters.variantId;
  const variantParam = searchParams.get("variant") || initialFilters.variant;
  const budget = searchParams.get("budget") || initialFilters.budget;
  const initialSortBy = router.query?.sortBy || searchParams?.get("sortBy") || initialFilters.sortBy || "";
  const initialDirection = router.query?.direction || searchParams?.get("direction") || initialFilters.direction || "";

  const [sortByState, setSortByState] = useState(initialSortBy);
  const [directionState, setDirectionState] = useState(initialDirection);
  const prevSortRef = useRef({ sortBy: initialSortBy, direction: initialDirection });

  const activeUrlSortBy = router.query?.sortBy || searchParams?.get("sortBy") || initialFilters.sortBy || "";
  const activeUrlDirection = router.query?.direction || searchParams?.get("direction") || initialFilters.direction || "";

  useEffect(() => {
    if (
      activeUrlSortBy !== prevSortRef.current.sortBy ||
      activeUrlDirection !== prevSortRef.current.direction
    ) {
      prevSortRef.current = { sortBy: activeUrlSortBy, direction: activeUrlDirection };
      setSortByState(activeUrlSortBy);
      setDirectionState(activeUrlDirection);
      setCurrentPage(1);
      setIsLoadingMore(false);
      setAccumulatedVehicles([]);
      lastProcessedPageRef.current = 1;
      setSearchSessionId(null);
      searchSessionIdRef.current = null;
    }
  }, [activeUrlSortBy, activeUrlDirection]);

  const sortBy = sortByState;
  const direction = directionState;
  const transmission =
    searchParams.get("transmission") || initialFilters.transmission;

  let mPrice = 0;
  let mxPrice = 0;
  let budgetMid = 0;
  if (budget) {
    const [min, max] = budget.replace(/\s/g, "").split("-");
    const numMax = parseFloat(max);
    const numMin = parseFloat(min);

    mPrice = isNaN(numMin) ? 0 : numMin * 100000;
    mxPrice = (!max || max.toLowerCase() === "above")
      ? fallbackMax
      : numMax * 100000;

    budgetMid = (mPrice + mxPrice) / 2;
  }

  const rawMaxPriceParam = searchParams.get("maxPrice") || initialFilters.maxPrice;
  const rawMinPriceParam = searchParams.get("minPrice") || initialFilters.minPrice;
  if (rawMaxPriceParam && !isNaN(parseFloat(rawMaxPriceParam))) {
    mxPrice = parseFloat(rawMaxPriceParam);
  }
  if (rawMinPriceParam && !isNaN(parseFloat(rawMinPriceParam))) {
    mPrice = parseFloat(rawMinPriceParam);
  }

  const hasBudgetOrPrice = Boolean(budget || rawMaxPriceParam || rawMinPriceParam);

  // States
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [activeFilterTab, setActiveFilterTab] = useState("Location");
  const [avxAssumed, setAvxAssumed] = useState(() => {
    return searchParams.get("reccomInspected") === "true";
  });
  const [isAvxTier, setIsAvxTier] = useState(() => {
    return (
      searchParams.get("isAvxTier") === "true" ||
      searchParams.get("reecommInventory") === "true" ||
      searchParams.get("sellerType")?.toUpperCase() === "REECOMM"
    );
  });

  const handleToggleReecommInventory = () => {
    setIsAvxTier((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        if (next) {
          url.searchParams.set("reecommInventory", "true");
        } else {
          url.searchParams.delete("reecommInventory");
          url.searchParams.delete("isAvxTier");
          url.searchParams.delete("sellerType");
        }
        window.history.replaceState(null, "", url.toString());
      }
      return next;
    });
    setCurrentPage(1);
  };

  const [minPrice, setMinPrice] = useState(() => (hasBudgetOrPrice ? mPrice : 0));
  const [maxPrice, setMaxPrice] = useState(() => (hasBudgetOrPrice ? (mxPrice || fallbackMax) : fallbackMax));
  const [debouncedMinPrice, setDebouncedMinPrice] = useState(() => (hasBudgetOrPrice ? mPrice : 0));
  const [debouncedMaxPrice, setDebouncedMaxPrice] = useState(() => (hasBudgetOrPrice ? (mxPrice || fallbackMax) : fallbackMax));

  const MAX = serverMaxPrice || (maxPrice > fallbackMax ? maxPrice : fallbackMax);
  const PRICE_STEP = MAX > 2000000 ? 25000 : (MAX > 500000 ? 10000 : 5000);
  const [kmDistance, setKmDistance] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [accumulatedVehicles, setAccumulatedVehicles] = useState([]);
  const lastProcessedPageRef = useRef(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [searchSessionId, setSearchSessionId] = useState(null);
  const searchSessionIdRef = useRef(null);

  // ── Brand states ──
  const [brands, setBrands] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState(() => {
    if (makerId) {
      // Support comma-separated multiple makeIds (e.g. from ?makerId=1001,1002)
      return String(makerId).split(",").map(s => s.trim()).filter(Boolean);
    }
    return isNumeric(rawBrand) ? [String(rawBrand)] : [];
  });
  const [brandSearch, setBrandSearch] = useState("");
  const [brandPage, setBrandPage] = useState(1);
  const [brandHasMore, setBrandHasMore] = useState(true);
  const [brandLoading, setBrandLoading] = useState(false);

  // Auto-resolve string brand names to numeric IDs using fetched brands
  useEffect(() => {
    if (brands.length === 0 || selectedBrands.length === 0) return;

    let updated = false;
    const resolved = selectedBrands.map((val) => {
      if (isNaN(val)) {
        const cleanVal = String(val).toLowerCase().replace(/[\s-]+/g, "");
        const match = brands.find((b) => {
          const cleanLabel = b.label?.toLowerCase().replace(/[\s-]+/g, "");
          return cleanLabel === cleanVal;
        });
        if (match) {
          updated = true;
          return String(match.value);
        }
      }
      return val;
    });

    if (updated) setSelectedBrands(resolved);
  }, [brands, selectedBrands]);

  // ── Model states ──
  const [models, setModels] = useState(() => {
    if (Array.isArray(initialFilters.modelItems) && initialFilters.modelItems.length > 0) {
      return initialFilters.modelItems;
    }
    return [];
  });
  const brandModelsCacheRef = useRef({});

  // Seed model cache if initialFilters has modelItems
  useEffect(() => {
    if (Array.isArray(initialFilters.modelItems) && initialFilters.modelItems.length > 0) {
      const bId = String(initialFilters.makerId || "");
      if (bId) {
        brandModelsCacheRef.current[bId] = initialFilters.modelItems;
      }
      setModels((prev) => {
        const seen = new Set(prev.map((m) => String(m.value)));
        const toAdd = initialFilters.modelItems.filter((m) => !seen.has(String(m.value)));
        return toAdd.length > 0 ? [...toAdd, ...prev] : prev;
      });
    }
  }, [initialFilters.modelItems, initialFilters.makerId]);
  const handleModelsByBrandLoaded = useCallback((byBrand) => {
    if (byBrand && typeof byBrand === "object") {
      Object.entries(byBrand).forEach(([bId, bModels]) => {
        if (Array.isArray(bModels) && bModels.length > 0) {
          brandModelsCacheRef.current[String(bId)] = bModels;
        }
      });
    }
  }, []);
  const [selectedModels, setSelectedModels] = useState(() => {
    if (modelIdParam) {
      // Support comma-separated multiple modelIds
      return String(modelIdParam).split(",").map(s => s.trim()).filter(Boolean);
    }
    return [];
  });
  const [modelSearch, setModelSearch] = useState("");
  const [modelPage, setModelPage] = useState(1);
  const [modelHasMore, setModelHasMore] = useState(true);
  const [modelLoading, setModelLoading] = useState(false);

  // ── State & City states ──
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedStateId, setSelectedStateId] = useState(() => {
    const qStateId = searchParams.get("stateId") || initialFilters.stateId;
    return qStateId ? Number(qStateId) : null;
  });
  const [selectedStateName, setSelectedStateName] = useState(
    () => initialFilters.stateName || "",
  );
  const [selectedCityId, setSelectedCityId] = useState(() => {
    const qCityId = searchParams.get("cityId") || initialFilters.cityId;
    return qCityId ? Number(qCityId) : null;
  });
  const [selectedCityName, setSelectedCityName] = useState(
    () => initialFilters.cityName || "",
  );
  const [towns, setTowns] = useState([]);
  const [selectedTownId, setSelectedTownId] = useState(null);
  const [selectedTownName, setSelectedTownName] = useState("");
  const [selectedYear, setSelectedYear] = useState([]);
  const [years, setYears] = useState([]);
  const [yearLoading, setYearLoading] = useState(false);
  const [selectedBodyType, setSelectedBodyType] = useState(() =>
    bodyType
      ? bodyType.toLowerCase().split(",").map(s => s.trim())
      : initialFilters.bodyType
        ? initialFilters.bodyType.toLowerCase().split(",").map(s => s.trim())
        : [],
  );
  const [selectedRating, setSelectedRating] = useState([]);
  const [selectedSellerType, setSelectedSellerType] = useState([]);

  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);

  // ── Add these ──
  const [selectedTransmissionTypes, setSelectedTransmissionTypes] = useState(
    () => (transmission ? transmission.toLowerCase().split(",").map(s => s.trim()) : []),
  );
  const [selectedVariants, setSelectedVariants] = useState(() => {
    if (variantIdParam) {
      return String(variantIdParam).split(",").map(s => s.trim()).filter(Boolean);
    }
    return [];
  });

  // ── Fuel Type states ──
  const [fuelTypes, setFuelTypes] = useState(DEFAULT_FUEL_TYPES);
  const [fuelLoading, setFuelLoading] = useState(false);
  const [selectedFuelTypes, setSelectedFuelTypes] = useState(() =>
    fuelType ? fuelType.split(",").map((f) => standardizeFuelType(f)) : [],
  );

  // ── Transmission Type states ──
  const [transmissionTypes, setTransmissionTypes] = useState([
    { value: "automatic", label: "Automatic" },
    { value: "manual", label: "Manual" },
  ]);

  // ── Category / Vehicle Tag states ──
  const rawCategory =
    searchParams.get("category") ||
    searchParams.get("vehicleTag") ||
    searchParams.get("tag") ||
    initialFilters.category ||
    initialFilters.vehicleTag;

  const [selectedCategories, setSelectedCategories] = useState(() => {
    if (rawCategory) {
      const rawList = String(rawCategory)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const allCats = [
        ...VEHICLE_CATEGORIES_BY_TYPE.FOUR_WHEELER,
        ...VEHICLE_CATEGORIES_BY_TYPE.TWO_WHEELER,
      ];
      return rawList.map((item) => {
        const lower = item.toLowerCase();
        const match = allCats.find(
          (c) => c.slug === lower || c.value.toLowerCase() === lower,
        );
        return match ? match.value : item.toUpperCase();
      });
    }
    return [];
  });

  const categoryItems = useMemo(() => {
    return (
      VEHICLE_CATEGORIES_BY_TYPE[apiBodyType] ||
      VEHICLE_CATEGORIES_BY_TYPE.FOUR_WHEELER
    );
  }, [apiBodyType]);
  const [transmissionLoading, setTransmissionLoading] = useState(false);
  const [activeTagCount, setActiveTagCount] = useState(0);

  const isSelfTriggered = useRef(false);
  const isMounted = useRef(false);

  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true;
      return;
    }
    isSelfTriggered.current = true;
  }, [
    selectedBrands,
    selectedModels,
    models,
    selectedVariants,
    selectedFuelTypes,
    selectedTransmissionTypes,
    selectedBodyType,
    selectedYear,
    selectedCityId,
    selectedStateId,
    selectedTownId,
    selectedCategories,
    selectedRating,
    selectedSellerType,
    avxAssumed,
    isAvxTier,
    minPrice,
    maxPrice,
    kmDistance,
  ]);

  // Synchronously update selected filters from initialFilters prop during render
  const [prevInitialFilters, setPrevInitialFilters] = useState(initialFilters);
  const initialFiltersChanged =
    initialFilters.budget !== prevInitialFilters.budget ||
    initialFilters.makerId !== prevInitialFilters.makerId ||
    initialFilters.brandName !== prevInitialFilters.brandName ||
    initialFilters.modelId !== prevInitialFilters.modelId ||
    JSON.stringify(initialFilters.modelIds) !== JSON.stringify(prevInitialFilters.modelIds) ||
    initialFilters.cityId !== prevInitialFilters.cityId ||
    initialFilters.stateId !== prevInitialFilters.stateId ||
    initialFilters.stateName !== prevInitialFilters.stateName ||
    initialFilters.cityName !== prevInitialFilters.cityName ||
    initialFilters.vehicleType !== prevInitialFilters.vehicleType ||
    initialFilters.fuelType !== prevInitialFilters.fuelType ||
    initialFilters.transmission !== prevInitialFilters.transmission ||
    initialFilters.bodyType !== prevInitialFilters.bodyType ||
    initialFilters.category !== prevInitialFilters.category ||
    initialFilters.vehicleTag !== prevInitialFilters.vehicleTag;

  if (initialFiltersChanged) {
    isSelfTriggered.current = false;
    setPrevInitialFilters(initialFilters);

    // Fuel Type
    setSelectedFuelTypes(
      initialFilters.fuelType ? [initialFilters.fuelType] : [],
    );

    // Transmission
    setSelectedTransmissionTypes(
      initialFilters.transmission
        ? [initialFilters.transmission.toLowerCase()]
        : [],
    );

    // Brand
    let activeMakerId = initialFilters.makerId;
    if (!activeMakerId && (initialFilters.brand || initialFilters.brandName)) {
      const bVal = initialFilters.brand || initialFilters.brandName;
      if (isNumeric(bVal)) {
        activeMakerId = bVal;
      } else {
        const candidateMakers = apiBodyType === "TWO_WHEELER" ? TWO_WHEELER_MAKERS : MAKER_NAME_MAPPING;
        const found = Object.entries(candidateMakers).find(
          ([, name]) => name.toLowerCase() === String(bVal).toLowerCase()
        );
        if (found) activeMakerId = found[0];
      }
    }
    setSelectedBrands(activeMakerId ? [String(activeMakerId)] : []);

    // Model
    const activeModelIds = initialFilters.modelIds
      ? (Array.isArray(initialFilters.modelIds)
        ? initialFilters.modelIds.map(String)
        : String(initialFilters.modelIds).split(",").map((s) => s.trim()).filter(Boolean))
      : initialFilters.modelId
        ? String(initialFilters.modelId).split(",").map((s) => s.trim()).filter(Boolean)
        : [];
    setSelectedModels(activeModelIds);

    // Body Type
    setSelectedBodyType(
      initialFilters.bodyType ? [initialFilters.bodyType.toLowerCase()] : [],
    );

    // Category / Vehicle Tag
    if (initialFilters.category || initialFilters.vehicleTag) {
      const catVal = initialFilters.category || initialFilters.vehicleTag;
      const allCats = [
        ...VEHICLE_CATEGORIES_BY_TYPE.FOUR_WHEELER,
        ...VEHICLE_CATEGORIES_BY_TYPE.TWO_WHEELER,
      ];
      const match = allCats.find(
        (c) => c.slug === catVal.toLowerCase() || c.value.toLowerCase() === catVal.toLowerCase(),
      );
      setSelectedCategories([match ? match.value : catVal.toUpperCase()]);
    } else {
      setSelectedCategories([]);
    }

    // Location
    if (initialFilters.stateId) {
      setSelectedStateId(Number(initialFilters.stateId));
      setSelectedStateName(initialFilters.stateName || "");
    } else if (initialFilters.stateName) {
      setSelectedStateName(initialFilters.stateName);
    } else {
      setSelectedStateId(null);
      setSelectedStateName("");
    }
    if (initialFilters.cityId) {
      setSelectedCityId(Number(initialFilters.cityId));
      setSelectedCityName(initialFilters.cityName || "");
    } else if (initialFilters.cityName) {
      setSelectedCityName(initialFilters.cityName);
    } else {
      setSelectedCityId(null);
      setSelectedCityName("");
    }

    // Budget
    userPriceInteractedRef.current = false;
    if (initialFilters.budget) {
      const [min, max] = initialFilters.budget.replace(/\s/g, "").split("-");
      const numMax = parseFloat(max);
      const parsedMin = (parseFloat(min) || 0) * 100000;
      const parsedMax = (!max || max.toLowerCase() === "above") ? (serverMaxPrice || fallbackMax) : numMax * 100000;
      setMinPrice(parsedMin);
      setMaxPrice(parsedMax);
      setDebouncedMinPrice(parsedMin);
      setDebouncedMaxPrice(parsedMax);
    } else if (initialFilters.maxPrice) {
      const parsedMax = parseFloat(initialFilters.maxPrice);
      const parsedMin = parseFloat(initialFilters.minPrice) || 0;
      setMinPrice(parsedMin);
      setMaxPrice(parsedMax);
      setDebouncedMinPrice(parsedMin);
      setDebouncedMaxPrice(parsedMax);
    } else {
      setMinPrice(0);
      setMaxPrice(serverMaxPrice || fallbackMax);
      setDebouncedMinPrice(0);
      setDebouncedMaxPrice(serverMaxPrice || fallbackMax);
    }
  }

  // ── Variant states ──
  const [variants, setVariants] = useState([]);
  const [variantSearch, setVariantSearch] = useState("");
  const [variantPage, setVariantPage] = useState(1);
  const [variantHasMore, setVariantHasMore] = useState(false);
  const [variantLoading, setVariantLoading] = useState(false);

  // Debounce refs
  const brandSearchTimeoutRef = useRef(null);
  const modelSearchTimeoutRef = useRef(null);
  const variantSearchTimeoutRef = useRef(null);
  const autoFetchTimerRef = useRef(null);
  const hasMountedForAutoFetch = useRef(false);

  // ── Lock body scroll when mobile filter is open ──
  useEffect(() => {
    if (mobileFilterOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileFilterOpen]);

  const brandModelSelectedCount = useMemo(() => {
    const brandIdsWithSpecificModels = new Set();
    selectedModels.forEach((mId) => {
      let foundMakerId = null;
      const foundModel = models.find((m) => String(m.value) === String(mId));
      if (foundModel && foundModel.makerId) {
        foundMakerId = String(foundModel.makerId);
      } else {
        for (const [bId, bModels] of Object.entries(brandModelsCacheRef.current || {})) {
          if (Array.isArray(bModels) && bModels.some((m) => String(m.value) === String(mId))) {
            foundMakerId = String(bId);
            break;
          }
        }
      }
      if (foundMakerId) {
        brandIdsWithSpecificModels.add(foundMakerId);
      }
    });
    const wholeBrandsCount = selectedBrands.filter(
      (bId) => !brandIdsWithSpecificModels.has(String(bId)),
    ).length;
    return wholeBrandsCount + selectedModels.length;
  }, [selectedBrands, selectedModels, models]);

  /* ================= BUILD PAYLOAD ================= */
  /* ================= BUILD PAYLOAD ================= */
  const buildPayload = () => {
    const payload = {};

    if (selectedCityId) payload.cityId = selectedCityId;
    if (selectedStateId) payload.stateId = selectedStateId;
    if (selectedTownId) payload.townId = selectedTownId;

    if (selectedBodyType.length > 0)
      payload.vehicleSubTypes = selectedBodyType.map((b) => b.toUpperCase());

    if (selectedCategories.length > 0) {
      payload.vehicleTags = selectedCategories;
    }

    // ── Brand & Model Payload Logic ──
    // 1. Resolve selected brand IDs
    const resolvedMakerIds = [];
    if (selectedBrands.length > 0) {
      const validMakerIds = new Set();
      selectedBrands.forEach((b) => {
        const num = Number(b);
        if (!isNaN(num) && num > 0) {
          validMakerIds.add(num);
        } else {
          const cleanB = String(b).toLowerCase().trim();
          const found = brands.find(
            (br) =>
              String(br.label).toLowerCase().trim() === cleanB ||
              String(br.value) === String(b),
          );
          if (found && !isNaN(Number(found.value))) {
            validMakerIds.add(Number(found.value));
          } else {
            const candidateMakers = apiBodyType === "TWO_WHEELER" ? TWO_WHEELER_MAKERS : MAKER_NAME_MAPPING;
            const allMakers = candidateMakers;
            const entry = Object.entries(allMakers).find(
              ([, name]) => name.toLowerCase().trim() === cleanB,
            );
            if (entry) validMakerIds.add(Number(entry[0]));
          }
        }
      });
      if (validMakerIds.size > 0) {
        resolvedMakerIds.push(...Array.from(validMakerIds));
      }
    }

    // 2. Resolve explicitly selected model IDs ONLY (never expand unselected models)
    const explicitModelIds = new Set();
    if (selectedModels.length > 0) {
      selectedModels.forEach((m) => {
        const num = Number(m);
        if (!isNaN(num) && num > 0) {
          explicitModelIds.add(num);
        } else {
          const cleanM = String(m).toLowerCase().trim();
          const found = models.find(
            (md) =>
              String(md.label).toLowerCase().trim() === cleanM ||
              String(md.value) === String(m),
          );
          if (found && !isNaN(Number(found.value))) {
            explicitModelIds.add(Number(found.value));
          }
        }
      });
    }

    // 3. Classify brands: which brands have specific model(s) selected vs which brands are selected as a whole brand
    const wholeBrandMakerIds = [];
    if (resolvedMakerIds.length > 0) {
      resolvedMakerIds.forEach((bId) => {
        const brandIdStr = String(bId);
        const cachedModels =
          brandModelsCacheRef.current[brandIdStr] ||
          brandModelsCacheRef.current[bId] ||
          [];
        const stateModels = models.filter((m) => String(m.makerId) === brandIdStr);
        const allBrandModels =
          cachedModels.length > 0 ? cachedModels : stateModels;

        const hasSpecificModel = allBrandModels.some((m) =>
          explicitModelIds.has(Number(m.value || m.modelId)),
        );

        // If this brand does NOT have any specific model selected, it's a whole-brand selection
        if (!hasSpecificModel) {
          wholeBrandMakerIds.push(bId);
        }
      });
    }

    // 4. Set payload fields according to exact user rules:
    // A) If models are explicitly selected -> send ONLY those modelIds (never makerId for that brand)
    if (explicitModelIds.size > 0) {
      payload.modelIds = Array.from(explicitModelIds);
    }

    // B) If whole brand(s) are selected (no specific models for them) -> send their makerIds
    if (wholeBrandMakerIds.length > 0) {
      payload.makerIds = wholeBrandMakerIds;
    }

    if (selectedVariants.length > 0)
      payload.variantIds = selectedVariants.map(Number);

    if (selectedFuelTypes.length > 0)
      payload.fuelTypes = selectedFuelTypes.map((f) => f.toUpperCase());

    if (selectedTransmissionTypes.length > 0)
      payload.transmissionTypes = selectedTransmissionTypes.map((t) =>
        t.toUpperCase(),
      );

    const effectiveMax =
      serverMaxPrice || (maxPrice > fallbackMax ? maxPrice : fallbackMax);
    const hasPriceFilter = minPrice > MIN || maxPrice < effectiveMax;
    if (hasPriceFilter) {
      if (typeof minPrice === "number") payload.minPrice = minPrice;
      if (typeof maxPrice === "number") payload.maxPrice = maxPrice;
    }

    if (selectedYear.length > 0) {
      payload.mfgYears = selectedYear.map(Number).filter((y) => !isNaN(y));
    }

    if (kmDistance > 0) {
      payload.minKmDriven = 0;
      payload.maxKmDriven = kmDistance;
    }

    if (
      selectedSellerType.length > 0 &&
      selectedSellerType[0].toUpperCase() !== "REECOMM"
    )
      payload.sellerType = selectedSellerType[0].toUpperCase();

    if (selectedRating.length > 0)
      payload.minInspectionRating = parseFloat(selectedRating[0]);

    if (avxAssumed) payload.avxInspected = true;
    if (isAvxTier) payload.isAvxTier = true;

    return payload;
  };

  /* ================= BUILD CONSULT PAYLOAD ================= */
  const buildConsultPayload = () => {
    const payload = {};
    if (selectedCityId) payload.cityId = selectedCityId;
    if (selectedStateId) payload.stateId = selectedStateId;
    if (selectedTownId) payload.townId = selectedTownId;
    if (selectedBodyType.length > 0)
      payload.vehicleSubTypes = selectedBodyType.map((b) => b.toUpperCase());
    if (selectedCategories.length > 0) {
      payload.vehicleTags = selectedCategories;
    }
    // ── Brand & Model Payload Logic ──
    // 1. Resolve selected brand IDs
    const resolvedMakerIds = [];
    if (selectedBrands.length > 0) {
      const validMakerIds = new Set();
      selectedBrands.forEach((b) => {
        const num = Number(b);
        if (!isNaN(num) && num > 0) {
          validMakerIds.add(num);
        } else {
          const cleanB = String(b).toLowerCase().trim();
          const found = brands.find(
            (br) =>
              String(br.label).toLowerCase().trim() === cleanB ||
              String(br.value) === String(b),
          );
          if (found && !isNaN(Number(found.value))) {
            validMakerIds.add(Number(found.value));
          } else {
            const candidateMakers = apiBodyType === "TWO_WHEELER" ? TWO_WHEELER_MAKERS : MAKER_NAME_MAPPING;
            const allMakers = candidateMakers;
            const entry = Object.entries(allMakers).find(
              ([, name]) => name.toLowerCase().trim() === cleanB,
            );
            if (entry) validMakerIds.add(Number(entry[0]));
          }
        }
      });
      if (validMakerIds.size > 0) {
        resolvedMakerIds.push(...Array.from(validMakerIds));
      }
    }

    // 2. Resolve explicitly selected model IDs ONLY (never expand unselected models)
    const explicitModelIds = new Set();
    if (selectedModels.length > 0) {
      selectedModels.forEach((m) => {
        const num = Number(m);
        if (!isNaN(num) && num > 0) {
          explicitModelIds.add(num);
        } else {
          const cleanM = String(m).toLowerCase().trim();
          const found = models.find(
            (md) =>
              String(md.label).toLowerCase().trim() === cleanM ||
              String(md.value) === String(m),
          );
          if (found && !isNaN(Number(found.value))) {
            explicitModelIds.add(Number(found.value));
          }
        }
      });
    }

    // 3. Classify brands: which brands have specific model(s) selected vs which brands are selected as a whole brand
    const wholeBrandMakerIds = [];
    if (resolvedMakerIds.length > 0) {
      resolvedMakerIds.forEach((bId) => {
        const brandIdStr = String(bId);
        const cachedModels =
          brandModelsCacheRef.current[brandIdStr] ||
          brandModelsCacheRef.current[bId] ||
          [];
        const stateModels = models.filter((m) => String(m.makerId) === brandIdStr);
        const allBrandModels =
          cachedModels.length > 0 ? cachedModels : stateModels;

        const hasSpecificModel = allBrandModels.some((m) =>
          explicitModelIds.has(Number(m.value || m.modelId)),
        );

        // If this brand does NOT have any specific model selected, it's a whole-brand selection
        if (!hasSpecificModel) {
          wholeBrandMakerIds.push(bId);
        }
      });
    }

    // 4. Set payload fields according to exact user rules:
    // A) If models are explicitly selected -> send ONLY those modelIds (never makerId for that brand)
    if (explicitModelIds.size > 0) {
      payload.modelIds = Array.from(explicitModelIds);
    }

    // B) If whole brand(s) are selected (no specific models for them) -> send their makerIds
    if (wholeBrandMakerIds.length > 0) {
      payload.makerIds = wholeBrandMakerIds;
    }

    if (selectedFuelTypes.length > 0)
      payload.fuelTypes = selectedFuelTypes.map((f) => f.toUpperCase());

    if (selectedTransmissionTypes.length > 0)
      payload.transmissionTypes = selectedTransmissionTypes.map((t) =>
        t.toUpperCase(),
      );

    const effectiveMax =
      serverMaxPrice || (maxPrice > fallbackMax ? maxPrice : fallbackMax);
    const hasPriceFilter = minPrice > MIN || maxPrice < effectiveMax;
    if (hasPriceFilter) {
      if (typeof minPrice === "number") payload.minPrice = minPrice;
      if (typeof maxPrice === "number") payload.maxPrice = maxPrice;
    }
    return payload;
  };

  /* ================= DEBOUNCED PAYLOADS ================= */
  const [debouncedPayload, setDebouncedPayload] = useState(() =>
    buildPayload(),
  );
  const [debouncedConsultPayload, setDebouncedConsultPayload] = useState(() =>
    buildConsultPayload(),
  );
  const skipFirstFilterTrackRef = useRef(true);
  const isFirstMountRef = useRef(true);
  const prevPayloadStrRef = useRef(JSON.stringify(buildPayload()));

  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }

    const handler = setTimeout(() => {
      const nextPayload = buildPayload();
      const nextPayloadStr = JSON.stringify(nextPayload);

      // Only perform search session reset if the filter payload actually changed
      if (nextPayloadStr === prevPayloadStrRef.current) {
        return;
      }
      prevPayloadStrRef.current = nextPayloadStr;

      setDebouncedPayload(nextPayload);
      setDebouncedConsultPayload(buildConsultPayload());
      setDebouncedMinPrice(minPrice);
      setDebouncedMaxPrice(maxPrice);
      setCurrentPage(1);
      setIsLoadingMore(false);
      setSearchSessionId(null);
      searchSessionIdRef.current = null;
      if (!skipFirstFilterTrackRef.current) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      if (skipFirstFilterTrackRef.current) {
        skipFirstFilterTrackRef.current = false;
      } else {
        trackFilterApplied({
          brands: nextPayload.makerIds || nextPayload.makerNames || undefined,
          models: nextPayload.modelIds || nextPayload.modelNames || undefined,
          fuel_types: nextPayload.fuelTypes || undefined,
          transmission_types: nextPayload.transmissionTypes || undefined,
          body_types: nextPayload.bodyTypes || undefined,
          year: nextPayload.year || undefined,
          city: selectedCityName || undefined,
          state: selectedStateName || undefined,
          min_price: nextPayload.minPrice ?? undefined,
          max_price: nextPayload.maxPrice ?? undefined,
          km_distance: nextPayload.kmDrivenMax || nextPayload.kmDistance || undefined,
          seller_type: nextPayload.sellerType || undefined,
          avx_assured: nextPayload.avxAssured ?? nextPayload.avxAssumed ?? undefined,
        });
        if (selectedCityName || selectedStateName) {
          setPreferredLocation({
            city: selectedCityName || undefined,
            state: selectedStateName || undefined,
          });
        }
      }
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [
    selectedBrands,
    selectedModels,
    selectedVariants,
    selectedFuelTypes,
    selectedTransmissionTypes,
    selectedBodyType,
    selectedYear,
    selectedCityId,
    selectedStateId,
    selectedCityName,
    selectedStateName,
    selectedTownId,
    selectedCategories,
    selectedRating,
    selectedSellerType,
    avxAssumed,
    isAvxTier,
    minPrice,
    maxPrice,
    kmDistance,
  ]);

  const queryParams = useMemo(
    () => ({
      pageNo: currentPage,
      size: 9,
      vehicleType,
      ...(sortBy ? { sortBy, direction: direction || "desc" } : {}),
    }),
    [currentPage, sortBy, direction, vehicleType],
  );

  const requestPayload = useMemo(() => {
    const activeSessionId = searchSessionId || searchSessionIdRef.current || null;
    return {
      ...debouncedPayload,
      searchSessionId: currentPage > 1 ? activeSessionId : null,
    };
  }, [debouncedPayload, currentPage, searchSessionId]);

  const {
    data: searchData,
    isFetching: vehiclesLoading,
    isError,
    isPlaceholderData,
  } = useQuery(getFilteredVehiclesQuery(requestPayload, queryParams));

  useEffect(() => {
    if (isError && onPageResponseChange) {
      onPageResponseChange({
        totalElements: 0,
        totalPages: 0,
        currentPage: 1,
        currentElements: 0,
        hasDirectVehicles: false,
      });
    }
  }, [isError, onPageResponseChange]);

  const { data: consultantData } = useQuery(
    getFilterConsualtQuery(debouncedConsultPayload),
  );

  // Resolve brand and model names for the PPC API and SEO URL
  const resolvedBrandName = useMemo(() => {
    if (selectedBrands.length !== 1) return "";
    const mId = selectedBrands[0];
    const candidateMakers = apiBodyType === "TWO_WHEELER" ? TWO_WHEELER_MAKERS : MAKER_NAME_MAPPING;
    const allMakers = candidateMakers;
    if (allMakers[mId]) {
      return allMakers[mId];
    }
    const found = brands.find((b) => String(b.value) === String(mId));
    if (found) return found.label;

    if (
      initialFilters.makerId &&
      String(initialFilters.makerId) === String(mId)
    ) {
      return initialFilters.brandName || "";
    }
    return "";
  }, [
    selectedBrands,
    brands,
    initialFilters.brandName,
    initialFilters.makerId,
  ]);

  const resolvedModelName = useMemo(() => {
    if (selectedBrands.length !== 1) return "";

    // If multiple models are selected, check if they all belong to a model family
    if (selectedModels.length > 1) {
      const family = detectFamilyFromSelection(selectedModels, selectedBrands[0]);
      if (family) {
        return family.key || family.familyName || "";
      }
      return "";
    }

    if (selectedModels.length === 1) {
      const modelId = selectedModels[0];
      const found = models.find((m) => String(m.value) === String(modelId));
      if (found) return found.label;

      if (
        initialFilters.modelId &&
        String(initialFilters.modelId) === String(modelId)
      ) {
        return initialFilters.model || "";
      }
    }
    return "";
  }, [selectedBrands, selectedModels, models, initialFilters.model, initialFilters.modelId]);

  const mappedVehicleTypeForAds = useMemo(() => {
    if (!vehicleType) return "FOUR_WHEELER";
    const normalized = vehicleType.toLowerCase();
    if (normalized.includes("2") || normalized.includes("two")) {
      return "TWO_WHEELER";
    }
    return "FOUR_WHEELER";
  }, [vehicleType]);

  const adParams = useMemo(() => {
    const params = {
      placement: "SEARCH_RESULT_PAGE",
      vehicleType: mappedVehicleTypeForAds,
      maxPrice: debouncedMaxPrice,
      page: 0,
      size: 10,
    };
    if (resolvedBrandName) {
      params.make = resolvedBrandName.toUpperCase();
    }
    if (resolvedModelName) {
      params.model = resolvedModelName;
    }
    return params;
  }, [mappedVehicleTypeForAds, resolvedBrandName, resolvedModelName, debouncedMaxPrice]);

  const { data: recommendedAdsData, isFetching: isAdsLoading } = useQuery({
    queryKey: ["recommended-vehicles-ads", adParams],
    queryFn: async () => {
      const res = await getAddRecomandedVehicle(adParams);
      return res;
    },
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  const recommendedVehicles = useMemo(() => {
    const list = recommendedAdsData?.data?.content || recommendedAdsData?.data || [];
    return (Array.isArray(list) ? list : []).map((item) => ({
      ...item.vehicle,
      sponsored: item.sponsored,
      adId: item.adId,
      billingType: item.billingType,
      placement: item.placement,
    }));
  }, [recommendedAdsData]);

  const primaryBucket = useMemo(
    () => pickPrimaryVehicleBucket(searchData),
    [searchData],
  );
  const topPicksPageResponse = primaryBucket.pageResponse || null;
  const newVehicles = primaryBucket.vehicles || [];

  useEffect(() => {
    if (currentPage === 1) {
      const seen = new Set();
      const unique = (newVehicles || []).filter((v) => {
        const id = v?.id || v?._id;
        if (!id) return true;
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      });
      setAccumulatedVehicles(unique);
      lastProcessedPageRef.current = 1;
      setIsLoadingMore(false);
    } else if (!isPlaceholderData && newVehicles.length > 0 && lastProcessedPageRef.current !== currentPage) {
      const responsePage = topPicksPageResponse?.currentPage;
      if (typeof responsePage === "number" && responsePage !== currentPage) {
        return;
      }
      lastProcessedPageRef.current = currentPage;
      setAccumulatedVehicles((prev) => {
        const seen = new Set(prev.map((v) => v?.id || v?._id).filter(Boolean));
        const nonDuplicates = (newVehicles || []).filter((v) => {
          const id = v?.id || v?._id;
          if (!id) return true;
          if (seen.has(id)) return false;
          seen.add(id);
          return true;
        });
        return [...prev, ...nonDuplicates];
      });
      setIsLoadingMore(false);
    } else if (!isPlaceholderData && !vehiclesLoading) {
      setIsLoadingMore(false);
    }
  }, [newVehicles, currentPage, isPlaceholderData, vehiclesLoading, topPicksPageResponse?.currentPage]);

  const vehicles = accumulatedVehicles;
  const relatedVehicles = useMemo(() => {
    const similar = Array.isArray(searchData?.similarVehicles)
      ? searchData.similarVehicles
      : (searchData?.similarVehicles?.content || []);
    if (similar.length > 0) return similar;

    const topPicks = Array.isArray(searchData?.topPicksVehicles?.vehicles)
      ? searchData.topPicksVehicles.vehicles
      : (Array.isArray(searchData?.topPicksVehicles)
        ? searchData.topPicksVehicles
        : (searchData?.topPicksVehicles?.content || []));
    if (topPicks.length > 0) return topPicks;

    return [];
  }, [searchData]);
  const priceBasedVehicles = Array.isArray(searchData?.priceMatchVehicles?.vehicles)
    ? searchData.priceMatchVehicles.vehicles
    : Array.isArray(searchData?.priceMatchVehicles)
      ? searchData.priceMatchVehicles
      : (searchData?.priceMatchVehicles?.content || []);


  // Sync selected filters → clean SEO slug URL (zero query params, production-style)
  // e.g. /search/buy-used-petrol-sedan-hyundai-cars-above-2-lakhs-ahmedabad
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Only include brand/model in the slug if exactly 1 brand is selected
    const brandName = selectedBrands.length === 1 ? (resolvedBrandName || null) : null;
    const modelName = (selectedBrands.length === 1 && selectedModels.length === 1) ? (resolvedModelName || null) : null;
    const locationName = selectedCityName || selectedStateName;

    // Budget
    let budgetParam = null;
    const currentMinLakh = debouncedMinPrice / 100000;
    const currentMaxLakh = debouncedMaxPrice / 100000;
    const isUnder = Math.round(debouncedMinPrice) === 0 && currentMaxLakh > 0 && debouncedMaxPrice < MAX;
    const isAbove = Math.round(currentMinLakh) >= 5 && debouncedMaxPrice >= 2000000;
    if (isUnder) {
      budgetParam = `0-${currentMaxLakh}`;
    } else if (isAbove) {
      budgetParam = `5-20`;
    } else if (debouncedMinPrice > MIN || debouncedMaxPrice < MAX) {
      budgetParam = `${currentMinLakh}-${currentMaxLakh}`;
    }

    // For SEO slug: use first selected value only (like CarDekho/OLX Autos)
    const fuel = selectedFuelTypes.length > 0 ? selectedFuelTypes[0] : null;
    const trans = selectedTransmissionTypes.length > 0 ? selectedTransmissionTypes[0] : null;
    const body = selectedBodyType.length > 0 ? selectedBodyType[0] : null;

    // Build clean SEO slug — no query params
    const targetSlug = generateSeoSlug({
      brandName,
      modelName,
      cityName: locationName,
      budget: budgetParam,
      vehicleType,
      fuelType: fuel,
      transmission: trans,
      bodyType: body,
    });

    const slugToUse = targetSlug || "buy-used-cars";
    const newUrl = `/search/${slugToUse}`;

    // Only push if the path actually changed (avoid infinite loops)
    if (newUrl !== window.location.pathname) {
      const sp = new URLSearchParams(window.location.search);
      if (isAvxTier) {
        sp.set("reecommInventory", "true");
      }
      if (sortByState) {
        sp.set("sortBy", sortByState);
        if (directionState) sp.set("direction", directionState);
      }
      const qs = sp.toString();
      const finalUrl = qs ? `${newUrl}?${qs}` : newUrl;
      window.history.replaceState(null, "", finalUrl);
    }
  }, [
    resolvedBrandName,
    resolvedModelName,
    selectedBrands,
    selectedModels,
    selectedCityName,
    selectedStateName,
    debouncedMinPrice,
    debouncedMaxPrice,
    vehicleType,
    selectedFuelTypes,
    selectedTransmissionTypes,
    selectedBodyType,
    isAvxTier,
  ]);

  useEffect(() => {
    if (onLoadingChange) {
      if (currentPage === 1) {
        onLoadingChange(vehiclesLoading);
      } else {
        onLoadingChange(false);
      }
    }
  }, [vehiclesLoading, currentPage, onLoadingChange]);

  // Sync callbacks & set totalPages and serverMaxPrice when searchData returns
  useEffect(() => {
    if (!searchData) return;

    if (searchData.searchSessionId) {
      searchSessionIdRef.current = searchData.searchSessionId;
      // Sync into state during page 1 so future pages (Load More) inherit it,
      // but do not mutate state while on page > 1 to avoid re-triggering the same page query.
      if (currentPage === 1 && searchSessionId !== searchData.searchSessionId) {
        setSearchSessionId(searchData.searchSessionId);
      }
    }

    if (typeof searchData.maxFilterPrice === "number" && searchData.maxFilterPrice > 0) {
      setServerMaxPrice(searchData.maxFilterPrice);
      if (currentPage === 1 && !userPriceInteractedRef.current && !budget) {
        setMaxPrice(searchData.maxFilterPrice);
        setDebouncedMaxPrice(searchData.maxFilterPrice);
      }
    }

    const similar = (Array.isArray(searchData?.similarVehicles)
      ? searchData.similarVehicles
      : (searchData?.similarVehicles?.content || [])) || [];
    const priceBased = Array.isArray(searchData.priceMatchVehicles?.vehicles)
      ? searchData.priceMatchVehicles.vehicles
      : (Array.isArray(searchData.priceMatchVehicles) ? searchData.priceMatchVehicles : []);

    // Align header count with the same bucket that supplies the visible grid
    const bucket = pickPrimaryVehicleBucket(searchData);
    const topPicksPR = bucket.pageResponse || {};
    const shownVehicles = bucket.vehicles || [];
    const directTotal = resolveDisplayTotalElements(topPicksPR, shownVehicles);

    setTotalPages(topPicksPR.totalPages || 0);
    setTotalElements(directTotal);

    if (onRelatedChange) onRelatedChange(similar);

    const combinedPageResponse = {
      ...topPicksPR,
      totalElements: directTotal,
      hasDirectVehicles: shownVehicles.length > 0 || directTotal > 0,
    };

    if (onPageResponseChange) onPageResponseChange(combinedPageResponse);

    const searchLabel =
      [brandParam, modelParam, selectedCityName || selectedStateName]
        .filter(Boolean)
        .join(" ") || pathname?.split("/").pop()?.replace(/-/g, " ") || "vehicle_search";
    trackSearchResults({
      search_string: searchLabel,
      results_count: directTotal,
      search_type: "search_results_page",
    });
    trackSearchResultsViewed({
      search_string: searchLabel,
      results_count: directTotal,
      search_type: "search_results_page",
      city: selectedCityName || undefined,
      state: selectedStateName || undefined,
    });
  }, [searchData, selectedCityName, selectedStateName, brandParam, modelParam, pathname]);

  // Emit consultants callback
  useEffect(() => {
    if (consultantData && onConsultChange) {
      onConsultChange(consultantData);
    }
  }, [consultantData, onConsultChange]);

  const handlePriceChangeRelease = () => {
    setCurrentPage(1);
    setIsLoadingMore(false);
    setSearchSessionId(null);
    searchSessionIdRef.current = null;
    setDebouncedMinPrice(minPrice);
    setDebouncedMaxPrice(maxPrice);
    const newPayload = buildPayload();
    prevPayloadStrRef.current = JSON.stringify(newPayload);
    setDebouncedPayload(newPayload);
    setDebouncedConsultPayload(buildConsultPayload());
  };

  // Synchronize options lists from URL params on mount/change
  // Synchronize options lists and filter states from URL params on change
  useEffect(() => {
    if (isSelfTriggered.current) return;

    const reccomInspectedVal = searchParams.get("reccomInspected");
    if (reccomInspectedVal === "true") {
      setAvxAssumed(true);
    } else if (reccomInspectedVal === null) {
      setAvxAssumed(false);
    }

    const isAvxTierVal =
      searchParams.get("isAvxTier") ||
      searchParams.get("reecommInventory") ||
      (searchParams.get("sellerType")?.toUpperCase() === "REECOMM" ? "true" : null);
    if (isAvxTierVal === "true") {
      setIsAvxTier(true);
    } else if (isAvxTierVal === null) {
      setIsAvxTier(false);
    }

    if (makerId && brandParam) {
      setBrands((prev) => {
        if (!prev.find((b) => b.value === makerId)) {
          return [{ value: makerId, label: brandParam }, ...prev];
        }
        return prev;
      });
    }
    if (modelIdParam && modelParam) {
      setModels((prev) => {
        if (!prev.find((m) => m.value === modelIdParam)) {
          return [{ value: modelIdParam, label: modelParam }, ...prev];
        }
        return prev;
      });
    }
    if (variantIdParam && variantParam) {
      setVariants((prev) => {
        if (!prev.find((v) => v.value === variantIdParam)) {
          return [{ value: variantIdParam, label: variantParam }, ...prev];
        }
        return prev;
      });
    }

    // Synchronize active filters when removed via SearchHeader chips, Clear All, or when navigating via global search/SEO slugs
    const activeMakerId = makerId || initialFilters.makerId;
    const qBrand = searchParams.get("brand") || searchParams.get("makerId") || initialFilters.brand || initialFilters.brandName;
    if (qBrand?.toLowerCase() === "all") {
      setSelectedBrands([]);
    } else if (activeMakerId) {
      setSelectedBrands([String(activeMakerId)]);
    } else if (qBrand) {
      setSelectedBrands([String(qBrand)]);
    }

    const activeModelId = modelIdParam || initialFilters.modelIds || initialFilters.modelId;
    const qModel = searchParams.get("model") || searchParams.get("modelId") || searchParams.get("modelIds");
    if (qModel?.toLowerCase() === "all") {
      setSelectedModels([]);
    } else if (activeModelId) {
      const parsedIds = Array.isArray(activeModelId)
        ? activeModelId.map(String)
        : String(activeModelId)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      setSelectedModels(parsedIds);
    }

    const qBodyType = searchParams.get("bodyType") || initialFilters.bodyType;
    if (!qBodyType || qBodyType.toLowerCase() === "all") {
      setSelectedBodyType([]);
    } else {
      setSelectedBodyType(qBodyType.toLowerCase().split(",").map(s => s.trim()));
    }

    const qFuelType = searchParams.get("fuelType") || initialFilters.fuelType;
    if (!qFuelType || qFuelType.toLowerCase() === "all") {
      setSelectedFuelTypes([]);
    } else {
      setSelectedFuelTypes(qFuelType.split(",").map((f) => standardizeFuelType(f)));
    }

    const qTransmission = searchParams.get("transmission") || initialFilters.transmission;
    if (!qTransmission || qTransmission.toLowerCase() === "all") {
      setSelectedTransmissionTypes([]);
    } else {
      setSelectedTransmissionTypes(qTransmission.toLowerCase().split(",").map(s => s.trim()));
    }

    const qCategory =
      searchParams.get("category") ||
      searchParams.get("vehicleTag") ||
      searchParams.get("tag") ||
      initialFilters.category ||
      initialFilters.vehicleTag;
    if (!qCategory || qCategory.toLowerCase() === "all") {
      setSelectedCategories([]);
    } else {
      const rawList = String(qCategory)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const allCats = [
        ...VEHICLE_CATEGORIES_BY_TYPE.FOUR_WHEELER,
        ...VEHICLE_CATEGORIES_BY_TYPE.TWO_WHEELER,
      ];
      const mapped = rawList.map((item) => {
        const lower = item.toLowerCase();
        const match = allCats.find(
          (c) => c.slug === lower || c.value.toLowerCase() === lower,
        );
        return match ? match.value : item.toUpperCase();
      });
      setSelectedCategories(mapped);
    }

    const qBudget = searchParams.get("budget") || initialFilters.budget;
    const qMinPrice = searchParams.get("minPrice") || initialFilters.minPrice;
    const qMaxPrice = searchParams.get("maxPrice") || initialFilters.maxPrice;
    if (!qBudget && !qMinPrice && !qMaxPrice && !searchParams.get("price")) {
      userPriceInteractedRef.current = false;
      setMinPrice(0);
      setMaxPrice(serverMaxPrice || fallbackMax);
      setDebouncedMinPrice(0);
      setDebouncedMaxPrice(serverMaxPrice || fallbackMax);
    } else if (qBudget) {
      const [min, max] = qBudget.replace(/\s/g, "").split("-");
      if (min && max) {
        const parsedMin = (parseFloat(min) || 0) * 100000;
        const parsedMax = max.toLowerCase() === "above" ? (serverMaxPrice || fallbackMax) : parseFloat(max) * 100000;
        setMinPrice(parsedMin);
        setMaxPrice(parsedMax);
        setDebouncedMinPrice(parsedMin);
        setDebouncedMaxPrice(parsedMax);
      }
    } else if (qMaxPrice || qMinPrice || searchParams.get("price")) {
      const parsedMin = qMinPrice ? Number(qMinPrice) : 0;
      const rawMax = qMaxPrice || searchParams.get("price");
      const parsedMax = rawMax ? Number(rawMax) : (serverMaxPrice || fallbackMax);
      setMinPrice(parsedMin);
      setMaxPrice(parsedMax);
      setDebouncedMinPrice(parsedMin);
      setDebouncedMaxPrice(parsedMax);
    }

    const qRating = searchParams.get("rating");
    if (!qRating) {
      setSelectedRating([]);
    } else {
      setSelectedRating([qRating]);
    }

    const qKm = searchParams.get("kmDistance") || searchParams.get("km");
    if (!qKm) {
      setKmDistance(0);
    } else {
      setKmDistance(Number(qKm));
    }

    const qSeller = searchParams.get("sellerType");
    if (!qSeller || qSeller.toUpperCase() === "REECOMM") {
      setSelectedSellerType([]);
    } else {
      setSelectedSellerType([qSeller.toUpperCase()]);
    }

    const effectiveStateId = searchParams.get("stateId") || initialFilters.stateId;
    const effectiveCityId = searchParams.get("cityId") || initialFilters.cityId;
    const effectiveTownId = searchParams.get("townId") || initialFilters.townId;
    const effectiveLocation = searchParams.get("location") || initialFilters.location;

    if (!effectiveStateId && !effectiveCityId && !effectiveTownId && !effectiveLocation) {
      setSelectedStateId(null);
      setSelectedStateName("");
      setSelectedCityId(null);
      setSelectedCityName("");
      setSelectedTownId(null);
      setSelectedTownName("");
    } else {
      if (effectiveStateId) {
        setSelectedStateId(Number(effectiveStateId));
        setSelectedStateName(searchParams.get("stateName") || initialFilters.stateName || "");
      } else {
        setSelectedStateId(null);
        setSelectedStateName("");
      }
      if (effectiveCityId) {
        setSelectedCityId(Number(effectiveCityId));
        setSelectedCityName(searchParams.get("cityName") || initialFilters.cityName || "");
      } else {
        setSelectedCityId(null);
        setSelectedCityName("");
      }
      if (effectiveTownId) {
        setSelectedTownId(Number(effectiveTownId));
        setSelectedTownName(searchParams.get("townName") || initialFilters.townName || "");
      } else {
        setSelectedTownId(null);
        setSelectedTownName("");
      }
    }

    const qVariant =
      searchParams.get("variant") || searchParams.get("variantId") || initialFilters.variantId;
    if (!qVariant) {
      setSelectedVariants([]);
    } else if (variantIdParam) {
      setSelectedVariants([String(variantIdParam)]);
    }

    const qYear = searchParams.get("year");
    if (!qYear) {
      setSelectedYear([]);
    } else {
      setSelectedYear([qYear]);
    }

    setCurrentPage(1);
  }, [searchParams, makerId, modelIdParam, variantIdParam]);

  /* ================= SYNC CONSULT PAYLOAD FOR AUTO-CONSULT ================= */
  useEffect(() => {
    if (!onConsultPayloadChange) return;

    const payload = buildConsultPayload();
    const safeStr = (v) => (v != null ? String(v) : "");

    const brandLabel =
      selectedBrands.length > 0
        ? brands.find((b) => safeStr(b.value) === safeStr(selectedBrands[0]))
          ?.label || ""
        : "";

    const modelLabel =
      selectedModels.length > 0
        ? models.find((m) => safeStr(m.value) === safeStr(selectedModels[0]))
          ?.label || ""
        : "";

    const bodyTypeLabel =
      selectedBodyType.length > 0
        ? selectedBodyType[0].charAt(0).toUpperCase() +
        selectedBodyType[0].slice(1).toLowerCase()
        : "";

    onConsultPayloadChange({
      ...payload,
      _labels: { brandLabel, modelLabel, bodyTypeLabel },
    });
  }, [
    selectedBrands,
    selectedModels,
    selectedBodyType,
    brands,
    models,
    debouncedMinPrice,
    debouncedMaxPrice,
    selectedCityId,
    selectedStateId,
  ]);

  // ── Load Brands with search ──
  const prevBrandParamsRef = useRef("");
  const loadBrands = async (page = 1, searchTerm = brandSearch) => {
    const key = JSON.stringify({ page, searchTerm: searchTerm.trim(), apiBodyType });
    if (prevBrandParamsRef.current === key) return;
    prevBrandParamsRef.current = key;

    if (brandLoading) return;
    setBrandLoading(true);

    try {
      const res = await getAndSearchMakers({
        searchTerm: searchTerm.trim() || undefined,
        page,
        limit: 10,
        bodyType: apiBodyType,
      });

      if (!res.success) return;

      const newBrands = res.data
        .map((item) => ({
          value: item.makeId.toString(),
          label: item.makeDisplay || item.makeName,
          logo: item.logo,
        }))
        .filter((item) => item.label && item.label.trim() !== "");

      setBrands((prev) => {
        if (page === 1) {
          const keep = prev.filter((p) => selectedBrands.includes(p.value));
          const filteredNew = newBrands.filter(
            (nb) => !keep.some((k) => k.value === nb.value),
          );
          return [...keep, ...filteredNew];
        }
        return [...prev, ...newBrands];
      });
      const meta = res.pagination;
      setBrandHasMore(meta ? page < meta.totalPages : false);
      setBrandPage(page);
    } catch (err) {
      console.error("Brands error:", err);
      prevBrandParamsRef.current = "";
      setBrandHasMore(false);
    } finally {
      setBrandLoading(false);
    }
  };

  useEffect(() => {
    if (brandSearchTimeoutRef.current)
      clearTimeout(brandSearchTimeoutRef.current);

    brandSearchTimeoutRef.current = setTimeout(() => {
      // Don't clear brands[] here — loadBrands(page=1) will preserve selected items
      setBrandPage(1);
      setBrandHasMore(true);
      loadBrands(1, brandSearch);
    }, 300);

    return () => clearTimeout(brandSearchTimeoutRef.current);
  }, [brandSearch, apiBodyType]);

  useEffect(() => {
    const fetchStates = async () => {
      try {
        const res = await getState();
        if (res?.data) {
          const mapped = res.data.map((s) => ({
            label: s.name,
            value: s.id,
          }));
          setStates(mapped);

          const targetState = selectedStateName;
          if (targetState && !selectedStateId) {
            const found = mapped.find(
              (s) =>
                s.label.trim().toLowerCase() === targetState.trim().toLowerCase()
            );
            if (found) {
              setSelectedStateId(Number(found.value));
              setSelectedStateName(found.label);
            }
          }
        }
      } catch (err) {
        console.error("Failed to load states:", err);
      }
    };

    fetchStates();
  }, [selectedStateName]);

  useEffect(() => {
    const fetchCities = async () => {
      if (!selectedStateId) {
        setCities([]);
        return;
      }

      try {
        const res = await getCities(selectedStateId);
        if (res?.data) {
          const mapped = res.data.map((c) => ({
            label: c.name,
            value: c.id,
          }));
          setCities(mapped);

          const targetCity = selectedCityName;
          if (targetCity) {
            const found = mapped.find(
              (c) =>
                c.label.trim().toLowerCase() === targetCity.trim().toLowerCase() ||
                c.label.trim().toLowerCase().includes(targetCity.trim().toLowerCase()) ||
                targetCity.trim().toLowerCase().includes(c.label.trim().toLowerCase())
            );
            if (found && (!selectedCityId || selectedCityId !== found.value)) {
              setSelectedCityId(Number(found.value));
              setSelectedCityName(found.label);
            }
          }
        }
      } catch (err) {
        console.error("Failed to load cities:", err);
        setCities([]);
      }
    };

    fetchCities();
  }, [selectedStateId, selectedCityName]);

  useEffect(() => {
    const fetchTowns = async () => {
      if (!selectedCityId) {
        setTowns([]);
        setSelectedTownId(null);
        setSelectedTownName("");
        return;
      }
      try {
        const res = await getAllTown(selectedCityId);
        if (res?.data) {
          setTowns(
            res.data.map((t) => ({
              label: t.name,
              value: t.id,
            })),
          );
        }
      } catch (err) {
        console.error("Failed to load towns:", err);
        setTowns([]);
      }
    };
    fetchTowns();
  }, [selectedCityId]);

  useEffect(() => {
    // Priority 1: Read location from URL query params or initialFilters
    const qCityId = searchParams.get("cityId") || initialFilters.cityId;
    const qStateId = searchParams.get("stateId") || initialFilters.stateId;
    const qLocation = searchParams.get("location") || initialFilters.location;
    const qStateName =
      searchParams.get("stateName") || initialFilters.stateName;
    const qCityName = searchParams.get("cityName") || initialFilters.cityName;

    // Handle location names even without IDs
    if (qLocation) {
      const parts = qLocation.split(",").map((s) => s.trim());
      if (parts[0]) setSelectedCityName(parts[0]);
      if (parts[1]) setSelectedStateName(parts[1]);
    } else {
      if (qStateName) setSelectedStateName(qStateName);
      if (qCityName) setSelectedCityName(qCityName);
    }

    if (qStateId) {
      setSelectedStateId(Number(qStateId));
      if (qCityId) setSelectedCityId(Number(qCityId));
      return; // skip localStorage fallback
    }

    // Priority 2: Fallback to localStorage removed as per user request to avoid auto-selecting location
  }, []);

  // Detect location via geolocation — only when user clicks the icon
  const handleDetectLocation = async () => {
    if (!navigator.geolocation) {
      console.warn("Geolocation not supported");
      return;
    }

    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 8000,
          maximumAge: 0,
        });
      });

      const { latitude: lat, longitude: lon } = position.coords;

      setLatitude(lat);
      setLongitude(lon);

      const res = await getUserCityAndStateByLatLong({
        latitude: lat,
        longitude: lon,
      });

      if (res?.status === "OK" && res?.data) {
        const { stateId, stateName, cityId, cityName } = res.data;

        setSelectedStateId(stateId);
        setSelectedStateName(stateName);
        setSelectedCityId(cityId);
        setSelectedCityName(cityName);
      }
    } catch (err) {
      console.error("Geolocation error:", err);
    }
  };

  const handleLoadMoreBrands = () => {
    if (brandLoading || !brandHasMore) return;
    loadBrands(brandPage + 1, brandSearch);
  };

  const handleBrandChange = (values) => {
    isSelfTriggered.current = true;
    setCurrentPage(1);
    lastProcessedPageRef.current = 1;
    setSelectedBrands(values);
  };

  const handleBrandsLoaded = useCallback((newBrands) => {
    setBrands((prev) => {
      const existing = new Set(prev.map((b) => b.value));
      const toAdd = newBrands.filter((b) => !existing.has(b.value));
      if (toAdd.length === 0) return prev;
      return [...prev, ...toAdd];
    });
  }, []);

  const handleModelsLoaded = useCallback((newModels) => {
    if (Array.isArray(newModels) && newModels.length > 0) {
      newModels.forEach((m) => {
        if (m.makerId) {
          const bIdStr = String(m.makerId);
          if (!brandModelsCacheRef.current[bIdStr]) {
            brandModelsCacheRef.current[bIdStr] = [];
          }
          if (
            !brandModelsCacheRef.current[bIdStr].some(
              (item) => String(item.value) === String(m.value),
            )
          ) {
            brandModelsCacheRef.current[bIdStr].push(m);
          }
        }
      });
    }
    setModels((prev) => {
      const existing = new Set(prev.map((m) => m.value));
      const toAdd = newModels.filter((m) => !existing.has(m.value));
      if (toAdd.length === 0) return prev;
      return [...prev, ...toAdd];
    });
  }, []);


  // Pre-fetch models for all selected brands to ensure multi-brand filtering never excludes models
  useEffect(() => {
    selectedBrands.forEach(async (bId) => {
      const num = Number(bId);
      if (!num || isNaN(num) || num <= 0) return;
      const key = String(num);
      if (!brandModelsCacheRef.current[key] || brandModelsCacheRef.current[key].length === 0) {
        try {
          const res = await getAndSearchModel({
            maker_id: num,
            page: 1,
            limit: 100,
            bodyType: apiBodyType,
          });
          if (res?.success && Array.isArray(res.data)) {
            const mapped = res.data
              .map((item) => ({
                value: item.modelId.toString(),
                label: item.modelDisplayName || item.modelName,
                makerId: key,
              }))
              .filter((item) => item.label && item.label.trim() !== "");

            brandModelsCacheRef.current[key] = mapped;
            setModels((prev) => {
              const existing = new Set(prev.map((m) => String(m.value)));
              const toAdd = mapped.filter((m) => !existing.has(String(m.value)));
              return toAdd.length > 0 ? [...prev, ...toAdd] : prev;
            });
          }
        } catch (err) {
          console.error("Error pre-fetching models for brand", num, err);
        }
      }
    });
  }, [selectedBrands, apiBodyType]);

  // ── Load Models with search ──
  const prevModelParamsRef = useRef("");
  const loadModels = async (page = 1, searchTerm = modelSearch) => {
    const key = JSON.stringify({ page, searchTerm: searchTerm.trim(), selectedBrands, apiBodyType });
    if (prevModelParamsRef.current === key) return;
    prevModelParamsRef.current = key;

    if (modelLoading) return;
    setModelLoading(true);

    try {
      const payload = {
        searchTerm: searchTerm.trim() || undefined,
        page,
        limit: 10,
        bodyType: apiBodyType,
      };

      const res = selectedBrands.length > 0
        ? await Promise.all(selectedBrands.map((id) => getAndSearchModel({ ...payload, maker_id: id })))
          .then((responses) => ({
            success: true,
            data: responses.flatMap((r) => r.success && r.data ? r.data : []),
            pagination: { totalPages: Math.max(...responses.map((r) => r.pagination?.totalPages || 1)) },
          }))
        : await getAndSearchModel(payload);

      if (!res.success) return;

      const newModels = res.data
        .map((item) => ({
          value: item.modelId.toString(),
          label: item.modelDisplayName || item.modelName,
        }))
        .filter((item) => item.label && item.label.trim() !== "");

      setModels((prev) => {
        if (page === 1) {
          const keep = prev.filter((p) => selectedModels.includes(p.value));
          const filteredNew = newModels.filter(
            (nm) => !keep.some((k) => k.value === nm.value),
          );
          return [...keep, ...filteredNew];
        }
        return [...prev, ...newModels];
      });
      const meta = res.pagination;
      setModelHasMore(meta ? page < meta.totalPages : false);
      setModelPage(page);
    } catch (err) {
      console.error("Models error:", err);
      prevModelParamsRef.current = "";
      setModelHasMore(false);
    } finally {
      setModelLoading(false);
    }
  };

  useEffect(() => {
    if (modelSearchTimeoutRef.current)
      clearTimeout(modelSearchTimeoutRef.current);

    modelSearchTimeoutRef.current = setTimeout(() => {
      // Don't clear models[] here — loadModels(page=1) will preserve selected items
      setModelPage(1);
      setModelHasMore(true);
      loadModels(1, modelSearch);
    }, 300);

    return () => clearTimeout(modelSearchTimeoutRef.current);
  }, [modelSearch, selectedBrands, apiBodyType]);

  const handleLoadMoreModels = () => {
    if (modelLoading || !modelHasMore) return;
    loadModels(modelPage + 1, modelSearch);
  };

  const handleModelChange = (values) => {
    isSelfTriggered.current = true;
    setCurrentPage(1);
    lastProcessedPageRef.current = 1;
    setSelectedModels(values);
    // Reset year when model changes
    setSelectedYear([]);
    setYears([]);
  };

  // ── Load Years by Model ──
  const loadYears = async () => {
    if (yearLoading) return;

    if (selectedModels.length === 0) {
      setYears([]);
      return;
    }

    setYearLoading(true);
    try {
      const modelId = selectedModels[0];
      const res = await getYearByModelId({ modelId, bodyType: apiBodyType });

      if (res.success && Array.isArray(res.data)) {
        const yearItems = res.data.map((y) => ({
          value: y.toString(),
          label: y.toString(),
        }));
        setYears(yearItems);
      } else {
        setYears([]);
      }
    } catch (err) {
      console.error("Years error:", err);
      setYears([]);
    } finally {
      setYearLoading(false);
    }
  };

  useEffect(() => {
    loadYears();
  }, [selectedModels, apiBodyType]);

  const handleYearChange = (values) => {
    setSelectedYear(values);
  };

  // ── Load Fuel Types ── (unchanged)
  const loadFuelTypes = async () => {
    if (fuelLoading) return;
    setFuelLoading(true);

    try {
      if (selectedModels.length > 0) {
        const modelId = selectedModels[0];

        const res = await getFuelTypeByModelId({
          modelId,
          bodyType: apiBodyType,
        });

        if (res.success && Array.isArray(res.data)) {
          const realFuelTypes = res.data.map((fuel) => {
            const std = standardizeFuelType(fuel);
            return {
              value: std,
              label: std,
            };
          });
          setFuelTypes(realFuelTypes);
        } else {
          setFuelTypes(DEFAULT_FUEL_TYPES);
        }
      } else {
        setFuelTypes(DEFAULT_FUEL_TYPES);
      }
    } catch (err) {
      console.error("Fuel types error:", err);
      setFuelTypes(DEFAULT_FUEL_TYPES);
    } finally {
      setFuelLoading(false);
    }
  };

  useEffect(() => {
    loadFuelTypes();
  }, [selectedModels, apiBodyType]);

  const handleFuelChange = (values) => {
    setSelectedFuelTypes(values);
  };

  // ── Load Transmission Types ── (unchanged)
  const loadTransmissionTypes = async () => {
    if (transmissionLoading) return;
    setTransmissionLoading(true);

    try {
      if (selectedModels.length > 0) {
        const modelId = selectedModels[0];

        const res = await getTransmissionTypeByModelId({
          modelId,
          bodyType: apiBodyType,
        });

        if (res.success && Array.isArray(res.data)) {
          const realTransmissions = res.data.map((type) => {
            let label = type;
            let value = type.toLowerCase();

            if (type === "AT") {
              label = "Automatic";
              value = "automatic";
            } else if (type === "MT") {
              label = "Manual";
              value = "manual";
            }

            return { value, label };
          });

          setTransmissionTypes(realTransmissions);
        } else {
          setTransmissionTypes([
            { value: "automatic", label: "Automatic" },
            { value: "manual", label: "Manual" },
          ]);
        }
      } else {
        setTransmissionTypes([
          { value: "automatic", label: "Automatic" },
          { value: "manual", label: "Manual" },
        ]);
      }
    } catch (err) {
      console.error("Transmission types error:", err);
      setTransmissionTypes([
        { value: "automatic", label: "Automatic" },
        { value: "manual", label: "Manual" },
      ]);
    } finally {
      setTransmissionLoading(false);
    }
  };

  useEffect(() => {
    loadTransmissionTypes();
  }, [selectedModels, apiBodyType]);

  // ── Load Variants with search ──
  const loadVariants = async (page = 1, searchTerm = variantSearch) => {
    if (variantLoading) return;
    setVariantLoading(true);

    try {
      if (selectedModels.length === 0 || selectedFuelTypes.length === 0) {
        setVariants([]);
        setVariantHasMore(false);
        setVariantPage(1);
        setVariantLoading(false);
        return;
      }

      // Standardize fuel type (ALL CAPS for backend)
      let fuelTypeToSend = selectedFuelTypes[0].toUpperCase();

      const payload = {
        searchTerm: searchTerm.trim() || undefined,
        page,
        limit: 10,
        modelId: selectedModels[0],
        fuelType: fuelTypeToSend,
        year: selectedYear.length > 0 ? selectedYear[0] : undefined,
        bodyType: apiBodyType,
      };

      const res = await getAndSearchVariant(payload);

      if (!res.success) {
        setVariants([]);
        setVariantHasMore(false);
        return;
      }

      const newVariants = res.data
        .map((item) => ({
          value: item.variantId.toString(),
          label: item.variantDisplayName || item.variantName,
        }))
        .filter((item) => item.label && item.label.trim() !== "");

      setVariants((prev) => {
        if (page === 1) {
          const keep = prev.filter((p) => selectedVariants.includes(p.value));
          const filteredNew = newVariants.filter(
            (nv) => !keep.some((k) => k.value === nv.value),
          );
          return [...keep, ...filteredNew];
        }
        return [...prev, ...newVariants];
      });
      const meta = res.meta || res.pagination;
      setVariantHasMore(meta ? page < meta.totalPages : false);
      setVariantPage(page);
    } catch (err) {
      console.error("Variants error:", err);
      setVariants([]);
      setVariantHasMore(false);
    } finally {
      setVariantLoading(false);
    }
  };

  useEffect(() => {
    if (variantSearchTimeoutRef.current)
      clearTimeout(variantSearchTimeoutRef.current);

    variantSearchTimeoutRef.current = setTimeout(() => {
      // Don't clear variants[] here — loadVariants(page=1) will preserve selected items
      setVariantPage(1);
      setVariantHasMore(true);
      loadVariants(1, variantSearch);
    }, 400);

    return () => clearTimeout(variantSearchTimeoutRef.current);
  }, [
    variantSearch,
    selectedModels,
    selectedFuelTypes,
    selectedYear,
    apiBodyType,
  ]);

  useEffect(() => {
    setVariantPage(1);
    setVariantHasMore(true);
    loadVariants(1, variantSearch);
  }, [selectedModels, selectedFuelTypes, selectedYear, apiBodyType]);

  const handleLoadMoreVariants = () => {
    if (variantLoading || !variantHasMore) return;
    loadVariants(variantPage + 1, variantSearch);
  };

  const getTrackBackground = () => {
    const safeMin = isNaN(minPrice) ? 0 : minPrice;
    const safeMax = isNaN(maxPrice) ? MAX : maxPrice;
    const minPercent = ((safeMin - MIN) / (MAX - MIN)) * 100;
    const maxPercent = ((safeMax - MIN) / (MAX - MIN)) * 100;

    return `linear-gradient(
    to right,
    #e5e7eb 0%,
    #e5e7eb ${minPercent}%,
    #3b82f6 ${minPercent}%,
    #3b82f6 ${maxPercent}%,
    #e5e7eb ${maxPercent}%,
    #e5e7eb 100%
  )`;
  };

  const handleTrackClick = (e) => {
    if (e.target.type === "range") return;
    userPriceInteractedRef.current = true;
    const rect = e.currentTarget.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, offsetX / rect.width));
    const rawValue = MIN + percentage * (MAX - MIN);
    const clickedValue = Math.round(rawValue / PRICE_STEP) * PRICE_STEP;

    const distToMin = Math.abs(clickedValue - minPrice);
    const distToMax = Math.abs(clickedValue - maxPrice);

    if (distToMin < distToMax) {
      setMinPrice(Math.min(clickedValue, maxPrice - PRICE_STEP));
    } else {
      setMaxPrice(Math.max(clickedValue, minPrice + PRICE_STEP));
    }
    handlePriceChangeRelease();
  };

  const handleKmTrackClick = (e) => {
    if (e.target.type === "range") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, offsetX / rect.width));
    const rawValue = percentage * MAX_KM;
    const clickedValue = Math.round(rawValue);

    setKmDistance(clickedValue);
    handlePriceChangeRelease();
  };


  const getKmTrackBackground = () => {
    const percent = (kmDistance / MAX_KM) * 100;

    return `linear-gradient(
    to right,
    var(--color-fourth) 0%,
    var(--color-fourth) ${percent}%,
    #e5e7eb ${percent}%,
    #e5e7eb 100%
  )`;
  };

  const vehicleTypes = useMemo(() => {
    if (apiBodyType === "TWO_WHEELER") {
      return [
        { value: "scooter", label: "Scooters" },
        { value: "commuter_bikes", label: "Commuter Bikes" },
        { value: "sports_bikes", label: "Sports Bikes" },
        { value: "cruiser_retro", label: "Cruiser & Retro" },
        { value: "adventure_touring", label: "Adventure & Touring" },
        { value: "electric_2w", label: "Electric 2W" },
      ];
    }
    return [
      { value: "suv", label: "SUV" },
      { value: "sedan", label: "Sedan" },
      { value: "hatchback", label: "Hatchback" },
      { value: "muv", label: "MUV" },
      { value: "luxury suv", label: "Luxury SUV" },
      { value: "luxury sedan", label: "Luxury Sedan" },
    ];
  }, [apiBodyType]);

  const ratings = [
    { value: "4.5", label: "⭐ 4.5+ Rating" },
    { value: "4.0", label: "⭐ 4.0+ Rating" },
  ];

  const sellerType = [
    { value: "CONSULTANT", label: "Consultant" },
    { value: "USER_SELLER", label: "Individual" },
  ];

  // year data is now fetched dynamically via getYearByModelId

  const handleTransmissionChange = (values) => {
    setSelectedTransmissionTypes(values);
  };

  const handleVariantChange = (values) => {
    setSelectedVariants(values);
  };

  // ── Real-time filter tag emission ──
  useEffect(() => {
    const tags = [];
    const brandLabels = selectedBrands.map((bId) => {
      const found = brands.find((b) => String(b.value) === String(bId));
      if (found) return found.label;
      const candidateMakers = apiBodyType === "TWO_WHEELER" ? TWO_WHEELER_MAKERS : MAKER_NAME_MAPPING;
      const allMakers = candidateMakers;
      return allMakers[bId] || (String(bId) === String(initialFilters?.makerId) ? initialFilters?.brandName : "") || String(bId);
    }).filter(Boolean);

    const modelLabels = selectedModels.map((mId) => {
      const found = models.find((m) => String(m.value) === String(mId));
      if (found) return found.label;
      if (initialFilters?.modelNamesMap?.[mId]) return initialFilters.modelNamesMap[mId];
      return (String(mId) === String(initialFilters?.modelId) ? initialFilters?.model : "") || String(mId);
    }).filter(Boolean);

    const variantLabels = variants
      .filter((v) => selectedVariants.some((id) => String(id) === String(v.value)))
      .map((v) => v.label);

    if (brandLabels.length > 0) brandLabels.forEach(label => tags.push({ label, type: "brand" }));
    if (modelLabels.length > 0) modelLabels.forEach(label => tags.push({ label, type: "model" }));
    if (variantLabels.length > 0) variantLabels.forEach(label => tags.push({ label, type: "variant" }));

    if (selectedFuelTypes.length > 0) selectedFuelTypes.forEach(label => tags.push({ label, type: "fuel" }));
    if (selectedTransmissionTypes.length > 0) selectedTransmissionTypes.forEach(label => tags.push({ label, type: "transmission" }));

    if (selectedCategories.length > 0) {
      selectedCategories.forEach((cVal) => {
        const match = categoryItems.find((c) => c.value === cVal);
        tags.push({ label: match ? match.label : cVal, type: "category" });
      });
    }
    if (selectedBodyType.length > 0) {
      selectedBodyType.forEach(b => tags.push({
        label: b.charAt(0).toUpperCase() + b.slice(1).toLowerCase(),
        type: "bodyType"
      }));
    }

    if (selectedYear.length > 0) selectedYear.forEach(label => tags.push({ label: String(label), type: "year" }));

    // Show both city and state
    const locationParts = [];
    if (selectedCityName) locationParts.push(selectedCityName);
    if (selectedStateName) locationParts.push(selectedStateName);
    if (selectedTownName) locationParts.push(selectedTownName);
    if (locationParts.length > 0) tags.push({ label: locationParts.join(", "), type: "location" });

    if (minPrice > MIN || maxPrice < MAX) {
      if (minPrice === MIN && maxPrice < MAX) {
        const label = maxPrice < 100000 ? `₹${Math.round(maxPrice / 1000)}k` : `₹${(maxPrice / 100000).toFixed(1)}L`;
        tags.push({ label: `Under ${label}`, type: "price" });
      } else {
        tags.push({ label: `₹${(minPrice / 100000).toFixed(1)}L–₹${(maxPrice / 100000).toFixed(1)}L`, type: "price" });
      }
    }

    if (kmDistance > 0) tags.push({ label: `≤${kmDistance.toLocaleString()} km`, type: "km" });
    if (selectedRating.length > 0) tags.push({ label: `${selectedRating[0]}+ ⭐`, type: "rating" });
    if (selectedSellerType.length > 0) {
      tags.push({
        label: selectedSellerType[0] === "CONSULTANT" ? "Consultant" : "Individual",
        type: "sellerType"
      });
    }

    if (isAvxTier) tags.push({ label: "Reecomm Inventory", type: "isAvxTier" });

    onFilterChange?.(tags);
    setActiveTagCount(tags.length);
  }, [
    selectedBrands,
    selectedModels,
    selectedVariants,
    selectedFuelTypes,
    selectedTransmissionTypes,
    selectedBodyType,
    selectedYear,
    selectedCityName,
    selectedStateName,
    selectedTownName,
    minPrice,
    maxPrice,
    kmDistance,
    selectedRating,
    selectedSellerType,
    isAvxTier,
    brands,
    models,
    variants,
  ]);

  const handleRemoveFilter = useCallback(
    (chipLabel) => {
      if (!chipLabel) return;
      isSelfTriggered.current = true;
      const lower = chipLabel.toLowerCase();

      // 1. Transmission
      if (selectedTransmissionTypes.some((t) => t.toLowerCase() === lower)) {
        setSelectedTransmissionTypes((prev) =>
          prev.filter((t) => t.toLowerCase() !== lower),
        );
        return;
      }
      // Category
      const catObj = categoryItems.find(
        (c) => c.label.toLowerCase() === lower || c.value.toLowerCase() === lower,
      );
      if (catObj && selectedCategories.includes(catObj.value)) {
        setSelectedCategories((prev) =>
          prev.filter((val) => val !== catObj.value),
        );
        return;
      }
      // 2. Fuel Type
      if (selectedFuelTypes.some((f) => f.toLowerCase() === lower)) {
        setSelectedFuelTypes((prev) =>
          prev.filter((f) => f.toLowerCase() !== lower),
        );
        return;
      }
      // 3. Body Type
      if (selectedBodyType.some((b) => b.toLowerCase() === lower)) {
        setSelectedBodyType((prev) =>
          prev.filter((b) => b.toLowerCase() !== lower),
        );
        return;
      }
      // 4. Year
      if (selectedYear.some((y) => String(y).toLowerCase() === lower)) {
        setSelectedYear((prev) =>
          prev.filter((y) => String(y).toLowerCase() !== lower),
        );
        return;
      }
      // 5. Brand
      const brandObj = brands.find(
        (b) => String(b.label || "").toLowerCase() === lower,
      );
      if (brandObj && selectedBrands.some((id) => String(id) === String(brandObj.value))) {
        setCurrentPage(1);
        lastProcessedPageRef.current = 1;
        const brandIdToRemove = String(brandObj.value);
        const nextBrands = selectedBrands.filter((id) => String(id) !== brandIdToRemove);
        setSelectedBrands(nextBrands);

        // Remove any models that belong to the removed brand
        const cachedModels = brandModelsCacheRef.current[brandIdToRemove] || [];
        const stateModels = models.filter((m) => String(m.makerId) === brandIdToRemove);
        const brandModelIds = new Set([...cachedModels, ...stateModels].map((m) => String(m.value || m.modelId)));
        setSelectedModels((prev) => prev.filter((mId) => !brandModelIds.has(String(mId))));

        if (nextBrands.length === 0) {
          setSelectedModels([]);
        }
        return;
      }
      if (
        String(resolvedBrandName).toLowerCase() === lower &&
        selectedBrands.length > 0
      ) {
        setCurrentPage(1);
        lastProcessedPageRef.current = 1;
        const brandIdToRemove = String(selectedBrands[0]);
        const nextBrands = selectedBrands.filter((id) => String(id) !== brandIdToRemove);
        setSelectedBrands(nextBrands);

        const cachedModels = brandModelsCacheRef.current[brandIdToRemove] || [];
        const stateModels = models.filter((m) => String(m.makerId) === brandIdToRemove);
        const brandModelIds = new Set([...cachedModels, ...stateModels].map((m) => String(m.value || m.modelId)));
        setSelectedModels((prev) => prev.filter((mId) => !brandModelIds.has(String(mId))));

        if (nextBrands.length === 0) {
          setSelectedModels([]);
        }
        return;
      }
      // 6. Model
      const modelObj = models.find(
        (m) => String(m.label || "").toLowerCase() === lower,
      );
      if (modelObj && selectedModels.some((id) => String(id) === String(modelObj.value))) {
        setCurrentPage(1);
        lastProcessedPageRef.current = 1;
        setSelectedModels((prev) =>
          prev.filter((val) => String(val) !== String(modelObj.value)),
        );
        return;
      }
      if (
        String(resolvedModelName).toLowerCase() === lower &&
        selectedModels.length > 0
      ) {
        setCurrentPage(1);
        lastProcessedPageRef.current = 1;
        setSelectedModels((prev) => prev.filter((val) => String(val) !== String(selectedModels[0])));
        return;
      }
      // 7. Variant
      const variantObj = variants.find(
        (v) => String(v.label || "").toLowerCase() === lower,
      );
      if (variantObj && selectedVariants.includes(variantObj.value)) {
        setSelectedVariants((prev) =>
          prev.filter((val) => val !== variantObj.value),
        );
        return;
      }
      // 8. Price range / Budget
      if (
        lower.includes("₹") ||
        lower.includes("under") ||
        lower.includes("l–") ||
        lower.includes("–") ||
        lower.includes("lakh") ||
        lower.includes("price") ||
        lower.includes("budget")
      ) {
        userPriceInteractedRef.current = true;
        const effectiveMax = serverMaxPrice || fallbackMax;
        setMinPrice(0);
        setMaxPrice(effectiveMax);
        setDebouncedMinPrice(0);
        setDebouncedMaxPrice(effectiveMax);
        return;
      }
      // 9. KM Distance
      if (lower.includes("km") || lower.includes("≤")) {
        setKmDistance(0);
        return;
      }
      // 10. Rating
      if (lower.includes("⭐") || lower.includes("rating")) {
        setSelectedRating([]);
        return;
      }
      // 11. Seller Type
      if (lower === "consultant" || lower === "individual") {
        setSelectedSellerType([]);
        return;
      }
      // 12. Reecomm Inventory
      if (lower.includes("reecomm inventory")) {
        setIsAvxTier(false);
        setCurrentPage(1);
        if (typeof window !== "undefined") {
          const url = new URL(window.location.href);
          url.searchParams.delete("reecommInventory");
          url.searchParams.delete("isAvxTier");
          url.searchParams.delete("sellerType");
          window.history.replaceState(null, "", url.toString());
        }
        return;
      }
      // 12. Location (City / State / Town)
      if (
        lower.includes(",") ||
        (selectedCityName &&
          lower.includes(selectedCityName.toLowerCase())) ||
        (selectedStateName &&
          lower.includes(selectedStateName.toLowerCase())) ||
        (selectedTownName &&
          lower.includes(selectedTownName.toLowerCase()))
      ) {
        if (initialFilters) {
          initialFilters.cityId = null;
          initialFilters.cityName = "";
          initialFilters.stateId = null;
          initialFilters.stateName = "";
          initialFilters.location = "";
        }
        setSelectedCityId(null);
        setSelectedCityName("");
        setSelectedStateId(null);
        setSelectedStateName("");
        setSelectedTownId(null);
        setSelectedTownName("");
        setCities([]);
        setTowns([]);
        return;
      }
    },
    [
      selectedTransmissionTypes,
      selectedFuelTypes,
      selectedBodyType,
      selectedYear,
      selectedBrands,
      selectedModels,
      selectedVariants,
      brands,
      models,
      variants,
      selectedCityName,
      selectedStateName,
      selectedTownName,
      resolvedBrandName,
      resolvedModelName,
      serverMaxPrice,
      fallbackMax,
      initialFilters,
    ],
  );

  const handleClearFilters = useCallback(async () => {
    isSelfTriggered.current = true;
    userPriceInteractedRef.current = true;
    const defaultUrl =
      apiBodyType === "TWO_WHEELER"
        ? "/search/buy-used-two-wheelers"
        : "/search/buy-used-cars";

    if (initialFilters) {
      initialFilters.cityId = null;
      initialFilters.cityName = "";
      initialFilters.stateId = null;
      initialFilters.stateName = "";
      initialFilters.location = "";
      initialFilters.makerId = null;
      initialFilters.brand = "";
      initialFilters.brandName = "";
      initialFilters.modelId = null;
      initialFilters.modelIds = [];
      initialFilters.model = "";
      initialFilters.budget = null;
      initialFilters.fuelType = null;
      initialFilters.transmission = null;
      initialFilters.bodyType = null;
      initialFilters.category = null;
      initialFilters.vehicleTag = null;
    }

    window.history.replaceState(null, "", defaultUrl);
    if (router?.replace) {
      router.replace(defaultUrl, undefined, { shallow: true });
    }

    const isAlreadyCleared =
      currentPage === 1 &&
      !sortBy &&
      !direction &&
      JSON.stringify(debouncedPayload || {}) === "{}";

    setSortByState("");
    setDirectionState("");
    prevSortRef.current = { sortBy: "", direction: "" };
    if (!isAlreadyCleared) {
      setAccumulatedVehicles([]);
    } else if (accumulatedVehicles.length === 0 && newVehicles.length > 0) {
      setAccumulatedVehicles(newVehicles);
    }
    lastProcessedPageRef.current = 1;
    setSearchSessionId(null);
    searchSessionIdRef.current = null;

    // Reset brand & model
    setSelectedBrands([]);
    setSelectedModels([]);
    setBrandSearch("");
    setModelSearch("");
    setBrands([]);
    setModels([]);
    setBrandPage(1);
    setModelPage(1);
    setBrandHasMore(true);
    setModelHasMore(true);

    // Reset state, city & town
    setSelectedStateId(null);
    setSelectedStateName("");
    setSelectedCityId(null);
    setSelectedCityName("");
    setSelectedTownId(null);
    setSelectedTownName("");
    setTowns([]);
    setCities([]);

    // Reset fuel & transmission
    setSelectedFuelTypes([]);
    setSelectedTransmissionTypes([]);
    setSelectedCategories([]);
    setTransmissionTypes([
      { value: "automatic", label: "Automatic" },
      { value: "manual", label: "Manual" },
    ]);

    // Reset body type, rating, seller type
    setSelectedBodyType([]);
    setSelectedRating([]);
    setSelectedSellerType([]);
    setAvxAssumed(false);
    setIsAvxTier(false);

    // Reset year
    setSelectedYear([]);
    setYears([]);

    // Reset variants
    setVariants([]);
    setVariantSearch("");
    setVariantPage(1);
    setVariantHasMore(false);

    // Reset price & km
    const effectiveMax = serverMaxPrice || fallbackMax;
    setMinPrice(0);
    setMaxPrice(effectiveMax);
    setDebouncedMinPrice(0);
    setDebouncedMaxPrice(effectiveMax);
    setKmDistance(0);

    // Reset pagination
    setCurrentPage(1);
    setIsLoadingMore(false);
    setSearchSessionId(null);
    searchSessionIdRef.current = null;
    prevPayloadStrRef.current = JSON.stringify({});
    lastProcessedPageRef.current = 1;

    // Reset filter chips immediately
    onFilterChange?.([]);

    // Reload vehicles with empty payload and scroll to top
    setDebouncedPayload({});
    setDebouncedConsultPayload({});
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Reload brands
    loadBrands(1, "");
  }, [
    accumulatedVehicles.length,
    apiBodyType,
    currentPage,
    debouncedPayload,
    direction,
    fallbackMax,
    initialFilters,
    loadBrands,
    newVehicles,
    onFilterChange,
    router,
    serverMaxPrice,
    sortBy,
  ]);

  useEffect(() => {
    if (onRemoveFilterHandlerChange) {
      onRemoveFilterHandlerChange(() => handleRemoveFilter);
    }
  }, [onRemoveFilterHandlerChange, handleRemoveFilter]);

  useEffect(() => {
    if (onClearAllHandlerChange) {
      onClearAllHandlerChange(() => handleClearFilters);
    }
  }, [onClearAllHandlerChange, handleClearFilters]);

  const handleSortChange = useCallback((option) => {
    const nextSortBy = option?.sortBy || "";
    const nextDirection = option?.direction || "";
    prevSortRef.current = { sortBy: nextSortBy, direction: nextDirection };
    setSortByState(nextSortBy);
    setDirectionState(nextDirection);
    setCurrentPage(1);
    setIsLoadingMore(false);
    setAccumulatedVehicles([]);
    lastProcessedPageRef.current = 1;
    setSearchSessionId(null);
    searchSessionIdRef.current = null;
  }, []);

  useEffect(() => {
    if (onSortChangeHandlerChange) {
      onSortChangeHandlerChange(() => handleSortChange);
    }
  }, [onSortChangeHandlerChange, handleSortChange]);

  const handlePageChange = (page) => {
    const maxAllowedPage = totalElements > vehicles.length ? totalPages + 1 : totalPages;
    if (page < 1 || page > maxAllowedPage) return;
    setIsLoadingMore(true);
    setCurrentPage(page);
  };

  // Save/overwrite selected location to localStorage on Apply
  const handleApplyFilter = async () => {
    setCurrentPage(1);
    setIsLoadingMore(false);
    setSearchSessionId(null);
    searchSessionIdRef.current = null;
    const newPayload = buildPayload();
    prevPayloadStrRef.current = JSON.stringify(newPayload);
    setDebouncedPayload(newPayload);
    setDebouncedConsultPayload(buildConsultPayload());
  };

  return (
    <div className="w-full min-h-screen flex flex-col lg:flex-row relative text-secondary mt-5 gap-4">
      {/* Top Ambient Brand Gradient Shade (Owned Mode) */}
      {isAvxTier && (
        <div className="pointer-events-none fixed inset-x-0 top-0 h-[280px] bg-gradient-to-b from-fourth/20 via-fourth/[0.07] to-transparent z-0 transition-opacity duration-500" />
      )}
      {/* Desktop-only AdSense rail — left of filter; only on extra large screens (1536px+); null when no ad / not eligible */}
      <AdSenseAd
        enabled={adsEnabled}
        slot={process.env.NEXT_PUBLIC_ADSENSE_SEARCH_RAIL_SLOT}
        format="vertical"
        fullWidthResponsive={false}
        className="hidden 2xl:block w-[160px] shrink-0 sticky top-[84px] self-start z-0 min-h-[600px]"
      />

      {/* ================= DESKTOP SIDEBAR + ALL/OWNED TABS ================= */}
      <div className="hidden lg:flex flex-col gap-3 w-[328px] shrink-0 sticky top-[84px] self-start">
        {/* Segmented All | Owned Tab */}
        <div className="grid grid-cols-2 p-1 rounded-full bg-primary/5 border border-third/30 backdrop-blur-md">
          <button
            type="button"
            onClick={() => { if (isAvxTier) handleToggleReecommInventory(); }}
            className={`py-2 px-4 rounded-full text-xs sm:text-sm font-bold transition-all duration-300 cursor-pointer ${!isAvxTier
                ? "bg-fourth text-white shadow-md shadow-fourth/25"
                : "text-third hover:text-primary"
              }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => { if (!isAvxTier) handleToggleReecommInventory(); }}
            className={`py-2 px-4 rounded-full text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer ${isAvxTier
                ? "bg-fourth text-white shadow-md shadow-fourth/25"
                : "text-third hover:text-primary"
              }`}
          >
            <img
              src="/logo/r-main.svg"
              alt="Reecomm"
              className={`w-4 h-4 object-contain ${isAvxTier ? "brightness-0 invert" : "opacity-75"}`}
            />
            <span>Owned</span>
          </button>
        </div>

        <aside
          className={`
            flex
            w-full
            border
            p-4
            flex-col
            gap-6
            rounded-xl
            max-h-[calc(100vh-156px)]
            overflow-y-auto
            custom-scrollbar
            transition-colors duration-300
            ${isAvxTier ? "border-fourth/40 bg-fourth/[0.04]" : "border-third/40"}
          `}
        >
          <div className="relative z-10">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-primary mb-4">
                Filter Your Result
              </h2>

              <button
                className="flex items-center gap-2 mb-4 px-2 py-2 
    text-sm font-semibold
    text-primary/60 hover:text-primary
    transition-all duration-200
    cursor-pointer"
                onClick={handleClearFilters}
              >
                Clear All
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {/* ================= STATE & CITY SELECTOR ================= */}
              <div className="space-y-4">
                {/* ---------- STATE DROPDOWN ---------- */}
                <div className="relative">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs text-third">State</label>
                    <button
                      type="button"
                      onClick={handleDetectLocation}
                      className="flex items-center gap-1 text-xs text-primary/70 hover:text-primary cursor-pointer transition-colors"
                      title="Use my current location"
                    >
                      <MapPin size={14} />
                      <span>Detect</span>
                    </button>
                  </div>
                  <CustomSelect
                    value={selectedStateId}
                    options={states}
                    placeholder="Select State"
                    variant="transparent"
                    onChange={(val) => {
                      if (!val) {
                        if (initialFilters) {
                          initialFilters.stateId = null;
                          initialFilters.stateName = "";
                          initialFilters.cityId = null;
                          initialFilters.cityName = "";
                          initialFilters.location = "";
                        }
                        setSelectedStateId(null);
                        setSelectedStateName("");
                        setSelectedCityId(null);
                        setSelectedCityName("");
                        setSelectedTownId(null);
                        setSelectedTownName("");
                        setCities([]);
                        setTowns([]);
                        return;
                      }
                      const s = states.find(
                        (st) => String(st.value) === String(val),
                      );
                      setSelectedStateId(Number(val));
                      setSelectedStateName(s ? s.label : "");
                      setSelectedCityId(null);
                      setSelectedCityName("");
                      setSelectedTownId(null);
                      setSelectedTownName("");
                    }}
                  />
                </div>

                {/* ---------- CITY DROPDOWN ---------- */}
                <div className="relative">
                  <label className="text-xs text-third block mb-1">City</label>
                  <CustomSelect
                    value={selectedCityId}
                    options={cities}
                    placeholder={
                      selectedStateId ? "Select City" : "Select state first"
                    }
                    variant="transparent"
                    disabled={!selectedStateId}
                    onChange={(val) => {
                      if (!val) {
                        if (initialFilters) {
                          initialFilters.cityId = null;
                          initialFilters.cityName = "";
                          initialFilters.location = "";
                        }
                        setSelectedCityId(null);
                        setSelectedCityName("");
                        setSelectedTownId(null);
                        setSelectedTownName("");
                        setTowns([]);
                        return;
                      }
                      const c = cities.find(
                        (ct) => String(ct.value) === String(val),
                      );
                      setSelectedCityId(Number(val));
                      setSelectedCityName(c ? c.label : "");
                      setSelectedTownId(null);
                      setSelectedTownName("");
                    }}
                  />
                </div>

                {/* ---------- TOWN DROPDOWN ---------- */}
                <div className="relative">
                  <label className="text-xs text-third block mb-1">Town</label>
                  <CustomSelect
                    value={selectedTownId}
                    options={towns}
                    placeholder={
                      selectedCityId ? "Select Town" : "Select city first"
                    }
                    variant="transparent"
                    disabled={!selectedCityId}
                    onChange={(val) => {
                      if (!val) {
                        setSelectedTownId(null);
                        setSelectedTownName("");
                        return;
                      }
                      const t = towns.find(
                        (tn) => String(tn.value) === String(val),
                      );
                      setSelectedTownId(Number(val));
                      setSelectedTownName(t ? t.label : "");
                    }}
                  />
                </div>

                <div className="hidden lg:flex items-center justify-between px-4 py-3 rounded-lg border border-white/20 backdrop-blur-md bg-transparent">
                  <span className="text-primary font-semibold text-sm">
                    Reecomm Inspected
                  </span>

                  <button
                    type="button"
                    onClick={() => setAvxAssumed(!avxAssumed)}
                    className={`relative w-12 h-6 rounded-full transition cursor-pointer ${avxAssumed ? "bg-fourth" : "bg-white/20"}`}
                  >
                    <span
                      className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white transition-transform ${avxAssumed ? "translate-x-6" : "translate-x-0"}`}
                    />
                  </button>
                </div>

                <FilterSection title="Budget" defaultOpen={true}>
                  <div className="flex flex-col gap-2 mt-3">
                    <div className="flex justify-between text-xs text-primary/70 mb-1">
                      <span>Min Price</span>
                      <span>Max Price</span>
                    </div>

                    <div className="relative h-6 flex items-center cursor-pointer" onPointerDown={handleTrackClick}>
                      <div
                        className="absolute w-full h-1.5 rounded-full transition-all duration-300 ease-out"
                        style={{ background: getTrackBackground() }}
                      />

                      <input
                        type="range"
                        min={MIN}
                        max={MAX}
                        step={PRICE_STEP}
                        value={minPrice}
                        onChange={(e) => {
                          userPriceInteractedRef.current = true;
                          setMinPrice(Math.min(+e.target.value, maxPrice - PRICE_STEP));
                        }}
                        onMouseUp={handlePriceChangeRelease}
                        onTouchEnd={handlePriceChangeRelease}
                        className="dual-range z-30"
                      />

                      <input
                        type="range"
                        min={MIN}
                        max={MAX}
                        step={PRICE_STEP}
                        value={maxPrice}
                        onChange={(e) => {
                          userPriceInteractedRef.current = true;
                          setMaxPrice(Math.max(+e.target.value, minPrice + PRICE_STEP));
                        }}
                        onMouseUp={handlePriceChangeRelease}
                        onTouchEnd={handlePriceChangeRelease}
                        className="dual-range z-40"
                      />
                    </div>

                    <div className="flex justify-between text-xs text-primary/70 mb-1">
                      <span>₹{minPrice.toLocaleString("en-IN")}</span>
                      <span>₹{(isNaN(maxPrice) ? MAX : Math.min(maxPrice, MAX)).toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                </FilterSection>
              </div>

              <FilterSection
                title="Brand & Model"
                selectedCount={brandModelSelectedCount}
                defaultOpen={true}
                onClear={() => {
                  isSelfTriggered.current = true;
                  setCurrentPage(1);
                  lastProcessedPageRef.current = 1;
                  setSelectedBrands([]);
                  setSelectedModels([]);
                }}
              >
                <BrandModelFilter
                  selectedBrands={selectedBrands}
                  onBrandChange={handleBrandChange}
                  selectedModels={selectedModels}
                  onModelChange={handleModelChange}
                  apiBodyType={apiBodyType}
                  onBrandsLoaded={handleBrandsLoaded}
                  onModelsLoaded={handleModelsLoaded}
                  onModelsByBrandLoaded={handleModelsByBrandLoaded}
                  allLoadedModels={models}
                />
              </FilterSection>

              <FilterSection
                title="Category"
                selectedCount={selectedCategories.length}
              >
                <ChipGroup
                  title=""
                  items={categoryItems}
                  selected={selectedCategories}
                  onChange={setSelectedCategories}
                  allowMultiple={true}
                />
              </FilterSection>

              <FilterSection
                title="Fuel Type"
                selectedCount={selectedFuelTypes.length}
              >
                <ChipGroup
                  title=""
                  selected={selectedFuelTypes}
                  items={fuelTypes}
                  onChange={handleFuelChange}
                  isLoading={fuelLoading}
                />
              </FilterSection>

              <FilterSection
                title="Transmission"
                selectedCount={selectedTransmissionTypes.length}
              >
                <ChipGroup
                  title=""
                  items={transmissionTypes}
                  selected={selectedTransmissionTypes}
                  onChange={handleTransmissionChange}
                  isLoading={transmissionLoading}
                />
              </FilterSection>

              <FilterSection
                title="Year"
                selectedCount={selectedYear.length}
                onClear={() => handleYearChange([])}
              >
                <ChipGroup
                  title=""
                  items={years}
                  selected={selectedYear}
                  onChange={handleYearChange}
                  allowMultiple={true}
                  isLoading={yearLoading}
                  customEmptyMessage={
                    selectedModels.length === 0
                      ? "Please first select a Model"
                      : undefined
                  }
                />
              </FilterSection>

              <FilterSection
                title="Variant"
                selectedCount={selectedVariants.length}
              >
                <ChipGroup
                  title=""
                  items={variants}
                  selected={selectedVariants}
                  onChange={handleVariantChange}
                  showMore={true}
                  searchable={true}
                  serverPagination={true}
                  hasMore={variantHasMore}
                  onLoadMore={handleLoadMoreVariants}
                  searchValue={variantSearch}
                  onSearchChange={setVariantSearch}
                  isLoading={variantLoading}
                  customEmptyMessage={
                    selectedModels.length === 0 || selectedFuelTypes.length === 0
                      ? "Please first select Model and Fuel Type"
                      : undefined
                  }
                />
              </FilterSection>

              <FilterSection title=" KM Driven" defaultOpen={true}>
                <div className="flex flex-col gap-2 mt-3">
                  <div className="relative h-6 flex items-center cursor-pointer" onPointerDown={handleKmTrackClick}>
                    <div
                      className="absolute w-full h-1.5 rounded-full transition-all duration-300 ease-out"
                      style={{ background: getKmTrackBackground() }}
                    />

                    <input
                      type="range"
                      min={0}
                      max={MAX_KM}
                      step={1}
                      value={kmDistance}
                      onChange={(e) => setKmDistance(Number(e.target.value))}
                      onMouseUp={handlePriceChangeRelease}
                      onTouchEnd={handlePriceChangeRelease}
                      className="dual-range z-30"
                    />
                  </div>

                  <div className="flex justify-between text-xs text-primary/70 mb-1">
                    <span>
                      <strong className="text-primary/60">
                        {kmDistance.toLocaleString()} km
                      </strong>
                    </span>
                  </div>
                </div>
              </FilterSection>

              <FilterSection
                title="Body Type"
                selectedCount={selectedBodyType.length}
              >
                <ChipGroup
                  title=""
                  items={vehicleTypes}
                  selected={selectedBodyType}
                  onChange={setSelectedBodyType}
                />
              </FilterSection>

              <FilterSection
                title="Inspection Rating"
                selectedCount={selectedRating.length}
              >
                <ChipGroup
                  title=""
                  items={ratings}
                  selected={selectedRating}
                  onChange={setSelectedRating}
                  allowMultiple={true}
                />
              </FilterSection>

              {!isAvxTier && (
                <FilterSection
                  title="Seller Type"
                  selectedCount={selectedSellerType.length}
                >
                  <ChipGroup
                    title=""
                    items={sellerType}
                    selected={selectedSellerType}
                    onChange={setSelectedSellerType}
                    allowMultiple={true}
                  />
                </FilterSection>
              )}

              {/* <div className="mt-4 flex items-center justify-between gap-3">
              <Button
                variant="outline"
                className="text-primary px-5 py-2"
                showIcon={false}
                onClick={handleApplyFilter}
              >
                Apply Filter
              </Button>
            </div> */}
            </div>
          </div>
        </aside>
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <main className={`flex-1 transition-colors duration-300 ${isAvxTier ? "rounded-2xl bg-gradient-to-b from-fourth/[0.06] via-transparent to-transparent p-2 sm:p-3" : ""}`}>
        <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-4 auto-rows-max py-4 sm:py-5 lg:py-0">
          <div className="col-span-full mb-4 sm:mb-6 lg:mb-10">
            {isAvxTier ? <OwnedPromoBanner /> : <PromoCardRow />}
          </div>

          {/* MOBILE FILTER BAR */}
          <div
            className="col-span-full lg:hidden sticky top-16 z-40 py-2"
            style={{
              background:
                "linear-gradient(90deg, #313131 0%, #1a1919 45%, #000000 100%)",
            }}
          >
            <div className="flex lg:hidden items-center gap-3 overflow-x-auto scrollbar-hide [&>*]:shrink-0">
              <div className="shrink-0 h-10">
                <Button
                  variant="ghost"
                  className="rounded-xl h-full py-0"
                  showIcon={false}
                  onClick={() => setMobileFilterOpen(true)}
                >
                  <FilterIcon className="h-4 w-4 mr-1" />
                  Filter{activeTagCount > 0 ? ` (${activeTagCount})` : ""}
                </Button>
              </div>

              <div className="flex items-center gap-2 px-3 h-10 rounded-xl border border-third/40 shrink-0">
                <span className="text-sm text-primary font-semibold">
                  Reecomm Inventory
                </span>
                <button
                  type="button"
                  onClick={handleToggleReecommInventory}
                  className={`relative w-9 h-5 rounded-full cursor-pointer ${isAvxTier ? "bg-fourth" : "bg-white/20"}`}
                >
                  <span
                    className={`absolute top-1 left-1 h-3 w-3 rounded-full bg-white transition-transform ${isAvxTier ? "translate-x-4" : ""}`}
                  />
                </button>
              </div>

              <div className="flex items-center gap-2 px-3 h-10 rounded-xl border border-third/40 shrink-0">
                <span className="text-sm text-primary font-semibold">
                  Reecomm Inspected
                </span>
                <button
                  type="button"
                  onClick={() => setAvxAssumed(!avxAssumed)}
                  className={`relative w-9 h-5 rounded-full cursor-pointer ${avxAssumed ? "bg-fourth" : "bg-white/20"}`}
                >
                  <span
                    className={`absolute top-1 left-1 h-3 w-3 rounded-full bg-white transition-transform ${avxAssumed ? "translate-x-4" : ""}`}
                  />
                </button>
              </div>

              <Chip
                className="h-10"
                label="Under ₹5L"
                selected={maxPrice <= 500000}
                variant="outline"
                onClick={() => {
                  isSelfTriggered.current = true;
                  userPriceInteractedRef.current = true;
                  const effectiveMax = serverMaxPrice || fallbackMax;
                  const nextMaxPrice = maxPrice <= 500000 ? effectiveMax : 500000;
                  setMinPrice(MIN);
                  setMaxPrice(nextMaxPrice);
                  setDebouncedMinPrice(MIN);
                  setDebouncedMaxPrice(nextMaxPrice);
                  setCurrentPage(1);
                  setDebouncedPayload((prev) => {
                    const next = { ...prev };
                    if (MIN > MIN) next.minPrice = MIN;
                    else delete next.minPrice;
                    if (nextMaxPrice < effectiveMax) next.maxPrice = nextMaxPrice;
                    else delete next.maxPrice;
                    return next;
                  });
                }}
              />
              {apiBodyType === "TWO_WHEELER" ? (
                <Chip
                  className="h-10"
                  label="Scooters"
                  selected={selectedBodyType.includes("scooters")}
                  variant="outline"
                  onClick={() => {
                    setSelectedBodyType((prev) =>
                      prev.includes("scooters")
                        ? prev.filter((b) => b !== "scooters")
                        : [...prev, "scooters"],
                    );
                  }}
                />
              ) : (
                <Chip
                  className="h-10"
                  label="SUV"
                  selected={selectedBodyType.includes("suv")}
                  variant="outline"
                  onClick={() => {
                    setSelectedBodyType((prev) =>
                      prev.includes("suv")
                        ? prev.filter((b) => b !== "suv")
                        : [...prev, "suv"],
                    );
                  }}
                />
              )}
              <Chip
                className="h-10"
                label="Diesel"
                selected={selectedFuelTypes.includes("Diesel")}
                variant="outline"
                onClick={() => {
                  setSelectedFuelTypes((prev) =>
                    prev.includes("Diesel")
                      ? prev.filter((f) => f !== "Diesel")
                      : [...prev, "Diesel"],
                  );
                }}
              />
              <Chip
                className="h-10"
                label="⭐ 4+"
                selected={selectedRating.includes("4.0")}
                variant="outline"
                onClick={() => {
                  setSelectedRating((prev) =>
                    prev.includes("4.0")
                      ? prev.filter((r) => r !== "4.0")
                      : [...prev, "4.0"],
                  );
                }}
              />
            </div>
          </div>

          {!isAvxTier && (Array.isArray(recommendedVehicles) ? recommendedVehicles.length > 0 : recommendedVehicles?.content?.length > 0) && (
            <div className="col-span-full mb-10">
              <SponsoredCars loading={isAdsLoading} data={recommendedVehicles} />
            </div>
          )}

          {/* PriceBased top swiper section disabled as requested
          <div className="col-span-full mb-10 ">
            {(() => {
              // --- Price range label ---
              const userSetPrice = minPrice > MIN || maxPrice < MAX;
              let priceMin = minPrice;
              let priceMax = maxPrice;

              if (!userSetPrice && priceBasedVehicles.length > 0) {
                const prices = priceBasedVehicles
                  .map((v) => v.price)
                  .filter(Boolean);
                priceMin = Math.min(...prices);
                priceMax = Math.max(...prices);
              }

              const formatPriceLabel = (v) => {
                if (!v || isNaN(v)) return "₹0";
                if (v < 100000) {
                  return `₹${Math.round(v / 1000)}k`;
                }
                const inLakhs = v / 100000;
                return Number.isInteger(inLakhs) ? `₹${inLakhs}L` : `₹${inLakhs.toFixed(1)}L`;
              };

              // --- Subject label ---
              const safeStr = (v) => (v != null ? String(v) : "");
              const brandLabel =
                selectedBrands.length > 0
                  ? brands.find(
                    (b) => safeStr(b.value) === safeStr(selectedBrands[0]),
                  )?.label || ""
                  : "";

              // Resolve model label from selected model id
              const modelLabel =
                selectedModels.length > 0
                  ? models.find(
                    (m) => safeStr(m.value) === safeStr(selectedModels[0]),
                  )?.label || ""
                  : "";

              // Resolve body type label (capitalise first letter)
              const bodyTypeLabel =
                selectedBodyType.length > 0
                  ? selectedBodyType[0].charAt(0).toUpperCase() +
                  selectedBodyType[0].slice(1).toLowerCase()
                  : "";

              const isTwoWheeler =
                vehicleType &&
                (vehicleType.toLowerCase().includes("2") ||
                  vehicleType.toLowerCase().includes("two"));

              let subject = isTwoWheeler ? "Bikes" : "Cars";
              if (bodyTypeLabel) {
                subject = bodyTypeLabel;
              } else if (brandLabel && modelLabel) {
                subject = `${brandLabel} ${modelLabel}`;
              } else if (brandLabel) {
                subject = `${brandLabel} ${isTwoWheeler ? "Bikes" : "Cars"}`;
              }

              const dynamicTitle =
                priceMin === 0 || priceMin <= 1000 ? (
                  <>
                    {subject} Under{" "}
                    <span className="text-fourth font-semibold">
                      {formatPriceLabel(priceMax)}
                    </span>
                  </>
                ) : (
                  <>
                    {subject} Between{" "}
                    <span className="text-fourth font-semibold">
                      {formatPriceLabel(priceMin)} – {formatPriceLabel(priceMax)}
                    </span>
                  </>
                );
              return (
                <PriceBased
                  data={priceBasedVehicles}
                  title={dynamicTitle}
                  loading={vehiclesLoading}
                />
              );
            })()}
          </div>
          */}

          {vehiclesLoading && currentPage === 1 ? (
            <>
              <div className="col-span-full">
                <div className="flex flex-col items-start gap-2">
                  <div className="skeleton-shimmer h-4 w-28 rounded-md mb-2" />
                  <div className="skeleton-shimmer h-8 w-64 rounded-md" />
                  <div className="skeleton-shimmer h-4 w-80 rounded-md" />
                </div>
              </div>
              {[...Array(6)].map((_, i) => (
                <VehicleCardSkeleton key={`skel-${i}`} />
              ))}
            </>
          ) : vehicles?.length > 0 ? (
            <>
              <div className="col-span-full">
                <div className="flex flex-col items-start gap-2">
                  <p className="mb-2 inline-block text-sm tracking-[0.4em] uppercase text-third font-semibold relative">
                    {isAvxTier ? "Reecomm Owned" : "Top Vehicle"}
                    <span className={`absolute left-0 -bottom-2 h-0.5 w-16 ${isAvxTier ? "bg-gradient-to-r from-fourth to-transparent" : "bg-linear-to-r from-neutral-100 to-transparent"}`} />
                  </p>

                  <h2 className="text-2xl md:text-3xl font-bold font-primary tracking-tight text-primary">
                    <span className={isAvxTier ? "text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-fourth to-blue-600" : "text-fourth"}>
                      {" "}{isAvxTier ? "Reecomm Owned" : "Top Vehicle"}
                    </span>{" "}
                    For You
                  </h2>

                  <p className="text-third">
                    {isAvxTier
                      ? "Certified pre-owned vehicles directly inspected and verified by Reecomm."
                      : "Handpicked based on your search — verified listings that match your budget and preferences."}
                  </p>
                </div>
              </div>

              {vehicles.map((vehicle, index) => {
                const isReecomm = isAvxTier || isReecommInventoryVehicle(vehicle);
                const cardKey = vehicle?.id ? `${vehicle.id}-${index}` : index;
                return isReecomm ? (
                  <ReecommInventoryCard
                    key={cardKey}
                    data={vehicle}
                    source="search"
                    isTierActive={true}
                  />
                ) : (
                  <VehicleCard key={cardKey} data={vehicle} />
                );
              })}

              {totalElements > 0 && (() => {
                const displayTotalElements = Math.max(totalElements || 0, vehicles.length);
                const displayedCount = Math.min(vehicles.length, displayTotalElements);
                return (
                  <div className="col-span-full flex flex-col sm:flex-row items-center justify-between gap-4 mt-2 mb-4 pt-4 border-t border-third/20">
                    <div className="text-sm text-third">
                      Showing <span className="font-semibold text-primary">{displayedCount}</span> of <span className="font-semibold text-primary">{displayTotalElements}</span> vehicles
                    </div>
                    {displayedCount < displayTotalElements && currentPage <= totalPages && (() => {
                      const isButtonLoading = isLoadingMore || (vehiclesLoading && (isPlaceholderData || currentPage > 1));
                      return (
                        <Button
                          variant="ghost"
                          className="flex items-center gap-2 px-6 rounded-full transition-all duration-200"
                          size="sm"
                          showIcon={false}
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={isButtonLoading}
                        >
                          <RefreshCw className={`w-4 h-4 ${isButtonLoading ? 'animate-spin' : ''}`} />
                          {isButtonLoading ? "Loading..." : "Load More"}
                        </Button>
                      );
                    })()}
                  </div>
                );
              })()}
            </>
          ) : (
            <>
              <div className="col-span-full py-8 px-4 text-center bg-white/5 border border-third/30 rounded-xl my-2">
                <h3 className="text-base font-semibold text-primary mb-1">
                  No Vehicles Found
                </h3>
                <p className="text-xs text-third max-w-sm mx-auto mb-3">
                  We couldn&apos;t find any vehicles matching your search criteria. Try adjusting your filters.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearFilters}
                  className="text-xs py-1 px-3 h-8"
                  showIcon={false}
                >
                  Clear All Filters
                </Button>
              </div>

              {relatedVehicles && relatedVehicles.length > 0 && (
                <div className="col-span-full mt-6">
                  <ReletedToSearch
                    data={relatedVehicles}
                    loading={vehiclesLoading}
                    gridCols="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                  />
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* MOBILE FILTER DRAWER */}
      <div
        className={`fixed top-16 inset-x-0 bottom-0 z-100 bg-primary text-secondary flex flex-col lg:hidden transition-transform duration-300 ease-in-out ${mobileFilterOpen ? "translate-y-0" : "translate-y-full"
          }`}
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-third/40 shrink-0">
          <h2 className="text-lg font-semibold">
            Filters{activeTagCount > 0 ? ` (${activeTagCount})` : ""}
          </h2>
          <Button
            variant="ghost"
            showIcon={false}
            onClick={() => setMobileFilterOpen(false)}
            className="text-primary bg-secondary hover:bg-secondary/50 hover:text-primary/80 text-xl font-bold p-1"
          >
            <X size={20} />
          </Button>
        </div>

        {/* ── Two-column layout: tabs + content ── */}
        <div className="flex flex-1 overflow-hidden">
          {/* ── Left Tabs ── */}
          <div className="w-[40%] border-r border-third/40 overflow-y-auto">
            {[
              {
                name: "Location",
                count: selectedStateId
                  ? selectedCityId
                    ? selectedTownId
                      ? 3
                      : 2
                    : 1
                  : 0,
              },
              { name: "Budget", count: 0 },
              { name: "Brand & Model", count: brandModelSelectedCount },
              { name: "Category", count: selectedCategories.length },
              { name: "Fuel Type", count: selectedFuelTypes.length },
              { name: "Transmission", count: selectedTransmissionTypes.length },
              { name: "Year", count: selectedYear.length },
              { name: "Variant", count: selectedVariants.length },
              { name: "KM Driven", count: 0 },
              { name: "Body Type", count: selectedBodyType.length },
              { name: "Rating", count: selectedRating.length },
              { name: "Seller Type", count: selectedSellerType.length },
            ].map((tab) => (
              <div
                key={tab.name}
                onClick={() => setActiveFilterTab(tab.name)}
                className={`px-4 py-3 cursor-pointer text-sm flex items-center justify-between ${activeFilterTab === tab.name
                  ? "bg-secondary/10 font-semibold"
                  : "hover:bg-secondary/5"
                  }`}
              >
                <span>{tab.name}</span>
                {tab.count > 0 && (
                  <span className="flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-primary text-secondary text-[10px] font-bold leading-none">
                    {tab.count}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* ── Right Content ── */}
          <div className="flex-1 p-4 overflow-y-auto">
            <h3 className="text-sm font-semibold mb-3">{activeFilterTab}</h3>

            {/* ── LOCATION ── */}
            {activeFilterTab === "Location" && (
              <div className="space-y-4">
                {/* State */}
                <div className="relative">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs text-secondary/60">State</label>
                    <button
                      type="button"
                      onClick={handleDetectLocation}
                      className="flex items-center gap-1 text-xs text-secondary/70 hover:text-secondary cursor-pointer transition-colors"
                    >
                      <MapPin size={14} />
                      <span>Detect</span>
                    </button>
                  </div>
                  <CustomSelect
                    value={selectedStateId}
                    options={states}
                    placeholder="Select State"
                    variant="default"
                    onChange={(val) => {
                      if (!val) {
                        if (initialFilters) {
                          initialFilters.stateId = null;
                          initialFilters.stateName = "";
                          initialFilters.cityId = null;
                          initialFilters.cityName = "";
                          initialFilters.location = "";
                        }
                        setSelectedStateId(null);
                        setSelectedStateName("");
                        setSelectedCityId(null);
                        setSelectedCityName("");
                        setSelectedTownId(null);
                        setSelectedTownName("");
                        setCities([]);
                        setTowns([]);
                        return;
                      }
                      const s = states.find(
                        (st) => String(st.value) === String(val),
                      );
                      setSelectedStateId(Number(val));
                      setSelectedStateName(s ? s.label : "");
                      setSelectedCityId(null);
                      setSelectedCityName("");
                      setSelectedTownId(null);
                      setSelectedTownName("");
                    }}
                  />
                </div>

                {/* City */}
                <div className="relative">
                  <label className="text-xs text-secondary/60 block mb-1">
                    City
                  </label>
                  <CustomSelect
                    value={selectedCityId}
                    options={cities}
                    placeholder={
                      selectedStateId ? "Select City" : "Select state first"
                    }
                    variant="default"
                    disabled={!selectedStateId}
                    onChange={(val) => {
                      if (!val) {
                        if (initialFilters) {
                          initialFilters.cityId = null;
                          initialFilters.cityName = "";
                          initialFilters.location = "";
                        }
                        setSelectedCityId(null);
                        setSelectedCityName("");
                        setSelectedTownId(null);
                        setSelectedTownName("");
                        setTowns([]);
                        return;
                      }
                      const c = cities.find(
                        (ct) => String(ct.value) === String(val),
                      );
                      setSelectedCityId(Number(val));
                      setSelectedCityName(c ? c.label : "");
                      setSelectedTownId(null);
                      setSelectedTownName("");
                    }}
                  />
                </div>

                {/* Town */}
                <div className="relative">
                  <label className="text-xs text-secondary/60 block mb-1">
                    Town
                  </label>
                  <CustomSelect
                    value={selectedTownId}
                    options={towns}
                    placeholder={
                      selectedCityId ? "Select Town" : "Select city first"
                    }
                    variant="default"
                    disabled={!selectedCityId}
                    onChange={(val) => {
                      if (!val) {
                        setSelectedTownId(null);
                        setSelectedTownName("");
                        return;
                      }
                      const t = towns.find(
                        (tn) => String(tn.value) === String(val),
                      );
                      setSelectedTownId(Number(val));
                      setSelectedTownName(t ? t.label : "");
                    }}
                  />
                </div>
              </div>
            )}

            {/* ── BUDGET ── */}
            {activeFilterTab === "Budget" && (
              <div className="flex flex-col gap-2 mt-3">
                <div className="flex justify-between text-xs text-secondary/70 mb-1">
                  <span>Min Price</span>
                  <span>Max Price</span>
                </div>
                <div className="relative h-6 flex items-center cursor-pointer" onPointerDown={handleTrackClick}>
                  <div
                    className="absolute w-full h-1.5 rounded-full transition-all duration-300 ease-out"
                    style={{ background: getTrackBackground() }}
                  />
                  <input
                    type="range"
                    min={MIN}
                    max={MAX}
                    step={PRICE_STEP}
                    value={minPrice}
                    onChange={(e) => {
                      userPriceInteractedRef.current = true;
                      setMinPrice(Math.min(+e.target.value, maxPrice - PRICE_STEP));
                    }}
                    onTouchEnd={handlePriceChangeRelease}
                    className="dual-range z-30"
                  />
                  <input
                    type="range"
                    min={MIN}
                    max={MAX}
                    step={PRICE_STEP}
                    value={maxPrice}
                    onChange={(e) => {
                      userPriceInteractedRef.current = true;
                      setMaxPrice(Math.max(+e.target.value, minPrice + PRICE_STEP));
                    }}
                    onTouchEnd={handlePriceChangeRelease}
                    className="dual-range z-40"
                  />
                </div>
                <div className="flex justify-between text-xs text-secondary/70 mb-1">
                  <span>₹{minPrice.toLocaleString("en-IN")}</span>
                  <span>₹{(isNaN(maxPrice) ? MAX : Math.min(maxPrice, MAX)).toLocaleString("en-IN")}</span>
                </div>
              </div>
            )}

            {/* ── BRAND & MODEL ── */}
            {(activeFilterTab === "Brand & Model" || activeFilterTab === "Brand" || activeFilterTab === "Model") && (
              <BrandModelFilter
                selectedBrands={selectedBrands}
                onBrandChange={handleBrandChange}
                selectedModels={selectedModels}
                onModelChange={handleModelChange}
                apiBodyType={apiBodyType}
                isMobile={true}
                onBrandsLoaded={handleBrandsLoaded}
                onModelsLoaded={handleModelsLoaded}
                onModelsByBrandLoaded={handleModelsByBrandLoaded}
                allLoadedModels={models}
              />
            )}

            {/* ── CATEGORY ── */}
            {activeFilterTab === "Category" && (
              <ChipGroup
                title=""
                items={categoryItems}
                selected={selectedCategories}
                onChange={setSelectedCategories}
                allowMultiple={true}
                variant="outlineDark"
              />
            )}

            {/* ── FUEL TYPE ── */}
            {activeFilterTab === "Fuel Type" && (
              <ChipGroup
                title=""
                selected={selectedFuelTypes}
                items={fuelTypes}
                onChange={handleFuelChange}
                isLoading={fuelLoading}
                variant="outlineDark"
              />
            )}

            {/* ── TRANSMISSION ── */}
            {activeFilterTab === "Transmission" && (
              <ChipGroup
                title=""
                items={transmissionTypes}
                selected={selectedTransmissionTypes}
                onChange={handleTransmissionChange}
                isLoading={transmissionLoading}
                variant="outlineDark"
              />
            )}

            {/* ── YEAR ── */}
            {activeFilterTab === "Year" && (
              <ChipGroup
                title=""
                items={years}
                selected={selectedYear}
                onChange={handleYearChange}
                allowMultiple={true}
                isLoading={yearLoading}
                variant="outlineDark"
                customEmptyMessage={
                  selectedModels.length === 0
                    ? "Please first select a Model"
                    : undefined
                }
              />
            )}

            {/* ── VARIANT ── */}
            {activeFilterTab === "Variant" && (
              <ChipGroup
                title=""
                items={variants}
                selected={selectedVariants}
                onChange={handleVariantChange}
                showMore={true}
                searchable={true}
                serverPagination={true}
                hasMore={variantHasMore}
                onLoadMore={handleLoadMoreVariants}
                searchValue={variantSearch}
                onSearchChange={setVariantSearch}
                isLoading={variantLoading}
                variant="outlineDark"
                customEmptyMessage={
                  selectedModels.length === 0 || selectedFuelTypes.length === 0
                    ? "Please first select Model and Fuel Type"
                    : undefined
                }
              />
            )}

            {/* ── KM DRIVEN ── */}
            {activeFilterTab === "KM Driven" && (
              <div className="flex flex-col gap-2 mt-3">
                <div className="relative h-6 flex items-center cursor-pointer" onPointerDown={handleKmTrackClick}>
                  <div
                    className="absolute w-full h-1.5 rounded-full transition-all duration-300 ease-out"
                    style={{ background: getKmTrackBackground() }}
                  />
                  <input
                    type="range"
                    min={0}
                    max={MAX_KM}
                    step={1}
                    value={kmDistance}
                    onChange={(e) => setKmDistance(Number(e.target.value))}
                    onTouchEnd={handlePriceChangeRelease}
                    className="dual-range z-30"
                  />
                </div>
                <div className="flex justify-between text-xs text-secondary/70 mb-1">
                  <span>
                    <strong>{kmDistance.toLocaleString()} km</strong>
                  </span>
                </div>
              </div>
            )}

            {/* ── BODY TYPE ── */}
            {activeFilterTab === "Body Type" && (
              <ChipGroup
                title=""
                items={vehicleTypes}
                selected={selectedBodyType}
                onChange={setSelectedBodyType}
                variant="outlineDark"
              />
            )}

            {/* ── RATING ── */}
            {activeFilterTab === "Rating" && (
              <ChipGroup
                title=""
                items={ratings}
                selected={selectedRating}
                onChange={setSelectedRating}
                allowMultiple={true}
                variant="outlineDark"
              />
            )}

            {/* ── SELLER TYPE ── */}
            {activeFilterTab === "Seller Type" && (
              <ChipGroup
                title=""
                items={sellerType}
                selected={selectedSellerType}
                onChange={setSelectedSellerType}
                allowMultiple={true}
                variant="outlineDark"
              />
            )}
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="w-full p-4 border-t border-third/40 bg-primary shrink-0 flex gap-3">
          <Button
            variant="outline"
            showIcon={false}
            className="flex-1 text-secondary border-secondary/40 hover:bg-secondary/10"
            onClick={() => {
              handleClearFilters();
              setMobileFilterOpen(false);
            }}
          >
            Clear All
          </Button>
          <Button
            variant="default"
            showIcon={false}
            className="flex-1"
            onClick={() => setMobileFilterOpen(false)}
          >
            Show Results
          </Button>
        </div>
      </div>
    </div>
  );
}
