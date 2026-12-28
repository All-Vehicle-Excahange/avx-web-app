"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  Search,
  X,
  Loader2,
  Car,
  CarFront,
  User,
  Bike,
  Fuel,
  Zap,
  Flame,
  Sparkles,
  MapPin,
  Tag,
  Clock,
  ChevronRight,
  ChevronDown,
  LayoutGrid,
  Layers,
  FileText,
  CreditCard,
  Landmark,
  ShieldCheck,
  Leaf,
  TrendingUp,
  Shield,
  Users,
  CheckCircle2,
} from "lucide-react";
import { useRouter } from "next/router";
import {
  getMakersByFuelOrBodyType,
  getAndSearchMakers,
  getPopularMakers,
  SearchCityAndState,
  getPopularCityAndState,
} from "@/services/filter";
import { getAllConsultService } from "@/services/consult.filter.service";
import { useUIStore } from "@/stores/useUIStore";
import CustomSelect from "@/components/ui/custom-select";
import Button from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  saveRecentSearch,
  getRecentSearches,
  deleteAllRecentSearches,
  getHomeFeedConsult,
} from "@/services/user.service";
import { GlobalSearchService } from "@/services/globalSearch.service";
import { event as metaEvent } from "@/lib/fpixel";
import { trackSearchResults } from "@/lib/gtag";
import { setPreferredLocation, trackSearchSubmitted } from "@/lib/amplitude";
import { generateSeoSlug } from "@/lib/seo";
import { getCdnImageUrl, IMAGE_PRESETS } from "@/lib/cdnImage";
import { formatSearchBadge, formatSearchSubtitle } from "@/components/layout/NavbarSearch";

const trackProductSearch = (searchString, searchType = "filter_bar", locationProps = {}) => {
  const query = String(searchString || "").trim() || "vehicle_search";
  metaEvent("Search", { search_string: query });
  trackSearchResults({
    search_string: query,
    search_type: searchType,
  });
  trackSearchSubmitted({
    search_string: query,
    source: searchType,
    city: locationProps.city || undefined,
    state: locationProps.state || undefined,
    location: locationProps.location || undefined,
  });
};

/* ================= CONSTANTS ================= */

const VEHICLE_TYPES = [
  { id: "two-wheeler", label: "2 Wheeler" },
  { id: "four-wheeler", label: "4 Wheeler" },
];

export const FOUR_WHEELER_TYPES = [
  { key: "Sedan", label: "Sedan" },
  { key: "Hatchback", label: "Hatchback" },
  { key: "suv", label: "SUV" },
  { key: "muv", label: "MUV" },
  { key: "Luxury SUV", label: "Luxury SUV" },
  { key: "Luxury Sedan", label: "Luxury Sedan" },
];
export const TWO_WHEELER_TYPES = [
  { key: "scooter", label: "Scooters" },
  { key: "commuter_bikes", label: "Commuter Bikes" },
  { key: "sports_bikes", label: "Sports Bikes" },
  { key: "cruiser_retro", label: "Cruiser & Retro" },
  { key: "adventure_touring", label: "Adventure & Touring" },
  { key: "electric_2w", label: "Electric 2W" },
];

const FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid", "LPG"];

const MIN = 50000;
const MAX = 2000000;

const BUDGET_RANGE = [
  "0 - 1 L",
  "1 L - 2 L",
  "2 L - 3 L",
  "4 L - 5 L",
  "5 L - Above",
];

const CONSULT_PRICE_RANGE = [
  "0 - 1 L",
  "1 L - 2 L",
  "2 L - 3 L",
  "4 L - 5 L",
  "5 L - Above",
];

const AVAILABILITY_OPTIONS = [
  { label: "1 - 10", value: "1-10" },
  { label: "10 - 25", value: "10-25" },
  { label: "25 - 50", value: "25-50" },
  { label: "50+", value: "50+" },
];

export default function VehicleFilterBar({ activeType = "vehicle", isDarkBanner = false }) {
  const { push } = useRouter();

  /* ================= SHARED STATE ================= */
  const [activeTab, setActiveTab] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchingCities, setIsSearchingCities] = useState(false);
  const [location, setLocation] = useState("");
  const [cityId, setCityId] = useState(null);
  const [stateId, setStateId] = useState(null);
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [vehicleType, setVehicleType] = useState("");
  const [vehicleTypeError, setVehicleTypeError] = useState(false);
  const [bodyType, setBodyType] = useState("");
  const [fuelType, setFuelType] = useState("");
  const [brand, setBrand] = useState("");
  const [makerId, setMakerId] = useState(null);
  const [budget, setBudget] = useState("");
  const [brandOptions, setBrandOptions] = useState([]);
  const [brandSearch, setBrandSearch] = useState("");
  const [isBrandsLoading, setIsBrandsLoading] = useState(true);

  /* ================= RECENT SEARCHES API (NAVBAR EQUIVALENT) ================= */
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toolsSheetOpen, setToolsSheetOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    if (!toolsSheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [toolsSheetOpen]);

  useEffect(() => {
    queueMicrotask(() => setIsClient(true));
  }, []);

  const { data: recentSearchesData } = useQuery({
    queryKey: ["recentSearches"],
    queryFn: getRecentSearches,
    enabled: mobileOpen || activeTab !== null,
    retry: false,
  });

  const apiRecentSearches = useMemo(() => {
    const rawData = Array.isArray(recentSearchesData?.data)
      ? recentSearchesData.data
      : Array.isArray(recentSearchesData)
        ? recentSearchesData
        : [];

    return rawData
      .map((item) => {
        if (!item) return "";
        if (typeof item === "string") return item;
        if (typeof item === "object") {
          return (
            item.search ||
            item.searchTerm ||
            item.searchQuery ||
            item.label ||
            ""
          );
        }
        return String(item);
      })
      .filter((term) => Boolean(term) && term !== "[object Object]");
  }, [recentSearchesData]);

  const [localRecentSearches, setLocalRecentSearches] = useState([]);

  const displayRecentSearches = useMemo(() => {
    const combined = [...localRecentSearches, ...apiRecentSearches];
    const unique = [];
    const seen = new Set();
    for (const term of combined) {
      if (term && typeof term === "string") {
        const lower = term.trim().toLowerCase();
        if (lower && !seen.has(lower)) {
          seen.add(lower);
          unique.push(term.trim());
        }
      }
    }
    return unique.slice(0, 5);
  }, [apiRecentSearches, localRecentSearches]);

  const { data: popularMakersData } = useQuery({
    queryKey: ["popularBrandsList"],
    queryFn: () => getAndSearchMakers({ page: 1, limit: 100 }),
    staleTime: 5 * 60 * 1000,
  });

  const { data: popularMakersApiData } = useQuery({
    queryKey: ["popularMakersLookup"],
    queryFn: getPopularMakers,
    staleTime: 5 * 60 * 1000,
  });

  const popularMakersList = useMemo(() => {
    if (
      popularMakersApiData?.data &&
      Array.isArray(popularMakersApiData.data) &&
      popularMakersApiData.data.length > 0
    ) {
      return popularMakersApiData.data.map((m) => {
        const rawName = String(m.makerName || m.makeName || "").trim();
        const formattedName = rawName
          ? rawName.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
          : "";
        return {
          makeId: m.makerId ?? m.makeId,
          makeName: rawName,
          makeDisplay: m.makeDisplay || formattedName,
          logo: m.url || m.logo || "",
        };
      });
    }
    return [];
  }, [popularMakersApiData]);

  const apiBrandsList = useMemo(() => {
    const list =
      popularMakersData?.data && Array.isArray(popularMakersData.data)
        ? popularMakersData.data
        : brandOptions.length > 0
          ? brandOptions
          : [];

    const sorted = [...list].sort((a, b) =>
      (a.makeDisplay || a.makeName || "").localeCompare(
        b.makeDisplay || b.makeName || "",
      ),
    );

    if (sorted.length > 0) return sorted;

    return [
      { makeName: "Maruti Suzuki", makeDisplay: "Maruti Suzuki", logo: "" },
      { makeName: "Hyundai", makeDisplay: "Hyundai", logo: "" },
      { makeName: "Tata", makeDisplay: "Tata", logo: "" },
      { makeName: "Mahindra", makeDisplay: "Mahindra", logo: "" },
      { makeName: "Toyota", makeDisplay: "Toyota", logo: "" },
      { makeName: "Honda", makeDisplay: "Honda", logo: "" },
    ];
  }, [popularMakersData, brandOptions]);

  const saveSearchMutation = useMutation({
    mutationFn: saveRecentSearch,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recentSearches"] });
    },
  });

  const clearSearchesMutation = useMutation({
    mutationFn: deleteAllRecentSearches,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recentSearches"] });
    },
  });

  /* ================= VEHICLE & BRAND SEARCH SUGGESTIONS (NAVBAR EQUIVALENT) ================= */
  // Animated Placeholder State (Desktop Equivalent)
  const originalPlaceholderTexts = [
    "Search for brands...",
    "Search for consultants...",
    "Search for vehicles...",
    "Search by budget...",
  ];
  const placeholderTexts = [
    ...originalPlaceholderTexts,
    originalPlaceholderTexts[0],
  ];
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIdx((prev) => {
        const next = prev + 1;
        setIsTransitioning(true);
        if (next === originalPlaceholderTexts.length) {
          setTimeout(() => {
            setIsTransitioning(false);
            setPlaceholderIdx(0);
          }, 500);
        }
        return next;
      });
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const [vehicleSearchQuery, setVehicleSearchQuery] = useState("");
  const [debouncedVehicleQuery, setDebouncedVehicleQuery] = useState("");
  const [suggestionsData, setSuggestionsData] = useState([]);
  const [isSuggestionsLoaded, setIsSuggestionsLoaded] = useState(false);

  // Debounce search query by 300ms
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedVehicleQuery(vehicleSearchQuery.trim());
    }, 300);
    return () => clearTimeout(handler);
  }, [vehicleSearchQuery]);

  // Real-time backend suggest API query (identical to NavbarSearch)
  const {
    data: apiSuggestResponse,
    isLoading: isSuggestLoading,
    isFetching: isSuggestFetching,
  } = useQuery({
    queryKey: ["global-search-suggest-mobile", debouncedVehicleQuery],
    queryFn: () => GlobalSearchService.suggest(debouncedVehicleQuery),
    enabled: Boolean(debouncedVehicleQuery && debouncedVehicleQuery.length >= 2),
    staleTime: 1000 * 60 * 2,
  });

  const isSearchingSuggestions =
    isSuggestLoading ||
    isSuggestFetching ||
    (vehicleSearchQuery.trim().length >= 2 && debouncedVehicleQuery !== vehicleSearchQuery.trim());

  // Real-time homefeed consultants for reliable badge & username detection
  const { data: homeConsultantsData } = useQuery({
    queryKey: ["homeFeedConsultantsFilterBar"],
    queryFn: () => getHomeFeedConsult({ pageNo: 1, size: 100 }),
    staleTime: 1000 * 60 * 10,
    retry: false,
  });

  const [knownConsultants, setKnownConsultants] = useState(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem("avx_known_consultants");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const saveKnownConsultant = (consultant) => {
    if (!consultant || (!consultant.title && !consultant.name)) return;
    const title = consultant.title || consultant.name;
    setKnownConsultants((prev) => {
      const exists = prev.some(
        (c) =>
          (c.title || "").toLowerCase().trim() === title.toLowerCase().trim() ||
          (c.username && consultant.username && c.username.toLowerCase() === consultant.username.toLowerCase())
      );
      if (exists) return prev;
      const updated = [{ ...consultant, title }, ...prev].slice(0, 100);
      try {
        localStorage.setItem("avx_known_consultants", JSON.stringify(updated));
      } catch { }
      return updated;
    });
  };

  useEffect(() => {
    const apiSections =
      apiSuggestResponse?.sections || apiSuggestResponse?.data?.sections;
    if (Array.isArray(apiSections)) {
      apiSections.forEach((sec) => {
        const isConsultSec =
          sec.icon === "CONSULTATION" ||
          sec.sectionTitle?.toLowerCase().includes("consult");
        (sec.items || []).forEach((item) => {
          if (item.type === "CONSULTATION" || isConsultSec) {
            saveKnownConsultant({
              id: item.id,
              title: item.title,
              username:
                item.username ||
                item.consultantUsername ||
                (item.title ? item.title.toLowerCase().replace(/[^a-z0-9]/g, "") : ""),
              badge: item.badge || "CONSULTANT",
              type: "CONSULTATION",
            });
          }
        });
      });
    }
  }, [apiSuggestResponse]);

  const findConsultant = (searchTerm) => {
    if (!searchTerm) return null;
    const clean = searchTerm.toLowerCase().trim();
    const cleanNoSpaces = clean.replace(/[^a-z0-9]/g, "");

    const fromKnown = knownConsultants.find((c) => {
      const cTitle = (c.title || c.label || "").toLowerCase().trim();
      const cUser = (c.username || "").toLowerCase().trim();
      const cUserClean = cUser.replace(/\d+$/, "");
      return (
        cTitle === clean ||
        cUser === clean ||
        cUserClean === clean ||
        cTitle.replace(/[^a-z0-9]/g, "") === cleanNoSpaces
      );
    });
    if (fromKnown) return fromKnown;

    const homeList = Array.isArray(homeConsultantsData?.data)
      ? homeConsultantsData.data
      : [];
    const fromHome = homeList.find((c) => {
      const cName = (c.consultationName || "").toLowerCase().trim();
      const cUser = (c.username || "").toLowerCase().trim();
      const cUserClean = cUser.replace(/\d+$/, "");
      return (
        cName === clean ||
        cUser === clean ||
        cUserClean === clean ||
        cName.replace(/[^a-z0-9]/g, "") === cleanNoSpaces
      );
    });
    if (fromHome) {
      return {
        id: fromHome.id,
        title: fromHome.consultationName?.trim(),
        username: fromHome.username,
        badge: fromHome.badge || fromHome.tierTitle || "CONSULTANT",
        tierTitle: fromHome.tierTitle,
        type: "CONSULTATION",
      };
    }

    return null;
  };

  const loadSearchSuggestions = async () => {
    if (isSuggestionsLoaded) return;
    try {
      const data = await import("@/data/searchSuggestions.json");
      const rawSuggestions = data.default || data;
      const loadedSuggestions = (Array.isArray(rawSuggestions) ? rawSuggestions : [])
        .filter((s) => s.type === "brand" || s.type === "model")
        .map((s) => {
          const prefix = s.label.toLowerCase().startsWith("used") ? "" : "Used ";
          return { ...s, rawLabel: s.label, label: `${prefix}${s.label}` };
        });

      setSuggestionsData(loadedSuggestions);
      setIsSuggestionsLoaded(true);
    } catch (err) {
      console.error("Failed to load search suggestions in filter bar", err);
    }
  };

  useEffect(() => {
    loadSearchSuggestions();
  }, []);

  const displaySections = useMemo(() => {
    if (!vehicleSearchQuery.trim()) return [];

    const apiSections =
      apiSuggestResponse?.sections || apiSuggestResponse?.data?.sections;
    if (Array.isArray(apiSections) && apiSections.length > 0) {
      const validSections = apiSections.filter(
        (sec) => Array.isArray(sec.items) && sec.items.length > 0
      );
      if (validSections.length > 0) {
        return validSections;
      }
    }

    const query = vehicleSearchQuery.toLowerCase().trim();
    if (!query) return [];

    const directMatches = suggestionsData
      .filter((s) => {
        if (s.type !== "brand" && s.type !== "model") return false;
        const labelMatch = (s.label || "").toLowerCase().includes(query);
        const tokenMatch = Array.isArray(s.searchTokens)
          ? s.searchTokens.some((t) => t.includes(query))
          : false;
        return labelMatch || tokenMatch;
      })
      .slice(0, 8);

    if (directMatches.length > 0) {
      return [
        {
          sectionTitle: "Suggestions",
          icon: "search",
          items: directMatches.map((s) => ({
            id: s.id || s.slug || s.label,
            title: s.label,
            subtitle: null,
            type: "VEHICLE",
            link: s.link,
          })),
        },
      ];
    }

    return [];
  }, [vehicleSearchQuery, apiSuggestResponse, suggestionsData]);

  const handleSelectVehicleSuggestion = (item) => {
    const searchLabel = item.title || item.label || item.rawLabel || vehicleSearchQuery;

    if (searchLabel) {
      saveSearchMutation.mutate(searchLabel);
      setLocalRecentSearches((prev) => {
        const filtered = prev.filter(
          (term) => term.toLowerCase() !== searchLabel.toLowerCase(),
        );
        return [searchLabel, ...filtered].slice(0, 5);
      });
    }

    setMobileOpen(false);
    setActiveTab(null);
    setVehicleSearchQuery("");

    const isConsultant =
      item.type === "CONSULTATION" || item.type === "consultant";

    if (isConsultant) {
      const targetUsername =
        item.username ||
        item.consultantUsername ||
        (item.title ? item.title.toLowerCase().replace(/[^a-z0-9]/g, "") : "");

      saveKnownConsultant({
        id: item.id,
        title: item.title || searchLabel,
        username: targetUsername,
        badge: item.badge || "CONSULTANT",
        type: "CONSULTATION",
      });

      if (targetUsername) {
        push(`/auto-consultant/${targetUsername}`);
        return;
      }
    }

    if (item.link) {
      if (typeof item.link === "string" && item.link.startsWith("/search")) {
        trackProductSearch(searchLabel || "vehicle_search", "filter_bar_suggestion");
      }
      push(item.link);
      return;
    }

    if (item.type === "VEHICLE" && item.id) {
      push(`/vehicle/details/${item.id}`);
      return;
    }

    handleVehicleSearchSubmit(searchLabel);
  };

  const handleVehicleSearchSubmit = (queryStr = vehicleSearchQuery) => {
    if (!queryStr || !queryStr.trim()) return;
    const cleanQuery = queryStr.trim();
    const lowerClean = cleanQuery.toLowerCase();

    saveSearchMutation.mutate(cleanQuery);
    trackProductSearch(cleanQuery, "filter_bar_submit");
    setLocalRecentSearches((prev) => {
      const filtered = prev.filter(
        (term) => term.toLowerCase() !== lowerClean,
      );
      return [cleanQuery, ...filtered].slice(0, 5);
    });

    setMobileOpen(false);
    setActiveTab(null);
    setVehicleSearchQuery("");

    // 1. If user selected Consultant tab, navigate to consultant discovery
    if (internalActiveType === "consult") {
      push(`/consult/discovery?q=${encodeURIComponent(cleanQuery)}`);
      return;
    }

    // 2. Check if query matches a known registered consultant
    const matchedConsultant = findConsultant(cleanQuery);
    if (matchedConsultant) {
      const targetUsername =
        matchedConsultant.username ||
        (matchedConsultant.title
          ? matchedConsultant.title.toLowerCase().replace(/[^a-z0-9]/g, "")
          : "");
      if (targetUsername) {
        push(`/auto-consultant/${targetUsername}`);
        return;
      }
    }

    // 3. Otherwise navigate to canonical vehicle search results
    let searchSlug = lowerClean
      .replace(/\bused\b/g, "")
      .trim()
      .replace(/\s+/g, "-");
    let finalUrl = searchSlug
      ? `/search/buy-used-${searchSlug}-cars`
      : `/search/buy-used-cars`;
    push(finalUrl.replace(/-+/g, "-"));
  };

  const [priceRange, setPriceRange] = useState("");
  const [minPrice, setMinPrice] = useState(50000);
  const [maxPrice, setMaxPrice] = useState(2000000);
  const [consultMinPrice, setConsultMinPrice] = useState(50000);
  const [consultMaxPrice, setConsultMaxPrice] = useState(2000000);
  const [service, setService] = useState("");
  const [availability, setAvailability] = useState("");
  const [serviceOptions, setServiceOptions] = useState([]);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);

  const containerRef = useRef(null);
  const brandInputRef = useRef(null);
  const locationInputRef = useRef(null);
  const searchTimerRef = useRef(null);
  const popularCitiesRef = useRef([]);
  const mobileTriggerRef = useRef(null);
  const isFirstRender = useRef(true);
  const isConsultFirstRender = useRef(true);

  const getTrackBackground = () => {
    const minPercent = ((minPrice - MIN) / (MAX - MIN)) * 100;
    const maxPercent = ((maxPrice - MIN) / (MAX - MIN)) * 100;
    return `linear-gradient(
      to right,
      #333333 0%,
      #333333 ${minPercent}%,
      #3b82f6 ${minPercent}%,
      #3b82f6 ${maxPercent}%,
      #333333 ${maxPercent}%,
      #333333 100%
    )`;
  };

  const getConsultTrackBackground = () => {
    const minPercent = ((consultMinPrice - MIN) / (MAX - MIN)) * 100;
    const maxPercent = ((consultMaxPrice - MIN) / (MAX - MIN)) * 100;
    return `linear-gradient(
      to right,
      #333333 0%,
      #333333 ${minPercent}%,
      #3b82f6 ${minPercent}%,
      #3b82f6 ${maxPercent}%,
      #333333 ${maxPercent}%,
      #333333 100%
    )`;
  };

  const handleTrackClick = (e) => {
    if (e.target.type === "range") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, offsetX / rect.width));
    const rawValue = MIN + percentage * (MAX - MIN);
    const clickedValue = Math.round(rawValue / 50000) * 50000;

    const distToMin = Math.abs(clickedValue - minPrice);
    const distToMax = Math.abs(clickedValue - maxPrice);

    if (distToMin < distToMax) {
      setMinPrice(Math.min(clickedValue, maxPrice - 50000));
    } else {
      setMaxPrice(Math.max(clickedValue, minPrice + 50000));
    }
  };

  const handleConsultTrackClick = (e) => {
    if (e.target.type === "range") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, offsetX / rect.width));
    const rawValue = MIN + percentage * (MAX - MIN);
    const clickedValue = Math.round(rawValue / 50000) * 50000;

    const distToMin = Math.abs(clickedValue - consultMinPrice);
    const distToMax = Math.abs(clickedValue - consultMaxPrice);

    if (distToMin < distToMax) {
      setConsultMinPrice(Math.min(clickedValue, consultMaxPrice - 50000));
    } else {
      setConsultMaxPrice(Math.max(clickedValue, consultMinPrice + 50000));
    }
  };

  // Sync range slider state to search budget state
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (minPrice === MIN && maxPrice === MAX) {
      setBudget("");
    } else {
      setBudget(`${minPrice / 100000} - ${maxPrice / 100000}`);
    }
  }, [minPrice, maxPrice]);

  useEffect(() => {
    if (isConsultFirstRender.current) {
      isConsultFirstRender.current = false;
      return;
    }
    if (consultMinPrice === MIN && consultMaxPrice === MAX) {
      setPriceRange("");
    } else {
      setPriceRange(
        `${consultMinPrice / 100000} - ${consultMaxPrice / 100000}`,
      );
    }
  }, [consultMinPrice, consultMaxPrice]);

  const availableFuelTypes = useMemo(() => {
    const isTwoWheeler =
      vehicleType &&
      (vehicleType.toLowerCase().includes("2") ||
        vehicleType.toLowerCase().includes("two"));
    if (isTwoWheeler) {
      return ["Petrol", "Diesel", "CNG", "Electric"];
    }
    return ["Petrol", "Diesel", "CNG", "Electric", "Hybrid", "LPG"];
  }, [vehicleType]);

  /* ================= CITY / STATE API ================= */
  const fetchPopularCities = async () => {
    try {
      const res = await getPopularCityAndState();
      if (res?.data && Array.isArray(res.data)) {
        popularCitiesRef.current = res.data;
        setLocationSuggestions(res.data);
      }
    } catch (err) {
      console.error("Error fetching popular cities:", err);
    }
  };

  const resetToPopularCities = () => {
    if (popularCitiesRef.current && popularCitiesRef.current.length > 0) {
      setLocationSuggestions(popularCitiesRef.current);
    } else {
      fetchPopularCities();
    }
  };

  const handleClearLocation = (e) => {
    if (e) e.stopPropagation();
    setLocation("");
    setCityId(null);
    setStateId(null);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    resetToPopularCities();
  };

  const searchCities = async (term) => {
    if (!term || term.trim().length < 2) {
      resetToPopularCities();
      return;
    }
    setIsSearchingCities(true);
    try {
      const res = await SearchCityAndState({ searchTerm: term.trim() });
      if (res?.data && Array.isArray(res.data)) {
        const suggestions = [...res.data];
        const seenStates = new Set();

        res.data.forEach((item) => {
          if (item.stateName && item.stateId && !seenStates.has(item.stateId)) {
            seenStates.add(item.stateId);

            // Check if search term matches the state name (e.g. "harya" matches "Haryana")
            if (
              item.stateName.toLowerCase().includes(term.toLowerCase().trim())
            ) {
              // Add the State as a top suggestion
              suggestions.unshift({
                isStateOnly: true,
                cityId: null,
                cityName: "",
                stateId: item.stateId,
                stateName: item.stateName,
              });
            }
          }
        });

        setLocationSuggestions(suggestions);
      }
    } catch (err) {
      console.error("Error searching cities:", err);
    } finally {
      setIsSearchingCities(false);
    }
  };

  const handleLocationChange = (e) => {
    const val = e.target.value;
    setLocation(val);
    setCityId(null);
    setStateId(null);

    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    if (!val || val.trim().length < 2) {
      resetToPopularCities();
    } else {
      searchTimerRef.current = setTimeout(() => searchCities(val), 350);
    }
  };

  useEffect(() => {
    fetchPopularCities();
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, []);

  useEffect(() => {
    fetchBrands(fuelType, bodyType);
  }, [fuelType, bodyType, vehicleType]);

  const locationOptions = useMemo(() => {
    return locationSuggestions.map((item, idx) => ({
      label: item.isStateOnly
        ? item.stateName
        : `${item.cityName}, ${item.stateName}`,
      value: item.isStateOnly
        ? `state-${item.stateId}-${idx}`
        : `city-${item.cityId}-${idx}`,
    }));
  }, [locationSuggestions]);

  const currentLocationValue = useMemo(() => {
    if (!location) return "";
    const foundOpt = locationOptions.find((opt) => opt.label === location);
    return foundOpt ? foundOpt.value : "";
  }, [location, locationOptions]);

  const handleLocationSelect = (val) => {
    if (!val) {
      setLocation("");
      setCityId(null);
      setStateId(null);
      resetToPopularCities();
      return;
    }
    if (val.startsWith("state-")) {
      const parts = val.split("-");
      const idx = parseInt(parts[2]);
      const item = locationSuggestions[idx];
      if (item) {
        setLocation(item.stateName);
        setCityId(null);
        setStateId(item.stateId);
        setPreferredLocation({ state: item.stateName });
      }
    } else if (val.startsWith("city-")) {
      const parts = val.split("-");
      const idx = parseInt(parts[2]);
      const item = locationSuggestions[idx];
      if (item) {
        setLocation(`${item.cityName}, ${item.stateName}`);
        setCityId(item.cityId);
        setStateId(item.stateId);
        setPreferredLocation({
          city: item.cityName,
          state: item.stateName,
        });
      }
    }
  };

  const bodyTypeOptions = useMemo(() => {
    const types =
      vehicleType === "4 Wheeler" ? FOUR_WHEELER_TYPES : TWO_WHEELER_TYPES;
    // Use t.key as value so the stored bodyType is always the slug-safe key
    // e.g. "scooter" not "Scooters", "commuter_bikes" not "Commuter Bikes"
    return types.map((t) => ({ label: t.label, value: t.key }));
  }, [vehicleType]);

  const brandOptionsList = useMemo(() => {
    return brandOptions.map((b) => ({
      label: b.makeDisplay,
      value: b.makeName,
    }));
  }, [brandOptions]);

  /* ================= LOGIC HELPERS ================= */
  const fetchBrands = async (
    currentFuel = fuelType,
    currentBody = bodyType,
  ) => {
    setIsBrandsLoading(true);
    try {
      const mappedBodyType =
        vehicleType &&
          (vehicleType.toLowerCase().includes("2") ||
            vehicleType.toLowerCase().includes("two"))
          ? "TWO_WHEELER"
          : "FOUR_WHEELER";

      if (currentFuel) {
        const res = await getMakersByFuelOrBodyType({
          fuelType: currentFuel.toUpperCase(),
          bodyType: mappedBodyType,
          page: 1,
          limit: 100,
        });
        setBrandOptions(res.data || []);
      } else {
        const res = await getAndSearchMakers({
          searchTerm: "",
          page: 1,
          limit: 100,
          bodyType: mappedBodyType,
        });
        setBrandOptions(res.data || []);
      }
    } catch (error) {
      console.error("Error fetching brands:", error);
    } finally {
      setIsBrandsLoading(false);
    }
  };

  const handleActiveTabChange = (
    tabName,
    forceFuel = null,
    forceBody = null,
  ) => {
    setActiveTab(tabName);
    if (containerRef.current) {
      containerRef.current.scrollLeft = 0;
    }
    if (tabName === "location") {
      if (!location || location.trim().length < 2) {
        resetToPopularCities();
      }
      setTimeout(() => locationInputRef.current?.focus({ preventScroll: true }), 50);
    }
    if (tabName === "brand") {
      const f = forceFuel || fuelType;
      const b = forceBody || bodyType;
      fetchBrands(f, b);
      setTimeout(() => brandInputRef.current?.focus({ preventScroll: true }), 50);
    }
    if (tabName === "service" && serviceOptions.length === 0) {
      fetchServices();
    }
  };

  useEffect(() => {
    if (activeTab === "location") {
      const timer = setTimeout(() => {
        locationInputRef.current?.focus({ preventScroll: true });
      }, 50);
      return () => clearTimeout(timer);
    }
    if (activeTab === "brand") {
      const timer = setTimeout(() => {
        brandInputRef.current?.focus({ preventScroll: true });
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [activeTab]);

  const fetchServices = async () => {
    try {
      const res = await getAllConsultService({ pageNo: 1, size: 20 });
      const serviceList = Array.isArray(res?.data?.services)
        ? res.data.services
        : (Array.isArray(res?.data) ? res.data : []);
      if (serviceList.length > 0) {
        const apiServices = serviceList.map((svc) => ({
          value: svc,
          label: svc
            .split("_")
            .map(
              (word) =>
                word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
            )
            .join(" "),
        }));
        setServiceOptions(apiServices);
      }
    } catch (err) {
      console.error("Failed to load services:", err);
    }
  };

  const filteredBrands = useMemo(() => {
    return brandOptions.filter((b) =>
      b.makeDisplay.toLowerCase().includes(brandSearch.toLowerCase()),
    );
  }, [brandOptions, brandSearch]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      // Do not close tabs if the user is interacting with the mobile proper box modal
      if (document.getElementById("mobile-drawer")?.contains(e.target)) {
        return;
      }
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setActiveTab(null);
      }
      if (
        mobileTriggerRef.current &&
        !mobileTriggerRef.current.contains(e.target)
      ) {
        setShowTypeDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ================= NAVIGATION LOGIC ================= */
  const [mobileTab, setMobileTab] = useState("location");
  const getNormalizedType = (type) => {
    if (!type) return "vehicle";
    return type.toLowerCase().startsWith("consult") ? "consult" : "vehicle";
  };

  const [internalActiveType, setInternalActiveType] = useState(() =>
    getNormalizedType(activeType),
  );
  const [heroMainTab, setHeroMainTab] = useState(() => {
    if (activeType?.toLowerCase().startsWith("consult")) return "consult";
    if (activeType?.toLowerCase().includes("bike") || activeType?.toLowerCase().includes("two")) return "bikes";
    return "cars";
  });
  const [isScrolled, setIsScrolled] = useState(false);

  const handleHeroTabSwitch = (tab) => {
    setHeroMainTab(tab);
    if (containerRef.current) {
      containerRef.current.scrollLeft = 0;
    }
    if (tab === "cars") {
      setInternalActiveType("vehicle");
      setVehicleType("4 Wheeler");
      setVehicleTypeError(false);
      setActiveTab(null);
    } else if (tab === "bikes") {
      setInternalActiveType("vehicle");
      setVehicleType("2 Wheeler");
      setVehicleTypeError(false);
      setBodyType("");
      setActiveTab(null);
    } else if (tab === "consult") {
      setInternalActiveType("consult");
      setVehicleTypeError(false);
      setActiveTab(null);
      setVehicleType("");
    } else if (tab === "tools") {
      const el = document.getElementById("vehicle-tools-section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  };

  useEffect(() => {
    if (mobileOpen) {
      setActiveTab("location");
    }
  }, [mobileOpen]);

  // Keep internalActiveType in sync when the parent changes the activeType prop
  useEffect(() => {
    const norm = getNormalizedType(activeType);
    setInternalActiveType(norm);
    if (norm === "consult") {
      setHeroMainTab("consult");
      setVehicleType("");
    } else if (activeType?.toLowerCase().includes("bike") || activeType?.toLowerCase().includes("two")) {
      setHeroMainTab("bikes");
      setVehicleType("2 Wheeler");
    } else if (!vehicleType && heroMainTab !== "consult") {
      setVehicleType("4 Wheeler");
    }
  }, [activeType]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const TAB_ORDER =
    internalActiveType === "consult"
      ? ["location", "vehicleType", "priceRange", "service", "availability"]
      : ["location", "bodyType", "fuel", "brand", "budget"];

  const openNextAvailableTab = (currentTab, latestValue = null) => {
    const currentIndex = TAB_ORDER.indexOf(currentTab);

    let f = fuelType;
    let b = bodyType;
    if (currentTab === "fuel") f = latestValue;
    if (currentTab === "bodyType") b = latestValue;

    for (let i = currentIndex + 1; i < TAB_ORDER.length; i++) {
      const tab = TAB_ORDER[i];
      handleActiveTabChange(tab, f, b);
      return;
    }
    handleActiveTabChange(null);
  };

  const { setMobileBannerTempHidden, setIsSearchDropdownOpen } = useUIStore();

  useEffect(() => {
    setIsSearchDropdownOpen(mobileOpen || activeTab !== null);
    return () => {
      setIsSearchDropdownOpen(false);
    };
  }, [mobileOpen, activeTab, setIsSearchDropdownOpen]);

  // Scroll-lock only for mobile drawer, NOT for desktop dropdown tabs
  // Also hide the mobile app download banner temporarily while drawer is open
  useEffect(() => {
    if (mobileOpen) {
      setMobileBannerTempHidden(true);
      if (typeof window !== "undefined") {
        const scrollY = window.scrollY;
        document.body.style.position = "fixed";
        document.body.style.top = `-${scrollY}px`;
        document.body.style.width = "100%";
        document.body.style.overflow = "hidden";
      }
    } else {
      setMobileBannerTempHidden(false);
      if (typeof window !== "undefined") {
        const scrollY = document.body.style.top;
        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.width = "";
        document.body.style.overflow = "";
        if (scrollY) {
          const top = parseInt(scrollY || "0") * -1;
          window.scrollTo(0, top);
        }
      }
    }

    // Cleanup to ensure banner comes back and body scroll unlocks if unmounted unexpectedly
    return () => {
      setMobileBannerTempHidden(false);
      if (typeof window !== "undefined") {
        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.width = "";
        document.body.style.overflow = "";
      }
    };
  }, [mobileOpen, setMobileBannerTempHidden]);

  // Close desktop dropdown tabs when user scrolls
  // useEffect(() => {
  //   const handleScrollClose = () => {
  //     if (activeTab !== null) {
  //       setActiveTab(null);
  //     }
  //   };
  //   window.addEventListener("scroll", handleScrollClose);
  //   return () => window.removeEventListener("scroll", handleScrollClose);
  // }, [activeTab]);

  // Handle keyboard navigation for dropdowns
  useEffect(() => {
    if (!activeTab && !showTypeDropdown) return;

    const handleKeyDown = (e) => {
      if (["ArrowDown", "ArrowUp", "Enter"].includes(e.key)) {
        const containers = Array.from(
          document.querySelectorAll(".dropdown-active"),
        );
        const container = containers.find((c) => c.offsetParent !== null);
        if (!container) return;

        const items = Array.from(container.querySelectorAll("button"));
        if (items.length === 0) return;

        const currentIndex = items.indexOf(document.activeElement);

        if (e.key === "ArrowDown") {
          e.preventDefault();
          const next = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
          items[next]?.focus();
          items[next]?.scrollIntoView({ block: "nearest" });
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          const next = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
          items[next]?.focus();
          items[next]?.scrollIntoView({ block: "nearest" });
        } else if (e.key === "Enter") {
          if (currentIndex !== -1) {
            e.preventDefault();
            items[currentIndex].click();
          } else if (
            items.length > 0 &&
            document.activeElement.tagName === "INPUT"
          ) {
            e.preventDefault();
            items[0].click();
          }
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeTab, showTypeDropdown]);

  const handleSearch = async () => {
    let effectiveVehicleType = vehicleType;
    if (!effectiveVehicleType && internalActiveType !== "consult") {
      effectiveVehicleType = heroMainTab === "bikes" ? "2 Wheeler" : "4 Wheeler";
      setVehicleType(effectiveVehicleType);
    }

    if (vehicleSearchQuery && vehicleSearchQuery.trim()) {
      saveSearchMutation.mutate(vehicleSearchQuery.trim());
    }

    setIsSearching(true);
    try {
      // Resolve human-readable city/state for Amplitude (never send IDs)
      let ampCity;
      let ampState;
      if (location) {
        const parts = location.split(",").map((p) => p.trim()).filter(Boolean);
        if (parts.length >= 2) {
          ampCity = parts[0];
          ampState = parts[1];
        } else if (cityId) {
          ampCity = parts[0];
        } else if (stateId) {
          ampState = parts[0];
        }
      }
      const matchedSuggestion = locationSuggestions?.find(
        (l) =>
          (cityId && Number(l.cityId) === Number(cityId)) ||
          (!cityId &&
            stateId &&
            Number(l.stateId) === Number(stateId) &&
            l.isStateOnly),
      );
      if (matchedSuggestion) {
        ampCity = matchedSuggestion.cityName || ampCity;
        ampState = matchedSuggestion.stateName || ampState;
      }
      const locationProps = {
        city: ampCity || undefined,
        state: ampState || undefined,
        location: location || undefined,
      };

      // Save/overwrite selected location to localStorage removed
      if (stateId && cityId && location) {
        // Location is already encoded in the URL slug
      } else if (locationSuggestions?.length > 0 && location) {
        // In case they just typed an exact match but didn't click the dropdown
        const locMatch = locationSuggestions.find(
          (l) =>
            `${l.cityName}, ${l.stateName}`.toLowerCase() ===
            location.toLowerCase(),
        );
      }

      if (internalActiveType === "consult") {
        const query = new URLSearchParams({
          ...(location && { location }),
          ...(cityId && { cityId }),
          ...(stateId && { stateId }),
          ...(vehicleType && { vehicleType }),
          ...(priceRange && { priceRange }),
          ...(service && { service }),
          ...(availability && { availability }),
        }).toString();
        trackProductSearch(
          [location, vehicleType, service].filter(Boolean).join(" | ") ||
          "consultant_search",
          "filter_bar_consult",
          locationProps,
        );
        await push(`/consult/discovery${query ? `?${query}` : ""}`);
        setActiveTab(null);
        setMobileOpen(false);
      } else {
        const vtLower = vehicleType ? vehicleType.toLowerCase().replace(/_/g, " ") : "";
        const isTwoWheeler = vtLower.includes("2") || vtLower.includes("two");
        const vehicleKind = isTwoWheeler ? "two-wheelers" : "cars";

        const searchString =
          vehicleSearchQuery?.trim() ||
          [brand, vehicleType, location, budget].filter(Boolean).join(" | ") ||
          "vehicle_search";
        trackProductSearch(searchString, "filter_bar_filters", locationProps);

        let budgetParam = null;
        if (budget) {
          const [minStr, maxStr] = budget.replace(/\s/g, "").split("-");
          const m = parseFloat(minStr);
          const x = maxStr && maxStr.toLowerCase() === "above" ? 20 : parseFloat(maxStr);
          if (!isNaN(m) && !isNaN(x)) {
            budgetParam = `${m}-${x}`;
          }
        }

        let cityNameStr = "";
        if (location) {
          cityNameStr = location.split(",")[0].trim();
        }

        const targetSlug = generateSeoSlug({
          brandName: brand || brandSearch,
          cityName: cityNameStr,
          budget: budgetParam,
          vehicleType: vehicleKind,
          fuelType: fuelType,
          bodyType: bodyType,
        });

        // Pure clean-slug navigation — no query params at all
        // All filter info is encoded in the slug itself
        await push(`/search/${targetSlug}`);
        setActiveTab(null);
        setMobileOpen(false);
      }
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <>
      <style>{`
        .dropdown-active button:focus {
          background-color: rgba(255, 255, 255, 0.75) !important;
          outline: 1px solid rgba(255, 255, 255, 0.90) !important;
          outline-offset: -1px;
          color: var(--color-fourth) !important;
        }
        .dropdown-active button:focus * {
          color: var(--color-fourth) !important;
        }

        /* ==========================================================================
           GLASS EFFECT (DARK GLASSMORPHISM THEME)
           ========================================================================== */
        .unified-glass-card {
          position: relative;
          width: 100%;
          max-width: 1400px;
          border-top-right-radius: 28px;
          border-bottom-right-radius: 28px;
          border-bottom-left-radius: 28px;
          border: 1.5px solid rgba(255, 255, 255, 0.55);
          box-shadow:
            0 16px 40px rgba(0, 0, 0, 0.10),
            inset 0 1.5px 1px rgba(255, 255, 255, 0.70),
            inset 0 -1px 1px rgba(255, 255, 255, 0.20);
          color: #0f172a;
          overflow: visible;
          transition: box-shadow 0.3s ease;
        }

        .unified-glass-card.tl-square,
        .unified-glass-card.tl-square::before {
          border-top-left-radius: 0px !important;
        }
        .unified-glass-card.tl-round,
        .unified-glass-card.tl-round::before {
          border-top-left-radius: 28px !important;
        }

        .unified-glass-card::before {
          content: '';
          position: absolute;
          inset: 0;
          border-top-right-radius: 28px;
          border-bottom-right-radius: 28px;
          border-bottom-left-radius: 28px;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.34) 0%,
            rgba(255, 255, 255, 0.18) 50%,
            rgba(255, 255, 255, 0.30) 100%
          );
          backdrop-filter: blur(22px) saturate(170%);
          -webkit-backdrop-filter: blur(22px) saturate(170%);
          pointer-events: none;
          z-index: 1;
        }

        .unified-glass-tool-card {
          position: relative;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.34) 0%,
            rgba(255, 255, 255, 0.18) 50%,
            rgba(255, 255, 255, 0.30) 100%
          );
          backdrop-filter: blur(22px) saturate(170%);
          -webkit-backdrop-filter: blur(22px) saturate(170%);
          border: 1.5px solid rgba(255, 255, 255, 0.55);
          box-shadow:
            0 12px 32px rgba(0, 0, 0, 0.08),
            inset 0 1.5px 1px rgba(255, 255, 255, 0.70),
            inset 0 -1px 1px rgba(255, 255, 255, 0.20);
          color: #0f172a;
          overflow: hidden;
        }
        .unified-glass-tool-card span,
        .unified-glass-tool-card p,
        .unified-glass-tool-card svg {
          color: #0f172a !important;
        }
        .unified-glass-card input {
          color: #0f172a !important;
          caret-color: #0f172a !important;
        }
        .unified-glass-card input::placeholder {
          color: #334155 !important;
          opacity: 1 !important;
        }
        .unified-glass-tool-card::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.10) 0%,
            rgba(255, 255, 255, 0.02) 35%,
            transparent 65%
          );
          pointer-events: none;
          z-index: 0;
        }
        .unified-glass-tool-card:hover {
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.45) 0%,
            rgba(255, 255, 255, 0.28) 50%,
            rgba(255, 255, 255, 0.40) 100%
          );
          border-color: rgba(255, 255, 255, 0.80);
          box-shadow:
            0 12px 32px rgba(0, 0, 0, 0.12),
            inset 0 1.5px 1px rgba(255, 255, 255, 0.85),
            inset 0 -1px 1px rgba(255, 255, 255, 0.30);
        }

        .lg-glass-dropdown {
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.34) 0%,
            rgba(255, 255, 255, 0.18) 50%,
            rgba(255, 255, 255, 0.30) 100%
          );
          backdrop-filter: blur(22px) saturate(170%);
          -webkit-backdrop-filter: blur(22px) saturate(170%);
          border: 1.5px solid rgba(255, 255, 255, 0.55);
          box-shadow:
            0 16px 40px rgba(0, 0, 0, 0.10),
            inset 0 1.5px 1px rgba(255, 255, 255, 0.70),
            inset 0 -1px 1px rgba(255, 255, 255, 0.20);
          color: #0f172a;
        }
        .lg-glass-dropdown * {
          color: #0f172a !important;
        }
        .lg-glass-dropdown .text-fourth,
        .lg-glass-dropdown .text-fourth * {
          color: var(--color-fourth, #2563eb) !important;
        }
        .lg-glass-dropdown .bg-fourth,
        .lg-glass-dropdown .bg-fourth * {
          color: #ffffff !important;
        }
        .lg-glass-dropdown button.underline:hover {
          color: var(--color-fourth, #2563eb) !important;
          background-color: transparent !important;
        }
        .lg-glass-dropdown button:not(.underline):hover,
        .lg-glass-dropdown div[role="button"]:hover {
          background-color: rgba(255, 255, 255, 0.75) !important;
          color: var(--color-fourth, #2563eb) !important;
        }
        .lg-glass-dropdown button:not(.underline):hover *,
        .lg-glass-dropdown div[role="button"]:hover * {
          color: var(--color-fourth, #2563eb) !important;
        }

        .lg-glass-inner {
          position: relative;
          z-index: 50;
          width: 100%;
          height: 100%;
          overflow: visible;
        }

        /* Filter section hover highlight */
        .lg-filter-section {
          flex: 1 1 0%;
          min-width: 0;
          position: relative;
          padding-left: 0.75rem;
          padding-right: 0.75rem;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          cursor: pointer;
          transition: background 0.2s ease, box-shadow 0.2s ease;
        }

        .unified-glass-card.tl-square .lg-filter-section:first-child {
          padding-left: 1.25rem;
          border-top-left-radius: 0px;
          border-bottom-left-radius: 26px;
        }
        .unified-glass-card.tl-round .lg-filter-section:first-child {
          padding-left: 1.25rem;
          border-top-left-radius: 26px;
          border-bottom-left-radius: 26px;
        }

        .lg-filter-section:hover {
          background: rgba(255, 255, 255, 0.08);
        }

        .lg-filter-section.active {
          background: rgba(255, 255, 255, 0.12);
          box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.20);
        }

        /* Labels: Pure crisp white */
        .lg-label {
          font-size: 13px;
          font-weight: 700;
          color: #ffffff;
          white-space: nowrap;
          line-height: 1.2;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* Values: Translucent white */
        .lg-value {
          font-size: 12px;
          font-weight: 600;
          line-height: 1.25;
          margin-top: 2px;
          color: rgba(255, 255, 255, 0.85);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .lg-value.placeholder {
          font-weight: 400;
          color: rgba(255, 255, 255, 0.50);
        }

        .lg-value.error {
          color: #ef4444;
          font-weight: 600;
        }

        /* Thin divider */
        .lg-divider {
          width: 1px;
          height: 34px;
          background: rgba(255, 255, 255, 0.18);
          flex-shrink: 0;
          margin: 0 1px;
          border-radius: 1px;
        }

        /* Search button – circular blue button */
        .lg-search-btn {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background: var(--color-fourth);
          border: 1px solid rgba(255, 255, 255, 0.35);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          box-shadow:
            0 8px 24px rgba(0, 123, 255, 0.45);
          transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease, background 0.2s ease;
        }

        .lg-search-btn:hover {
          background: #0069d9;
          color: #fff;
          transform: scale(1.06);
          box-shadow:
            0 12px 28px rgba(0, 123, 255, 0.60);
        }

        .lg-search-btn:active {
          transform: scale(0.95);
        }

        /* Input inside bar */
        .lg-input {
          width: 100%;
          min-width: 0;
          max-width: 100%;
          background: transparent;
          border: none;
          outline: none;
          padding: 0;
          margin: 2px 0 0 0;
          line-height: 1.25;
          font-size: 12px;
          font-weight: 600;
          color: #ffffff;
          display: block;
        }

        .lg-input::placeholder {
          color: rgba(255, 255, 255, 0.50);
          font-weight: 400;
        }

        .lg-clear-btn {
          padding: 4px;
          border-radius: 9999px;
          color: rgba(255, 255, 255, 0.60);
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .lg-clear-btn:hover {
          background-color: rgba(255, 255, 255, 0.15);
          color: #ffffff;
          transform: scale(1.1);
        }
      `}</style>
      <div className="hidden lg:flex flex-col items-center justify-center w-full max-w-[1400px] mx-auto px-4 z-30">
        {/* HERO NAVIGATION TABS (CARS, BIKES, CONSULTANTS) WITH SYMMETRICAL MATCHING RADIUS ON BOTH LEFT & RIGHT */}
        <div className="flex items-end justify-start w-full -mb-[1px] z-30 select-none relative pl-0">
          {/* CONTINUOUS TAB ROOF WRAPPER - SAME 24PX RADIUS ON BOTH LEFT AND RIGHT, NO EXTRA SLOPES */}
          <div className="flex items-center h-[46px] rounded-tl-[24px] rounded-tr-[24px] bg-white/45 backdrop-blur-2xl backdrop-saturate-180 border-t border-l border-r border-white/65 border-b-transparent shadow-[0_-6px_24px_rgba(0,0,0,0.06),inset_0_1.5px_1px_rgba(255,255,255,0.75)] text-slate-900 [&_*]:!text-slate-900 p-1 gap-1">
            {/* TAB 1: CARS */}
            <button
              type="button"
              onClick={() => handleHeroTabSwitch("cars")}
              className={`group relative flex items-center gap-2 px-5 h-[38px] rounded-t-[18px] rounded-b-lg transition-all duration-300 ease-out cursor-pointer ${heroMainTab === "cars"
                ? "bg-white/20 backdrop-blur-xl border border-white/35 shadow-[0_2px_12px_rgba(0,0,0,0.20),inset_0_1px_0_rgba(255,255,255,0.6)]"
                : "bg-transparent hover:bg-white/[0.08] border border-transparent shadow-none"
                }`}
            >
              <img
                src="/bodytype.svg"
                alt="Cars"
                className={`w-5 h-5 shrink-0 object-contain transition-opacity duration-300 ${heroMainTab === "cars"
                  ? "opacity-100"
                  : "opacity-75 group-hover:opacity-100"
                  }`}
              />
              <span
                className={`text-xs sm:text-sm leading-none tracking-tight transition-colors ${heroMainTab === "cars"
                  ? "font-bold text-white"
                  : "font-medium text-white/75 group-hover:text-white"
                  }`}
              >
                Cars
              </span>
            </button>

            {/* TAB 2: BIKES */}
            <button
              type="button"
              onClick={() => handleHeroTabSwitch("bikes")}
              className={`group relative flex items-center gap-2 px-5 h-[38px] rounded-t-[18px] rounded-b-lg transition-all duration-300 ease-out cursor-pointer ${heroMainTab === "bikes"
                ? "bg-white/20 backdrop-blur-xl border border-white/35 shadow-[0_2px_12px_rgba(0,0,0,0.20),inset_0_1px_0_rgba(255,255,255,0.6)]"
                : "bg-transparent hover:bg-white/[0.08] border border-transparent shadow-none"
                }`}
            >
              <img
                src="/bike.svg"
                alt="Bikes"
                className={`w-5 h-5 shrink-0 object-contain transition-opacity duration-300 ${heroMainTab === "bikes"
                  ? "opacity-100"
                  : "opacity-75 group-hover:opacity-100"
                  }`}
              />
              <span
                className={`text-xs sm:text-sm leading-none tracking-tight transition-colors ${heroMainTab === "bikes"
                  ? "font-bold text-white"
                  : "font-medium text-white/75 group-hover:text-white"
                  }`}
              >
                Bikes
              </span>
            </button>

            {/* TAB 3: CONSULTANTS */}
            <button
              type="button"
              onClick={() => handleHeroTabSwitch("consult")}
              className={`group relative flex items-center gap-2 px-5 h-[38px] rounded-t-[18px] rounded-b-lg transition-all duration-300 ease-out cursor-pointer ${heroMainTab === "consult"
                ? "bg-white/20 backdrop-blur-xl border border-white/35 shadow-[0_2px_12px_rgba(0,0,0,0.20),inset_0_1px_0_rgba(255,255,255,0.6)]"
                : "bg-transparent hover:bg-white/[0.08] border border-transparent shadow-none"
                }`}
            >
              <img
                src="/consultant.svg"
                alt="Consultants"
                className={`w-5 h-5 shrink-0 object-contain transition-opacity duration-300 ${heroMainTab === "consult"
                  ? "opacity-100"
                  : "opacity-75 group-hover:opacity-100"
                  }`}
              />
              <span
                className={`text-xs sm:text-sm leading-none tracking-tight transition-colors ${heroMainTab === "consult"
                  ? "font-bold text-white"
                  : "font-medium text-white/75 group-hover:text-white"
                  }`}
              >
                Consultants
              </span>
            </button>
          </div>
        </div>

        {/* MAIN FILTER CARD (SEAMLESS GLASS CARD - NO NESTED INNER BOX) */}
        <div className={`unified-glass-card tl-square relative w-full h-[76px] sm:h-[80px] rounded-tr-[28px] rounded-b-[28px] flex items-center p-0 pr-3 transition-all duration-200 [&_.lg-filter-section>*:not(.lg-glass-dropdown)]:!text-slate-900 [&_.lg-filter-section>*:not(.lg-glass-dropdown)_*]:!text-slate-900 [&_button.bg-fourth_*]:!text-white ${activeTab !== null ? "z-50" : "z-20"}`}>
          <div ref={containerRef} className="lg-glass-inner">
            <div className="relative z-10 flex items-center w-full h-full text-white gap-0">
              {internalActiveType === "consult" ? (
                <>
                  {/* SECTION 1: LOCATION (CONSULTANT) */}
                  <div
                    className={`lg-filter-section${activeTab === "location" ? " active" : ""}`}
                    onClick={() => {
                      handleActiveTabChange("location");
                      setTimeout(() => locationInputRef.current?.focus({ preventScroll: true }), 0);
                    }}
                  >
                    <div className="flex items-center gap-2.5 w-full">
                      <img
                        src="/location.svg"
                        alt="Location"
                        className="w-6.5 h-6.5 shrink-0 object-contain"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="lg-label">Location</div>
                        {activeTab === "location" ? (
                          <input
                            ref={locationInputRef}
                            type="text"
                            size={1}
                            placeholder={location || "Search city"}
                            className="lg-input"
                            value={location}
                            onChange={handleLocationChange}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (activeTab !== "location") {
                                handleActiveTabChange("location");
                              }
                              locationInputRef.current?.focus({ preventScroll: true });
                            }}
                          />
                        ) : (
                          <div className={location ? "lg-value" : "lg-value placeholder"}>
                            {location || "Search city"}
                          </div>
                        )}
                      </div>
                      <ChevronDown className={`w-3.5 h-3.5 text-white/50 shrink-0 transition-transform duration-200 ${activeTab === "location" ? "rotate-180 text-white" : ""}`} />
                    </div>
                    {activeTab === "location" && (
                      <div className="absolute top-[110%] left-0 z-[100] dropdown-active shadow-2xl w-[360px] lg-glass-dropdown rounded-xl p-2">
                        <div className="flex justify-between items-center px-2 py-1 mb-1 border-b border-white/10">
                          <span className="text-xs font-semibold text-white/50">Location</span>
                          {location && (
                            <button
                              onClick={handleClearLocation}
                              className="text-xs underline text-white hover:text-white/80 font-semibold transition-colors cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        <div className="flex flex-col gap-1 max-h-[300px] overflow-y-auto custom-scrollbar">
                          {locationSuggestions.length > 0 ? (
                            locationSuggestions.map((item) => (
                              <button
                                key={item.isStateOnly ? `state-${item.stateId}` : item.cityId}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (item.isStateOnly) {
                                    setLocation(item.stateName);
                                    setCityId(null);
                                    setStateId(item.stateId);
                                  } else {
                                    setLocation(`${item.cityName}, ${item.stateName}`);
                                    setCityId(item.cityId);
                                    setStateId(item.stateId);
                                  }
                                  resetToPopularCities();
                                  openNextAvailableTab("location");
                                }}
                                className="flex items-center justify-between gap-4 py-2 px-3 hover:bg-white/10 rounded-lg text-left cursor-pointer"
                              >
                                <span className="text-sm font-semibold text-white">
                                  {item.isStateOnly ? item.stateName : item.cityName}
                                </span>
                                <span className="text-xs text-white/60">
                                  {item.isStateOnly ? "State" : item.stateName}
                                </span>
                              </button>
                            ))
                          ) : (
                            <div className="py-3 px-3 text-sm text-white/60 text-center">
                              {location.length > 0 ? "No cities found" : "Loading..."}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="lg-divider" />

                  {/* SECTION 2: VEHICLE TYPE (CONSULTANT) */}
                  <div
                    className={`lg-filter-section${activeTab === "vehicleType" ? " active" : ""}`}
                    onClick={() => handleActiveTabChange("vehicleType")}
                  >
                    <div className="flex items-center gap-2.5 w-full">
                      <img
                        src="/bodytype.svg"
                        alt="Vehicle Type"
                        className="w-6.5 h-6.5 shrink-0 object-contain"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="lg-label">Vehicle Type</div>
                        <div className={vehicleType ? "lg-value" : "lg-value placeholder"}>
                          {vehicleType || "Select type"}
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-white/50 shrink-0 transition-transform duration-200 ${activeTab === "vehicleType" ? "rotate-180 text-white" : ""
                          }`}
                      />
                    </div>
                    {activeTab === "vehicleType" && (
                      <div className="absolute top-[110%] left-0 z-[100] dropdown-active shadow-2xl w-60 lg-glass-dropdown rounded-xl p-2">
                        <div className="flex justify-between items-center px-2 py-1 mb-1 border-b border-white/10">
                          <span className="text-xs font-semibold text-white/50">Vehicle Type</span>
                          {vehicleType && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setVehicleType("");
                              }}
                              className="text-xs underline text-white hover:text-white/80 font-semibold transition-colors cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        <div className="flex flex-col">
                          {VEHICLE_TYPES.map((type) => (
                            <button
                              key={type.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setVehicleType(type.label);
                                openNextAvailableTab("vehicleType", type.label);
                              }}
                              className={`w-full py-2 px-3 rounded-lg text-left text-sm font-semibold transition-colors cursor-pointer ${vehicleType === type.label
                                ? "bg-white/15 text-white"
                                : "text-white/80 hover:bg-white/10 hover:text-white"
                                }`}
                            >
                              {type.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="lg-divider" />

                  {/* SECTION 3: PRICE RANGE (CONSULTANT) */}
                  <div
                    className={`lg-filter-section${activeTab === "priceRange" ? " active" : ""}`}
                    onClick={() => handleActiveTabChange("priceRange")}
                  >
                    <div className="flex items-center gap-2.5 w-full">
                      <img
                        src="/budget.svg"
                        alt="Price Range"
                        className="w-6.5 h-6.5 shrink-0 object-contain"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="lg-label">Price Range</div>
                        <div className={priceRange ? "lg-value" : "lg-value placeholder"}>
                          {priceRange || "Select price"}
                        </div>
                      </div>
                      <ChevronDown className={`w-3.5 h-3.5 text-white/50 shrink-0 transition-transform duration-200 ${activeTab === "priceRange" ? "rotate-180 text-white" : ""}`} />
                    </div>
                    {activeTab === "priceRange" && (
                      <div className="absolute top-[110%] left-0 z-[100] dropdown-active shadow-2xl w-60 lg-glass-dropdown rounded-xl p-2">
                        <div className="flex justify-between items-center px-2 py-1 mb-1 border-b border-white/10">
                          <span className="text-xs font-semibold text-white/50">Price Range</span>
                          {priceRange && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setPriceRange("");
                              }}
                              className="text-xs underline text-white hover:text-white/80 font-semibold transition-colors cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        {CONSULT_PRICE_RANGE.map((range) => (
                          <button
                            key={range}
                            onClick={(e) => {
                              e.stopPropagation();
                              setPriceRange(range);
                              openNextAvailableTab("priceRange");
                            }}
                            className="w-full py-2 px-3 hover:bg-white/10 rounded-lg text-left text-sm font-semibold cursor-pointer"
                          >
                            {range}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg-divider" />

                  {/* SECTION 4: SERVICE (CONSULTANT) */}
                  <div
                    className={`lg-filter-section${activeTab === "service" ? " active" : ""}`}
                    onClick={() => handleActiveTabChange("service")}
                  >
                    <div className="flex items-center gap-2.5 w-full">
                      <img
                        src="/service.svg"
                        alt="Service"
                        className="w-6.5 h-6.5 shrink-0 object-contain"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="lg-label">Service</div>
                        <div className={service ? "lg-value" : "lg-value placeholder"}>
                          {service || "Select service"}
                        </div>
                      </div>
                      <ChevronDown className={`w-3.5 h-3.5 text-white/50 shrink-0 transition-transform duration-200 ${activeTab === "service" ? "rotate-180 text-white" : ""}`} />
                    </div>
                    {activeTab === "service" && (
                      <div className="absolute top-[110%] left-0 z-[100] dropdown-active shadow-2xl w-[280px] lg-glass-dropdown rounded-xl p-2">
                        <div className="flex justify-between items-center px-2 py-1 mb-1 border-b border-white/10">
                          <span className="text-xs font-semibold text-white/50">Service</span>
                          {service && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setService("");
                              }}
                              className="text-xs underline text-white hover:text-white/80 font-semibold transition-colors cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        <div className="flex flex-col max-h-[250px] overflow-y-auto custom-scrollbar">
                          {serviceOptions.length > 0 ? (
                            serviceOptions.map((svc) => (
                              <button
                                key={svc.value}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setService(svc.value);
                                  openNextAvailableTab("service");
                                }}
                                className="w-full py-2 px-3 hover:bg-white/10 rounded-lg text-left text-sm font-semibold cursor-pointer"
                              >
                                {svc.label}
                              </button>
                            ))
                          ) : (
                            <div className="py-3 px-3 text-sm text-white/60 text-center">
                              Loading...
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="lg-divider" />

                  {/* SECTION 5: AVAILABILITY (CONSULTANT) */}
                  <div
                    className={`lg-filter-section${activeTab === "availability" ? " active" : ""}`}
                    onClick={() => handleActiveTabChange("availability")}
                  >
                    <div className="flex items-center gap-2.5 w-full">
                      <img
                        src="/availability.svg"
                        alt="Availability"
                        className="w-6.5 h-6.5 shrink-0 object-contain"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="lg-label">Availability</div>
                        <div className={availability ? "lg-value" : "lg-value placeholder"}>
                          {availability || "Select availability"}
                        </div>
                      </div>
                      <ChevronDown className={`w-3.5 h-3.5 text-white/50 shrink-0 transition-transform duration-200 ${activeTab === "availability" ? "rotate-180 text-white" : ""}`} />
                    </div>
                    {activeTab === "availability" && (
                      <div className="absolute top-[110%] left-0 z-[100] dropdown-active shadow-2xl w-60 lg-glass-dropdown rounded-xl p-2">
                        <div className="flex justify-between items-center px-2 py-1 mb-1 border-b border-white/10">
                          <span className="text-xs font-semibold text-white/50">Availability</span>
                          {availability && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setAvailability("");
                              }}
                              className="text-xs underline text-white hover:text-white/80 font-semibold transition-colors cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        {AVAILABILITY_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            onClick={(e) => {
                              e.stopPropagation();
                              setAvailability(opt.label);
                              openNextAvailableTab("availability");
                            }}
                            className="w-full py-2 px-3 hover:bg-white/10 rounded-lg text-left text-sm font-semibold cursor-pointer"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  {/* SECTION 1: LOCATION (VEHICLE) */}
                  <div
                    className={`lg-filter-section${activeTab === "location" ? " active" : ""}`}
                    onClick={() => {
                      handleActiveTabChange("location");
                      setTimeout(() => locationInputRef.current?.focus({ preventScroll: true }), 0);
                    }}
                  >
                    <div className="flex items-center gap-2 w-full">
                      <img
                        src="/location.svg"
                        alt="Location"
                        className="w-6.5 h-6.5 shrink-0 object-contain"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="lg-label">Location</div>
                        {activeTab === "location" ? (
                          <input
                            ref={locationInputRef}
                            type="text"
                            size={1}
                            placeholder={location || "Search city"}
                            className="lg-input"
                            value={location}
                            onChange={handleLocationChange}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (activeTab !== "location") {
                                handleActiveTabChange("location");
                              }
                              locationInputRef.current?.focus({ preventScroll: true });
                            }}
                          />
                        ) : (
                          <div className={location ? "lg-value" : "lg-value placeholder"}>
                            {location || "Search city"}
                          </div>
                        )}
                      </div>
                      <ChevronDown className={`w-3.5 h-3.5 text-white/50 shrink-0 transition-transform duration-200 ${activeTab === "location" ? "rotate-180 text-white" : ""}`} />
                    </div>
                    {activeTab === "location" && (
                      <div className="absolute top-[110%] left-0 z-[100] dropdown-active shadow-2xl w-[360px] lg-glass-dropdown rounded-xl p-2">
                        <div className="flex justify-between items-center px-2 py-1 mb-1 border-b border-white/10">
                          <span className="text-xs font-semibold text-white/50">Location</span>
                          {location && (
                            <button
                              onClick={handleClearLocation}
                              className="text-xs underline text-white hover:text-white/80 font-semibold transition-colors cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        <div className="flex flex-col gap-1 max-h-[300px] overflow-y-auto custom-scrollbar">
                          {locationSuggestions.length > 0 ? (
                            locationSuggestions.map((item) => (
                              <button
                                key={item.isStateOnly ? `state-${item.stateId}` : item.cityId}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (item.isStateOnly) {
                                    setLocation(item.stateName);
                                    setCityId(null);
                                    setStateId(item.stateId);
                                  } else {
                                    setLocation(`${item.cityName}, ${item.stateName}`);
                                    setCityId(item.cityId);
                                    setStateId(item.stateId);
                                  }
                                  resetToPopularCities();
                                  openNextAvailableTab("location");
                                }}
                                className="flex items-center justify-between gap-4 py-2 px-3 hover:bg-white/10 rounded-lg text-left cursor-pointer"
                              >
                                <span className="text-sm font-semibold text-white">
                                  {item.isStateOnly ? item.stateName : item.cityName}
                                </span>
                                <span className="text-xs text-white/60">
                                  {item.isStateOnly ? "State" : item.stateName}
                                </span>
                              </button>
                            ))
                          ) : (
                            <div className="py-3 px-3 text-sm text-white/60 text-center">
                              {location.length > 0 ? "No cities found" : "Loading..."}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="lg-divider" />

                  {/* SECTION 2: BODY TYPE */}
                  <div
                    className={`lg-filter-section${activeTab === "bodyType" ? " active" : ""}`}
                    onClick={() => {
                      if (!vehicleType) {
                        setVehicleType(heroMainTab === "bikes" ? "2 Wheeler" : "4 Wheeler");
                      }
                      handleActiveTabChange("bodyType");
                    }}
                  >
                    <div className="flex items-center gap-2 w-full">
                      <img
                        src="/bodytype.svg"
                        alt="Body Type"
                        className="w-6.5 h-6.5 shrink-0 object-contain"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="lg-label">Body Type</div>
                        <div className={bodyType ? "lg-value" : "lg-value placeholder"}>
                          {bodyType || "Select body type"}
                        </div>
                      </div>
                      <ChevronDown className={`w-3.5 h-3.5 text-white/50 shrink-0 transition-transform duration-200 ${activeTab === "bodyType" ? "rotate-180 text-white" : ""}`} />
                    </div>
                    {activeTab === "bodyType" && (
                      <div className="absolute top-[110%] left-0 z-[100] dropdown-active shadow-2xl w-60 lg-glass-dropdown rounded-xl p-2">
                        <div className="flex justify-between items-center px-2 py-1 mb-1 border-b border-white/10">
                          <span className="text-xs font-semibold text-white/50">Body Type</span>
                          {bodyType && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setBodyType("");
                              }}
                              className="text-xs underline text-white hover:text-white/80 font-semibold transition-colors cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        <div className="flex flex-col max-h-[200px] overflow-y-auto custom-scrollbar">
                          {(vehicleType === "4 Wheeler"
                            ? FOUR_WHEELER_TYPES
                            : TWO_WHEELER_TYPES
                          ).map((type) => (
                            <button
                              key={type.key}
                              onClick={(e) => {
                                e.stopPropagation();
                                setBodyType(type.label);
                                openNextAvailableTab("bodyType", type.label);
                              }}
                              className="w-full py-2 px-3 hover:bg-white/10 rounded-lg text-left text-sm font-semibold cursor-pointer"
                            >
                              {type.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="lg-divider" />

                  {/* SECTION 4: FUEL TYPE */}
                  <div
                    className={`lg-filter-section${activeTab === "fuel" ? " active" : ""}`}
                    onClick={() => handleActiveTabChange("fuel")}
                  >
                    <div className="flex items-center gap-2 w-full">
                      <img
                        src="/fueltype.svg"
                        alt="Fuel Type"
                        className="w-6.5 h-6.5 shrink-0 object-contain"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="lg-label">Fuel Type</div>
                        <div className={fuelType ? "lg-value" : "lg-value placeholder"}>
                          {fuelType || "Select fuel type"}
                        </div>
                      </div>
                      <ChevronDown className={`w-3.5 h-3.5 text-white/50 shrink-0 transition-transform duration-200 ${activeTab === "fuel" ? "rotate-180 text-white" : ""}`} />
                    </div>
                    {activeTab === "fuel" && (
                      <div className="absolute top-[110%] left-0 z-[100] dropdown-active shadow-2xl w-60 lg-glass-dropdown rounded-xl p-2">
                        <div className="flex justify-between items-center px-2 py-1 mb-1 border-b border-white/10">
                          <span className="text-xs font-semibold text-white/50">Fuel Type</span>
                          {fuelType && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setFuelType("");
                              }}
                              className="text-xs underline text-white hover:text-white/80 font-semibold transition-colors cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        {availableFuelTypes.map((f) => (
                          <button
                            key={f}
                            onClick={(e) => {
                              e.stopPropagation();
                              setFuelType(f);
                              openNextAvailableTab("fuel", f);
                            }}
                            className="w-full py-2 px-3 hover:bg-white/10 rounded-lg text-left text-sm font-semibold cursor-pointer"
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg-divider" />

                  {/* SECTION 5: BRAND */}
                  <div
                    className={`lg-filter-section${activeTab === "brand" ? " active" : ""}`}
                    onClick={() => {
                      handleActiveTabChange("brand");
                      setTimeout(() => brandInputRef.current?.focus({ preventScroll: true }), 0);
                    }}
                  >
                    <div className="flex items-center gap-2 w-full">
                      <img
                        src="/brand.svg"
                        alt="Brand"
                        className="w-6.5 h-6.5 shrink-0 object-contain"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="lg-label">Brand</div>
                        {activeTab === "brand" ? (
                          <input
                            ref={brandInputRef}
                            type="text"
                            size={1}
                            placeholder={brand || "Search brand"}
                            className="lg-input"
                            value={brandSearch}
                            onChange={(e) => setBrandSearch(e.target.value)}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (activeTab !== "brand") {
                                handleActiveTabChange("brand");
                              }
                              brandInputRef.current?.focus({ preventScroll: true });
                            }}
                          />
                        ) : (
                          <div className={brand ? "lg-value" : "lg-value placeholder"}>
                            {brand || "Search brand"}
                          </div>
                        )}
                      </div>
                      <ChevronDown className={`w-3.5 h-3.5 text-white/50 shrink-0 transition-transform duration-200 ${activeTab === "brand" ? "rotate-180 text-white" : ""}`} />
                    </div>
                    {activeTab === "brand" && (
                      <div className="absolute top-[110%] left-0 z-[100] dropdown-active shadow-2xl w-[320px] lg-glass-dropdown rounded-xl p-2">
                        <div className="flex justify-between items-center px-2 py-1 mb-1 border-b border-white/10">
                          <span className="text-xs font-semibold text-white/50">Brand</span>
                          {(brand || brandSearch) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setBrand("");
                                setMakerId(null);
                                setBrandSearch("");
                              }}
                              className="text-xs underline text-white hover:text-white/80 font-semibold transition-colors cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        <div className="flex flex-col max-h-[250px] overflow-y-auto custom-scrollbar">
                          {isBrandsLoading && brandOptions.length === 0 ? (
                            <div className="flex flex-col gap-1 p-1">
                              {[...Array(6)].map((_, i) => (
                                <div
                                  key={i}
                                  className="w-full py-2 px-3 rounded-lg flex items-center gap-2.5 animate-pulse"
                                >
                                  <div className="w-5 h-5 rounded bg-white/10 shrink-0" />
                                  <div
                                    className="h-3.5 rounded bg-white/10"
                                    style={{ width: `${55 + (i % 4) * 15}%` }}
                                  />
                                </div>
                              ))}
                            </div>
                          ) : filteredBrands.length > 0 ? (
                            filteredBrands.map((b) => (
                              <button
                                key={b.makeId}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setBrand(b.makeName);
                                  setMakerId(b.makeId);
                                  setBrandSearch("");
                                  openNextAvailableTab("brand");
                                }}
                                className="w-full py-1.5 px-3 hover:bg-white/10 rounded-lg text-left text-sm font-semibold cursor-pointer flex items-center gap-2 text-white"
                              >
                                {b.logo && (
                                  <img
                                    src={b.logo}
                                    alt={b.makeDisplay}
                                    loading="lazy"
                                    decoding="async"
                                    onError={(e) => {
                                      e.currentTarget.style.display = "none";
                                    }}
                                    className="w-5 h-5 object-contain rounded bg-white p-0.5 shrink-0"
                                  />
                                )}
                                <span>{b.makeDisplay}</span>
                              </button>
                            ))
                          ) : (
                            <div className="py-3 px-3 text-sm text-white/60 text-center">
                              No brands found
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="lg-divider" />

                  {/* SECTION 6: BUDGET */}
                  <div
                    className={`lg-filter-section${activeTab === "budget" ? " active" : ""}`}
                    onClick={() => handleActiveTabChange("budget")}
                  >
                    <div className="flex items-center gap-2 w-full">
                      <img
                        src="/budget.svg"
                        alt="Budget"
                        className="w-6.5 h-6.5 shrink-0 object-contain"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="lg-label">Budget</div>
                        <div className={budget ? "lg-value" : "lg-value placeholder"}>
                          {budget || "Select budget"}
                        </div>
                      </div>
                      <ChevronDown className={`w-3.5 h-3.5 text-white/50 shrink-0 transition-transform duration-200 ${activeTab === "budget" ? "rotate-180 text-white" : ""}`} />
                    </div>
                    {activeTab === "budget" && (
                      <div className="absolute top-[110%] left-0 z-[100] dropdown-active shadow-2xl w-60 lg-glass-dropdown rounded-xl p-2">
                        <div className="flex justify-between items-center px-2 py-1 mb-1 border-b border-white/10">
                          <span className="text-xs font-semibold text-white/50">Budget</span>
                          {budget && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setBudget("");
                              }}
                              className="text-xs underline text-white hover:text-white/80 font-semibold transition-colors cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        {BUDGET_RANGE.map((range) => (
                          <button
                            key={range}
                            onClick={(e) => {
                              e.stopPropagation();
                              setBudget(range);
                              openNextAvailableTab("budget");
                            }}
                            className="w-full py-2 px-3 hover:bg-white/10 rounded-lg text-left text-sm font-semibold cursor-pointer text-white"
                          >
                            {range}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              <div className="pl-2 pr-1 flex items-center shrink-0">
                <Button
                  type="button"
                  variant="ghost"
                  size="md"
                  showIcon={false}
                  onClick={handleSearch}
                  loading={isSearching}
                  disabled={isSearching}
                  className="h-[48px] px-5 sm:px-6 rounded-full bg-fourth border-fourth text-white hover:bg-fourth/90 hover:border-fourth/90 font-bold text-xs sm:text-sm shadow-sm shadow-black/20 hover:shadow-md whitespace-nowrap"
                  aria-label={internalActiveType === "consult" ? "Search Consultants" : "Search Vehicles"}
                >
                  {!isSearching && <Search className="w-4 h-4 shrink-0" strokeWidth={2.5} />}
                  <span className="font-semibold tracking-tight">
                    {internalActiveType === "consult" ? "Search Consultants" : "Search Vehicles"}
                  </span>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* VEHICLE TOOLS & SERVICES (DESKTOP VERSION: SEPARATE SECTION BELOW FILTER CARD WITH MT-7) */}
        <div id="vehicle-tools-section" className="w-full mt-7 [@media(max-height:780px)]:mt-3.5 select-none relative z-10">
          <div className="flex items-center justify-between w-full mb-3.5 [@media(max-height:780px)]:mb-2 px-1">
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 transition-colors duration-300">
              <h3
                className={`text-lg sm:text-xl font-black font-primary tracking-tight ${isDarkBanner ? "text-white" : "text-slate-900"
                  }`}
              >
                Vehicle Tools &amp; Services
              </h3>
              <span
                className={`text-xs sm:text-sm font-semibold hidden sm:inline ${isDarkBanner ? "text-white/80" : "text-slate-700"
                  }`}
              >
                Quick and reliable checks for your vehicle, all in one place.
              </span>
            </div>
            <Link
              href="/vehicle-tools"
              className={`inline-flex items-center gap-1 group text-xs sm:text-sm font-semibold shrink-0 transition-colors ${isDarkBanner ? "text-white/90 hover:text-white" : "text-slate-800 hover:text-slate-950"
                }`}
            >
              <span>All tools</span>
              <ChevronRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* 6 Individual Squircle Service Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-3.5 w-full">
            <Link
              href="/vehicle-tools/e-challan-check"
              className="unified-glass-tool-card group flex items-center [&_span]:!text-slate-900 [&_svg]:!text-slate-900 gap-3 p-3 sm:p-3.5 rounded-2xl transition-all duration-200 cursor-pointer"
            >
              <img
                src="/echallan.svg"
                alt="E-Challan Check"
                className="w-8 h-8 shrink-0 object-contain"
              />
              <div className="flex flex-col leading-tight min-w-0">
                <span className="text-xs sm:text-sm font-bold text-white transition-colors">
                  E-Challan
                </span>
                <span className="text-xs sm:text-sm font-bold text-white/80 transition-colors">
                  Check
                </span>
              </div>
            </Link>

            <Link
              href="/vehicle-tools/rc-check"
              className="unified-glass-tool-card group flex items-center [&_span]:!text-slate-900 [&_svg]:!text-slate-900 gap-3 p-3 sm:p-3.5 rounded-2xl transition-all duration-200 cursor-pointer"
            >
              <img
                src="/rc.svg"
                alt="RC Details"
                className="w-8 h-8 shrink-0 object-contain"
              />
              <div className="flex flex-col leading-tight min-w-0">
                <span className="text-xs sm:text-sm font-bold text-white transition-colors">
                  RC
                </span>
                <span className="text-xs sm:text-sm font-bold text-white/80 transition-colors">
                  Details
                </span>
              </div>
            </Link>

            <Link
              href="/vehicle-tools/finance-check"
              className="unified-glass-tool-card group flex items-center [&_span]:!text-slate-900 [&_svg]:!text-slate-900 gap-3 p-3 sm:p-3.5 rounded-2xl transition-all duration-200 cursor-pointer"
            >
              <img
                src="/finance.svg"
                alt="Finance Check"
                className="w-8 h-8 shrink-0 object-contain"
              />
              <div className="flex flex-col leading-tight min-w-0">
                <span className="text-xs sm:text-sm font-bold text-white transition-colors">
                  Finance
                </span>
                <span className="text-xs sm:text-sm font-bold text-white/80 transition-colors">
                  Check
                </span>
              </div>
            </Link>

            <Link
              href="/vehicle-tools/insurance-check"
              className="unified-glass-tool-card group flex items-center [&_span]:!text-slate-900 [&_svg]:!text-slate-900 gap-3 p-3 sm:p-3.5 rounded-2xl transition-all duration-200 cursor-pointer"
            >
              <img
                src="/insurance.svg"
                alt="Insurance Check"
                className="w-8 h-8 shrink-0 object-contain"
              />
              <div className="flex flex-col leading-tight min-w-0">
                <span className="text-xs sm:text-sm font-bold text-white transition-colors">
                  Insurance
                </span>
                <span className="text-xs sm:text-sm font-bold text-white/80 transition-colors">
                  Check
                </span>
              </div>
            </Link>

            <Link
              href="/vehicle-tools/puc-fitness-check"
              className="unified-glass-tool-card group flex items-center [&_span]:!text-slate-900 [&_svg]:!text-slate-900 gap-3 p-3 sm:p-3.5 rounded-2xl transition-all duration-200 cursor-pointer"
            >
              <img
                src="/puc.svg"
                alt="PUC & Fitness"
                className="w-8 h-8 shrink-0 object-contain"
              />
              <div className="flex flex-col leading-tight min-w-0">
                <span className="text-xs sm:text-sm font-bold text-white transition-colors">
                  PUC &amp;
                </span>
                <span className="text-xs sm:text-sm font-bold text-white/80 transition-colors">
                  Fitness
                </span>
              </div>
            </Link>

            <Link
              href="/vehicle-tools/used-vehicle-valuation"
              className="unified-glass-tool-card group flex items-center [&_span]:!text-slate-900 [&_svg]:!text-slate-900 gap-3 p-3 sm:p-3.5 rounded-2xl transition-all duration-200 cursor-pointer"
            >
              <img
                src="/valuation.svg"
                alt="Vehicle Valuation"
                className="w-8 h-8 shrink-0 object-contain"
              />
              <div className="flex flex-col leading-tight min-w-0">
                <span className="text-xs sm:text-sm font-bold text-white transition-colors">
                  Vehicle
                </span>
                <span className="text-xs sm:text-sm font-bold text-white/80 transition-colors">
                  Valuation
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* MOBILE-ONLY SECTION (< lg): VEHICLE TOOLS ON TOP, SEARCH BAR ON BOTTOM */}
      <div className="lg:hidden w-full max-w-md mx-auto px-1 z-20">
        {/* MOBILE VEHICLE TOOLS BOTTOM SHEET */}
        {isClient && toolsSheetOpen &&
          createPortal(
            <div
              className="md:hidden fixed inset-0 z-[1200] flex items-end justify-center bg-black/50 backdrop-blur-sm animate-fade-in"
              onClick={() => setToolsSheetOpen(false)}
            >
              <div
                className="w-full max-w-md rounded-t-3xl bg-[#111111] border-t border-white/15 shadow-2xl p-5 pb-8"
                style={{ animation: "slideUpSheet 0.25s ease-out forwards" }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Drag Handle */}
                <div className="w-10 h-1.5 rounded-full bg-white/20 mx-auto mb-4" />

                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <LayoutGrid className="w-4 h-4 text-fourth" />
                    <h3 className="text-sm font-bold text-white">
                      Vehicle Tools &amp; Services
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setToolsSheetOpen(false)}
                    className="p-1.5 rounded-full bg-[#222] text-gray-400 hover:text-white transition-colors cursor-pointer"
                    aria-label="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* 3-Column, 2-Row Grid */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    {
                      href: "/vehicle-tools/e-challan-check",
                      icon: "/echallan.svg",
                      title: "E-Challan",
                      sub: "Check",
                      bg: "bg-blue-500/10 border-blue-500/20",
                    },
                    {
                      href: "/vehicle-tools/rc-check",
                      icon: "/rc.svg",
                      title: "RC",
                      sub: "Details",
                      bg: "bg-emerald-500/10 border-emerald-500/20",
                    },
                    {
                      href: "/vehicle-tools/finance-check",
                      icon: "/finance.svg",
                      title: "Finance",
                      sub: "Check",
                      bg: "bg-amber-500/10 border-amber-500/20",
                    },
                    {
                      href: "/vehicle-tools/insurance-check",
                      icon: "/insurance.svg",
                      title: "Insurance",
                      sub: "Check",
                      bg: "bg-purple-500/10 border-purple-500/20",
                    },
                    {
                      href: "/vehicle-tools/puc-fitness-check",
                      icon: "/puc.svg",
                      title: "PUC &",
                      sub: "Fitness",
                      bg: "bg-rose-500/10 border-rose-500/20",
                    },
                    {
                      href: "/vehicle-tools/used-vehicle-valuation",
                      icon: "/valuation.svg",
                      title: "Vehicle",
                      sub: "Valuation",
                      bg: "bg-cyan-500/10 border-cyan-500/20",
                    },
                  ].map((tool) => (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      onClick={() => setToolsSheetOpen(false)}
                      className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border ${tool.bg} active:scale-95 transition-transform text-center`}
                    >
                      <img
                        src={tool.icon}
                        alt={`${tool.title} ${tool.sub}`}
                        className="w-7 h-7 object-contain brightness-0 invert"
                      />
                      <div className="flex flex-col leading-tight">
                        <span className="text-[11px] font-bold text-white">
                          {tool.title}
                        </span>
                        <span className="text-[10px] font-medium text-gray-400">
                          {tool.sub}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
              <style>{`@keyframes slideUpSheet { from { transform: translateY(100%); } to { transform: translateY(0); } }`}</style>
            </div>,
            document.body,
          )}
      </div>

      {/* MOBILE FIXED FLOATING/MORPHING SEARCH BAR & MODAL (PORTALED TO BODY TO ESCAPE HERO STACKING CONTEXT) */}
      {isClient &&
        createPortal(
          <>
            <div
              ref={mobileTriggerRef}
              className={`lg:hidden fixed z-[1050] flex flex-col items-end gap-3 transition-all duration-300 ease-in-out ${isScrolled
                ? "bottom-4 right-4 w-[52px]"
                : "bottom-3.5 right-3 w-[calc(100%-1.5rem)] md:right-[calc(50%-14rem)] md:w-[28rem]"
                }`}
            >
              {/* Floating Vehicle Tools Button (visible when scrolled) */}
              <button
                type="button"
                onClick={() => setToolsSheetOpen(true)}
                aria-label="Vehicle Tools & Services"
                className={`w-[52px] h-[52px] rounded-full bg-fourth text-white shadow-lg shadow-fourth/30 flex items-center justify-center cursor-pointer transition-all duration-300 active:scale-95 ${isScrolled
                  ? "opacity-100 translate-y-0 pointer-events-auto"
                  : "opacity-0 translate-y-3 pointer-events-none h-0 overflow-hidden"
                  }`}
              >
                <LayoutGrid className="w-5 h-5" />
              </button>

              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  setMobileOpen(true);
                  setActiveTab("location");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    setMobileOpen(true);
                    setActiveTab("location");
                  }
                }}
                className={`relative flex items-center justify-between rounded-full transition-all duration-300 ease-in-out overflow-hidden cursor-pointer group ${isScrolled
                  ? "w-[52px] h-[52px] bg-fourth shadow-lg shadow-fourth/30 border-transparent p-0 justify-center"
                  : "w-full h-14 bg-white/30 backdrop-blur-[16px] backdrop-saturate-170 border border-white/55 shadow-[0_8px_24px_rgba(0,0,0,0.10),inset_0_1.5px_1px_rgba(255,255,255,0.70)] text-slate-900 [&_span]:!text-slate-900 pl-5 pr-2"
                  }`}
                aria-label="Search vehicles"
              >
                {/* Animated Placeholder Text: collapses width and fades out smoothly on scroll */}
                <div
                  className={`transition-all duration-500 ease-in-out overflow-hidden ${isScrolled
                    ? "max-w-0 opacity-0 pointer-events-none"
                    : "flex-1 min-w-0 max-w-[260px] opacity-100"
                    }`}
                >
                  <div className="h-[24px] overflow-hidden">
                    <div
                      className={`flex flex-col ${isTransitioning
                        ? "transition-transform duration-500 ease-in-out"
                        : ""
                        }`}
                      style={{
                        transform: `translateY(-${placeholderIdx * 24}px)`,
                      }}
                    >
                      {placeholderTexts.map((text, idx) => (
                        <span
                          key={idx}
                          className="h-[24px] flex items-center font-medium text-white text-sm sm:text-base tracking-wide whitespace-nowrap truncate"
                        >
                          {text}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Search Icon Container: only icon is bg-fourth, fills w-14 when scrolled */}
                <div
                  className={`flex items-center justify-center shrink-0 transition-all duration-500 ease-in-out ${isScrolled
                    ? "w-full h-full bg-transparent text-white"
                    : "w-10 h-10 rounded-full bg-fourth text-white shadow-md shadow-fourth/30 group-hover:scale-105"
                    }`}
                >
                  <Search size={isScrolled ? 22 : 18} className="text-white shrink-0" />
                </div>

                {/* Integrated Tools Button + Vertical Divider (visible when not scrolled) */}
                {!isScrolled && (
                  <div className="flex items-center shrink-0">
                    <div className="w-px h-7 bg-slate-900/15 mx-2" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setToolsSheetOpen(true);
                      }}
                      className="flex flex-col items-center justify-center px-2.5 py-1 rounded-full hover:bg-white/40 active:scale-95 transition-all cursor-pointer"
                      aria-label="Open Vehicle Tools & Services"
                    >
                      <LayoutGrid className="w-4 h-4 text-fourth" />
                      <span className="text-[10px] font-bold text-slate-900 leading-tight mt-0.5">
                        Tools
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* MOBILE FULLSCREEN DRAWER -> NOW A PROPER MODAL BOX */}
            <div
              className={`lg:hidden fixed inset-0 z-[9999] flex items-end sm:items-center justify-center transition-opacity duration-300 ${mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
            >
              {/* Backdrop for click-outside to close */}
              <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => {
                  setMobileOpen(false);
                  setActiveTab(null);
                }}
              />

              <div
                id="mobile-drawer"
                className={`relative w-full sm:w-[90%] max-w-md bg-[#111111] rounded-none sm:rounded-3xl flex flex-col transition-transform duration-300 ${mobileOpen ? "translate-y-0" : "translate-y-full sm:scale-95"} max-h-[100dvh] h-[100dvh] sm:max-h-[90vh] sm:h-[90vh] overflow-y-auto custom-scrollbar pb-6`}
              >
                {/* Header */}
                <div className="p-5 pb-1 flex justify-between items-start">
                  <div>
                    <h2 className="text-xl font-bold text-white tracking-tight">
                      {internalActiveType === "consult" ? "Search Consultants" : "Search Vehicles"}
                    </h2>
                    <p className="text-gray-400 text-sm mt-1">
                      {internalActiveType === "consult"
                        ? "Find trusted auto consultants near you"
                        : "Filter inventory and find vehicles instantly"}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      setActiveTab(null);
                    }}
                    className="p-2 bg-[#222] text-gray-400 hover:text-white cursor-pointer rounded-full transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Tab Switcher (Cars / Bikes / Consultant) */}
                <div className="flex px-5 mt-3 border-b border-[#222]">
                  <button
                    onClick={() => {
                      setHeroMainTab("cars");
                      setInternalActiveType("vehicle");
                      setVehicleType("4 Wheeler");
                      setActiveTab("location");
                    }}
                    className={`flex-1 pb-2.5 text-[14px] font-semibold flex flex-col items-center gap-1.5 transition-colors relative cursor-pointer ${heroMainTab === "cars" && internalActiveType === "vehicle" ? "text-white" : "text-gray-500 hover:text-gray-300"
                      }`}
                  >
                    <img
                      src="/bodytype.svg"
                      alt="Cars"
                      className={`w-5 h-5 object-contain brightness-0 invert transition-opacity ${heroMainTab === "cars" && internalActiveType === "vehicle" ? "opacity-100" : "opacity-50"}`}
                    />
                    Cars
                    {heroMainTab === "cars" && internalActiveType === "vehicle" && (
                      <div className="absolute bottom-0 left-1/4 right-1/4 h-[3px] bg-fourth rounded-t-full" />
                    )}
                  </button>

                  <button
                    onClick={() => {
                      setIsBrandsLoading(true);
                      setBrandOptions([]);
                      setHeroMainTab("bikes");
                      setInternalActiveType("vehicle");
                      setVehicleType("2 Wheeler");
                      setBodyType("");
                      setActiveTab("location");
                    }}
                    className={`flex-1 pb-2.5 text-[14px] font-semibold flex flex-col items-center gap-1.5 transition-colors relative cursor-pointer ${heroMainTab === "bikes" && internalActiveType === "vehicle" ? "text-white" : "text-gray-500 hover:text-gray-300"
                      }`}
                  >
                    <img
                      src="/bike.svg"
                      alt="Bikes"
                      className={`w-5 h-5 object-contain brightness-0 invert transition-opacity ${heroMainTab === "bikes" && internalActiveType === "vehicle" ? "opacity-100" : "opacity-50"}`}
                    />
                    Bikes
                    {heroMainTab === "bikes" && internalActiveType === "vehicle" && (
                      <div className="absolute bottom-0 left-1/4 right-1/4 h-[3px] bg-fourth rounded-t-full" />
                    )}
                  </button>

                  <button
                    onClick={() => {
                      setHeroMainTab("consult");
                      setInternalActiveType("consult");
                      setVehicleType("");
                      setActiveTab("location");
                    }}
                    className={`flex-1 pb-2.5 text-[14px] font-semibold flex flex-col items-center gap-1.5 transition-colors relative cursor-pointer ${internalActiveType === "consult" ? "text-white" : "text-gray-500 hover:text-gray-300"
                      }`}
                  >
                    <img
                      src="/consultant.svg"
                      alt="Consultant"
                      className={`w-5 h-5 object-contain brightness-0 invert transition-opacity ${internalActiveType === "consult" ? "opacity-100" : "opacity-50"}`}
                    />
                    Consultant
                    {internalActiveType === "consult" && (
                      <div className="absolute bottom-0 left-1/4 right-1/4 h-[3px] bg-fourth rounded-t-full" />
                    )}
                  </button>
                </div>

                {/* Popular Brands */}
                <div className="px-5 mt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Flame className="w-4 h-4 text-fourth" />
                    <span className="text-sm font-semibold text-white/90">
                      Popular Brands
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {isBrandsLoading ? (
                      Array.from({ length: 6 }).map((_, idx) => (
                        <div
                          key={`popular-skel-${idx}`}
                          className="flex flex-col items-center justify-center gap-1.5 px-1.5 py-2 bg-white/10 border border-white/10 rounded-xl animate-pulse"
                        >
                          <div className="h-7 w-10 rounded bg-white/15" />
                          <div className="h-2.5 w-12 rounded bg-white/15" />
                        </div>
                      ))
                    ) : (() => {
                      const displayBrands = (() => {
                        if (vehicleType === "4 Wheeler" && popularMakersList.length > 0) {
                          return popularMakersList.slice(0, 6);
                        }
                        const popularNames =
                          vehicleType === "4 Wheeler"
                            ? ["maruti", "hyundai", "tata", "mahindra", "toyota", "honda"]
                            : ["honda", "hero", "tvs", "bajaj", "yamaha", "royal enfield"];
                        const sourceBrands =
                          brandOptions.length > 0 ? brandOptions : apiBrandsList;
                        const popularBrands = sourceBrands.filter((b) => {
                          const makeName = b.makeName?.toLowerCase() || "";
                          if (makeName === "mahindra renault") return false;
                          return popularNames.some((name) => makeName.includes(name));
                        });
                        if (popularBrands.length < 6) {
                          const existingIds = new Set(popularBrands.map((b) => b.makeId));
                          const extra = sourceBrands.filter((b) => !existingIds.has(b.makeId));
                          return [...popularBrands, ...extra].slice(0, 6);
                        }
                        return popularBrands.slice(0, 6);
                      })();

                      return displayBrands.map((brand, idx) => (
                        <button
                          key={`popular-${idx}`}
                          onClick={() => {
                            saveSearchMutation.mutate(brand.makeName);
                            setLocalRecentSearches((prev) => {
                              const filtered = prev.filter(
                                (term) =>
                                  term.toLowerCase() !== brand.makeName.toLowerCase(),
                              );
                              return [brand.makeName, ...filtered].slice(0, 5);
                            });
                            setMobileOpen(false);
                            setActiveTab(null);
                            setVehicleSearchQuery("");
                            push(
                              `/search?brand=${encodeURIComponent(brand.makeName)}`,
                            );
                          }}
                          className="flex flex-col items-center justify-center gap-1 px-1.5 py-1.5 bg-white border border-white/20 hover:border-[#4da3ff] rounded-xl cursor-pointer transition-all shadow-sm group text-center"
                        >
                          {brand.logo ? (
                            <div className="h-7 w-10 flex items-center justify-center">
                              <img
                                src={brand.logo}
                                alt={brand.makeDisplay}
                                loading="lazy"
                                decoding="async"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                                className="max-h-full max-w-full object-contain"
                              />
                            </div>
                          ) : (
                            <div className="h-7 w-10 flex items-center justify-center text-[#121212]/60">
                              <Car className="w-3.5 h-3.5" />
                            </div>
                          )}
                          <span className="text-[10px] font-semibold text-[#121212] text-center leading-tight truncate w-full">
                            {brand.makeDisplay || brand.makeName}
                          </span>
                        </button>
                      ));
                    })()}
                  </div>
                </div>

                {/* Location */}
                <div className="px-5 mt-5">
                  <label className="block text-sm font-semibold text-white/90 mb-2">
                    Location
                  </label>
                  <CustomSelect
                    value={currentLocationValue}
                    options={locationOptions}
                    placeholder="Search Location"
                    variant="transparent"
                    onSearch={(val) => {
                      if (searchTimerRef.current)
                        clearTimeout(searchTimerRef.current);
                      setIsSearchingCities(true);
                      searchTimerRef.current = setTimeout(
                        () => searchCities(val),
                        350,
                      );
                    }}
                    onChange={handleLocationSelect}
                    isLoading={isSearchingCities}
                  />
                </div>

                {/* CONDITIONAL SECTIONS */}
                {internalActiveType === "consult" ? (
                  <>
                    {/* Vehicle Type (Only for Consultant tab) */}
                    <div className="px-5 mt-5">
                      <label className="block text-sm font-semibold text-white/90 mb-3">
                        Vehicle Type
                      </label>
                      <div className="grid grid-cols-2 gap-3.5">
                        {/* 2 Wheeler Card */}
                        <button
                          type="button"
                          onClick={() => {
                            setVehicleType((prev) => (prev === "2 Wheeler" ? "" : "2 Wheeler"));
                            setVehicleTypeError(false);
                            setFuelType("");
                            setBodyType("");
                          }}
                          className={`relative flex flex-col items-start p-4 rounded-2xl border text-left cursor-pointer transition-all duration-200 ${vehicleType === "2 Wheeler"
                            ? "border-blue-500 bg-blue-500/10 text-white"
                            : "border-neutral-800 bg-[#161616] text-gray-400 hover:text-white"
                            }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div
                              className={`p-2 rounded-xl flex items-center justify-center ${vehicleType === "2 Wheeler" ? "bg-blue-500/20 text-blue-500" : "bg-neutral-800 text-gray-400"}`}
                            >
                              <Bike className="w-5 h-5" />
                            </div>
                            <span
                              className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center transition-colors ${vehicleType === "2 Wheeler"
                                ? "border-blue-500 bg-blue-500"
                                : "border-neutral-700"
                                }`}
                            >
                              {vehicleType === "2 Wheeler" && (
                                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
                            </span>
                          </div>
                          <span className="text-[15px] font-bold mt-4 leading-tight">
                            2 Wheeler
                          </span>
                          <span className="text-[11px] text-gray-500 mt-1">
                            Bike • Scooter
                          </span>
                        </button>

                        {/* 4 Wheeler Card */}
                        <button
                          type="button"
                          onClick={() => {
                            setVehicleType((prev) => (prev === "4 Wheeler" ? "" : "4 Wheeler"));
                            setVehicleTypeError(false);
                            setFuelType("");
                            setBodyType("");
                          }}
                          className={`relative flex flex-col items-start p-4 rounded-2xl border text-left cursor-pointer transition-all duration-200 ${vehicleType === "4 Wheeler"
                            ? "border-blue-500 bg-blue-500/10 text-white"
                            : "border-neutral-800 bg-[#161616] text-gray-400 hover:text-white"
                            }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div
                              className={`p-2 rounded-xl flex items-center justify-center ${vehicleType === "4 Wheeler" ? "bg-blue-500/20 text-blue-500" : "bg-neutral-800 text-gray-400"}`}
                            >
                              <Car className="w-5 h-5" />
                            </div>
                            <span
                              className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center transition-colors ${vehicleType === "4 Wheeler"
                                ? "border-blue-500 bg-blue-500"
                                : "border-neutral-700"
                                }`}
                            >
                              {vehicleType === "4 Wheeler" && (
                                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
                            </span>
                          </div>
                          <span className="text-[15px] font-bold mt-4 leading-tight">
                            4 Wheeler
                          </span>
                          <span className="text-[11px] text-gray-500 mt-1">
                            Cars • SUVs • EV
                          </span>
                        </button>
                      </div>
                      {vehicleTypeError && (
                        <span className="text-xs text-red-500 font-medium mt-1.5 block">
                          * Please select a vehicle type
                        </span>
                      )}
                    </div>

                    {/* Consultant Price Range */}
                    <div className="px-5 mt-5">
                      <div className="flex justify-between items-center mb-3">
                        <label className="text-sm font-semibold text-white/90">
                          Price Range
                        </label>
                        <div className="flex gap-1.5 text-xs font-bold text-white bg-[#1A1A1A] border border-neutral-800 px-2.5 py-1 rounded-lg">
                          <span>₹{(consultMinPrice / 100000).toFixed(1)} L</span>
                          <span className="text-gray-500">-</span>
                          <span>₹{(consultMaxPrice / 100000).toFixed(1)} L</span>
                        </div>
                      </div>

                      <div className="p-4 bg-[#161616] border border-neutral-800/80 rounded-2xl">
                        <div className="relative h-6 flex items-center mt-1 cursor-pointer" onPointerDown={handleConsultTrackClick}>
                          <div
                            className="absolute w-full h-1.5 rounded-full"
                            style={{ background: getConsultTrackBackground() }}
                          />
                          <input
                            type="range"
                            min={MIN}
                            max={MAX}
                            step={50000}
                            value={consultMinPrice}
                            onChange={(e) =>
                              setConsultMinPrice(
                                Math.min(+e.target.value, consultMaxPrice - 50000),
                              )
                            }
                            className="dual-range z-30"
                          />
                          <input
                            type="range"
                            min={MIN}
                            max={MAX}
                            step={50000}
                            value={consultMaxPrice}
                            onChange={(e) =>
                              setConsultMaxPrice(
                                Math.max(+e.target.value, consultMinPrice + 50000),
                              )
                            }
                            className="dual-range z-40"
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-gray-500 font-semibold mt-1">
                          <span>₹{(MIN / 100000).toFixed(1)}L</span>
                          <span>₹{(MAX / 100000).toFixed(1)}L</span>
                        </div>
                      </div>
                    </div>

                    {/* Service */}
                    <div className="px-5 mt-5">
                      <label className="block text-sm font-semibold text-white/90 mb-2">
                        Service
                      </label>
                      <CustomSelect
                        value={service}
                        options={serviceOptions}
                        placeholder="Select Service"
                        variant="transparent"
                        onChange={(val) => setService(val)}
                      />
                    </div>

                    {/* Availability */}
                    <div className="px-5 mt-5">
                      <label className="block text-sm font-semibold text-white/90 mb-2">
                        Availability
                      </label>
                      <CustomSelect
                        value={availability}
                        options={AVAILABILITY_OPTIONS}
                        placeholder="Select Availability"
                        variant="transparent"
                        onChange={(val) => setAvailability(val)}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    {/* Body Type */}
                    <div className="px-5 mt-5">
                      <label className="block text-sm font-semibold text-white/90 mb-2">
                        Body Type
                      </label>
                      <CustomSelect
                        value={bodyType}
                        options={bodyTypeOptions}
                        placeholder={
                          vehicleType
                            ? "Select Body Type"
                            : "Select vehicle type first"
                        }
                        variant="transparent"
                        disabled={!vehicleType}
                        onChange={(val) => setBodyType(val)}
                      />
                    </div>

                    {/* Fuel Type */}
                    <div className="px-5 mt-5">
                      <label className="block text-sm font-semibold text-white/90 mb-3">
                        Fuel Type
                      </label>
                      <div className="grid grid-cols-4 gap-2.5">
                        {availableFuelTypes.map((fuel) => {
                          const isSelected = fuelType === fuel;
                          let Icon = Fuel;
                          if (fuel.toLowerCase() === "electric") {
                            Icon = Zap;
                          } else if (
                            fuel.toLowerCase() === "cng" ||
                            fuel.toLowerCase() === "lpg"
                          ) {
                            Icon = Flame;
                          } else if (fuel.toLowerCase() === "hybrid") {
                            Icon = Sparkles;
                          }

                          return (
                            <button
                              key={fuel}
                              type="button"
                              onClick={() => {
                                setFuelType(isSelected ? "" : fuel);
                              }}
                              className={`relative flex flex-col items-center justify-center p-3 rounded-2xl border text-center aspect-square cursor-pointer transition-all duration-200 ${isSelected
                                ? "border-blue-500 bg-blue-500/10 text-white"
                                : "border-neutral-800 bg-[#161616] text-gray-400 hover:text-white"
                                }`}
                            >
                              <div
                                className={`p-2 rounded-xl flex items-center justify-center mb-1.5 ${isSelected ? "bg-blue-500/20 text-blue-500" : "bg-neutral-900 border border-neutral-800 text-gray-400"}`}
                              >
                                <Icon className="w-4.5 h-4.5" />
                              </div>
                              <span className="text-[10px] font-bold mt-1 leading-tight text-gray-300">
                                {fuel}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Brand */}
                    <div className="px-5 mt-5">
                      <label className="block text-sm font-semibold text-white/90 mb-2">
                        Brand
                      </label>
                      <CustomSelect
                        value={brand}
                        options={brandOptionsList}
                        placeholder="Select Brand"
                        variant="transparent"
                        onChange={(val) => {
                          const b = brandOptions.find((opt) => opt.makeName === val);
                          setBrand(val);
                          setMakerId(b ? b.makeId : null);
                        }}
                      />
                    </div>

                    {/* Budget */}
                    <div className="px-5 mt-5">
                      <div className="flex justify-between items-center mb-3">
                        <label className="text-sm font-semibold text-white/90">
                          Budget
                        </label>
                        <div className="flex gap-1.5 text-xs font-bold text-white bg-[#1A1A1A] border border-neutral-800 px-2.5 py-1 rounded-lg">
                          <span>₹{(minPrice / 100000).toFixed(1)} L</span>
                          <span className="text-gray-500">-</span>
                          <span>₹{(maxPrice / 100000).toFixed(1)} L</span>
                        </div>
                      </div>

                      <div className="p-4 bg-[#161616] border border-neutral-800/80 rounded-2xl">
                        <div className="relative h-6 flex items-center mt-1 cursor-pointer" onPointerDown={handleTrackClick}>
                          <div
                            className="absolute w-full h-1.5 rounded-full"
                            style={{ background: getTrackBackground() }}
                          />
                          <input
                            type="range"
                            min={MIN}
                            max={MAX}
                            step={50000}
                            value={minPrice}
                            onChange={(e) =>
                              setMinPrice(Math.min(+e.target.value, maxPrice - 50000))
                            }
                            className="dual-range z-30"
                          />
                          <input
                            type="range"
                            min={MIN}
                            max={MAX}
                            step={50000}
                            value={maxPrice}
                            onChange={(e) =>
                              setMaxPrice(Math.max(+e.target.value, minPrice + 50000))
                            }
                            className="dual-range z-40"
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-gray-500 font-semibold mt-1">
                          <span>₹{(MIN / 100000).toFixed(1)}L</span>
                          <span>₹{(MAX / 100000).toFixed(1)}L</span>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Bottom Actions */}
                <div className="px-5 py-6 mt-6 border-t border-neutral-900 flex gap-3.5">
                  <button
                    onClick={() => {
                      setVehicleType("");
                      setFuelType("");
                      setBodyType("");
                      setBrand("");
                      setLocation("");
                      resetToPopularCities();
                      setBudget("");
                      setPriceRange("");
                      setMinPrice(50000);
                      setMaxPrice(2000000);
                      setConsultMinPrice(50000);
                      setConsultMaxPrice(2000000);
                      setService("");
                      setAvailability("");
                    }}
                    className="flex-1 py-3.5 border border-neutral-800 hover:bg-[#1A1A1A] rounded-full text-sm font-bold text-white transition-colors cursor-pointer flex items-center justify-center"
                  >
                    Reset All
                  </button>
                  <button
                    onClick={handleSearch}
                    disabled={isSearching}
                    className="flex-[2] bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-bold text-sm py-3.5 rounded-full flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
                  >
                    {isSearching ? (
                      <>
                        <Loader2 className="animate-spin" size={18} />
                        Searching...
                      </>
                    ) : (
                      <>
                        <Search size={18} />
                        {internalActiveType === "consult" ? "Search Consultants" : "Search Vehicles"}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
