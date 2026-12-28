import { useState, Suspense, useEffect, useRef } from "react";
import Head from "next/head";
import Layout from "@/components/layout/Layout";
import SearchHeader from "@/components/features/search/SearchHeader";
import SearchWithCard from "@/components/features/search/SearchWithCard";
import DownloadAppSection from "@/components/features/home/DownloadAppSection";
import Footer from "@/components/layout/Footer";
import FooterLink from "@/components/layout/FooterLink";
import dynamic from "next/dynamic";
import LazyMount from "@/components/ui/LazyMount";
import ScrollDownArrow from "@/components/ui/ScrollDownArrow";
import { MAKER_NAME_MAPPING } from "@/data/makers";
import { TWO_WHEELER_MAKERS } from "@/lib/searchIntent";
import { event } from "@/lib/fpixel";
import SearchLandingSeoContent from "@/components/features/search/SearchLandingSeoContent";
import SearchLandingVehicleLinks from "@/components/features/search/SearchLandingVehicleLinks";
import AdSenseAd from "@/components/common/AdSenseAd";
import {
  isSearchLandingAdEligible,
  MIN_ADSENSE_LISTINGS,
} from "@/lib/adsenseEligibility";
import fs from "fs";
import path from "path";
import {
  buildSearchLandingSeo,
  buildSearchLandingIntro,
  buildSearchLandingFaq,
  buildSearchLandingOrgSchema,
  buildSearchItemListSchema,
  resolveSearchSlugRedirect,
  extractTopModels,
  formatVehicleListingLine,
  MIN_INDEXABLE_LISTINGS,
  buildCityBuyingNotes,
  buildRelatedInventoryLinks,
} from "@/lib/searchLandingSeo";
import { resolveSlugQueryRedirect } from "@/lib/seo";
import { getClientType } from "@/lib/clientType";
import { getCdnImageUrl } from "@/lib/cdnImage";
import {
  pickPrimaryVehicleBucket,
  resolveDisplayTotalElements,
} from "@/lib/searchVehicleBucket";
import {
  findModelFamily,
  findModelFamilyBySlugSegment,
} from "@/data/modelFamilies";

const ReletedToSearch = dynamic(() =>
  import("@/components/features/search/ReletedToSearch"),
);
const AutoConsualt = dynamic(() =>
  import("@/components/features/search/AutoConsualt"),
);

function SlugSearchPage({
  seo,
  initialFilters,
  initialPromoBanners = [],
  initialIsPhone = false,
}) {
  const [pageResponse, setPageResponse] = useState({
    totalElements: seo?.totalCount ?? 0,
    totalPages: 0,
    currentPage: 1,
    currentElements: 0,
  });
  const [activeFilters, setActiveFilters] = useState([]);
  const [relatedVehicles, setRelatedVehicles] = useState([]);
  const [consultants, setConsultants] = useState([]);
  const [consultPayload, setConsultPayload] = useState(null);

  // Re-seed display count on slug navigation (client fetch will refine)
  useEffect(() => {
    setPageResponse({
      totalElements: seo?.totalCount ?? 0,
      totalPages: 0,
      currentPage: 1,
      currentElements: 0,
    });
  }, [seo?.canonical, seo?.totalCount]);

  const trackedSearchRef = useRef(null);
  const ogImage =
    seo?.ogImage || "https://www.reecomm.com/logo/logo1.webp";
  const ogImageAlt =
    seo?.ogImageAlt || seo?.title || "Used vehicles on Reecomm";

  useEffect(() => {
    const query =
      seo?.title ||
      initialFilters?.searchQuery ||
      initialFilters?.slug ||
      "Used Cars";
    if (query && trackedSearchRef.current !== query) {
      trackedSearchRef.current = query;
      event("Search", {
        search_string: query,
      });
    }
  }, [seo?.title, initialFilters]);

  return (
    <>
      <Head>
        <title>{seo?.title || "Used Cars | Reecomm"}</title>
        <meta
          name="description"
          content={
            seo?.description ||
            "Browse verified used vehicles for sale on Reecomm."
          }
        />
        {seo?.canonical && (
          <link key="canonical" rel="canonical" href={seo.canonical} />
        )}
        {seo?.noindex && (
          <meta name="robots" content="noindex, follow" />
        )}

        <meta key="og:type" property="og:type" content="website" />
        <meta property="og:site_name" content="Reecomm" />
        {seo?.canonical && <meta property="og:url" content={seo.canonical} />}
        <meta property="og:title" content={seo?.title || "Used Cars | Reecomm"} />
        <meta
          property="og:description"
          content={
            seo?.description ||
            "Browse verified used vehicles for sale on Reecomm."
          }
        />
        <meta key="og:image" property="og:image" content={ogImage} />
        {/* Width/height omitted — CDN detail preset (~1080w) or logo; avoid false 1200×630 claims */}
        <meta key="og:image:alt" property="og:image:alt" content={ogImageAlt} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@reecomm" />
        <meta
          name="twitter:title"
          content={seo?.title || "Used Cars | Reecomm"}
        />
        <meta
          name="twitter:description"
          content={
            seo?.description ||
            "Browse verified used vehicles for sale on Reecomm."
          }
        />
        <meta key="twitter:image" name="twitter:image" content={ogImage} />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: "https://www.reecomm.com",
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name:
                    initialFilters?.vehicleType === "two-wheelers"
                      ? "Used Bikes"
                      : "Used Cars",
                  item:
                    initialFilters?.vehicleType === "two-wheelers"
                      ? "https://www.reecomm.com/search/buy-used-two-wheelers"
                      : "https://www.reecomm.com/search/buy-used-cars",
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: seo?.h1 || seo?.title || "Search Results",
                  item:
                    seo?.canonical ||
                    (initialFilters?.vehicleType === "two-wheelers"
                      ? "https://www.reecomm.com/search/buy-used-two-wheelers"
                      : "https://www.reecomm.com/search/buy-used-cars"),
                },
              ],
            }),
          }}
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              buildSearchItemListSchema({
                title: seo?.title,
                description: seo?.description,
                canonical: seo?.canonical,
                vehicles: seo?.initialVehicles || [],
                totalCount: seo?.totalCount || 0,
                isTwoWheeler:
                  initialFilters?.vehicleType === "two-wheelers",
              })
            ),
          }}
        />

        {seo?.faqSchema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(seo.faqSchema),
            }}
          />
        )}

        {seo?.orgSchema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(seo.orgSchema),
            }}
          />
        )}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: "https://www.reecomm.com",
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Search",
                  item: "https://www.reecomm.com/search",
                },
                ...(seo?.canonical
                  ? [
                      {
                        "@type": "ListItem",
                        position: 3,
                        name: seo?.h1 || seo?.title || "Used Vehicles",
                        item: seo.canonical,
                      },
                    ]
                  : []),
              ],
            }),
          }}
        />
      </Head>
      <Suspense fallback={null}>
        <SearchContent
          seo={seo}
          initialFilters={initialFilters}
          initialPromoBanners={initialPromoBanners}
          initialIsPhone={initialIsPhone}
          pageResponse={pageResponse}
          setPageResponse={setPageResponse}
          activeFilters={activeFilters}
          setActiveFilters={setActiveFilters}
          relatedVehicles={relatedVehicles}
          setRelatedVehicles={setRelatedVehicles}
          consultants={consultants}
          setConsultants={setConsultants}
          consultPayload={consultPayload}
          setConsultPayload={setConsultPayload}
        />
      </Suspense>
    </>
  );
}

function SearchContent({
  seo,
  initialFilters,
  initialPromoBanners,
  initialIsPhone,
  pageResponse,
  setPageResponse,
  activeFilters,
  setActiveFilters,
  relatedVehicles,
  setRelatedVehicles,
  consultants,
  setConsultants,
  consultPayload,
  setConsultPayload,
}) {
  const [isLoading, setIsLoading] = useState(true);
  const [removeFilterHandler, setRemoveFilterHandler] = useState(null);
  const [clearAllHandler, setClearAllHandler] = useState(null);
  const [sortChangeHandler, setSortChangeHandler] = useState(null);
  const adsEnabled = isSearchLandingAdEligible({
    noindex: seo?.noindex,
    totalCount: seo?.totalCount,
    minListings: MIN_ADSENSE_LISTINGS,
  });

  return (
    <>
      <SearchHeader
        pageResponse={pageResponse}
        activeFilters={activeFilters}
        onRemoveFilter={removeFilterHandler}
        onClearAll={clearAllHandler}
        onSortChange={sortChangeHandler}
        seoH1={seo?.h1}
      />

      <Layout>
        <SearchWithCard
          initialFilters={initialFilters}
          initialPromoBanners={initialPromoBanners}
          initialIsPhone={initialIsPhone}
          onPageResponseChange={setPageResponse}
          onFilterChange={setActiveFilters}
          onRemoveFilterHandlerChange={setRemoveFilterHandler}
          onClearAllHandlerChange={setClearAllHandler}
          onSortChangeHandlerChange={setSortChangeHandler}
          onRelatedChange={setRelatedVehicles}
          onConsultChange={setConsultants}
          onConsultPayloadChange={setConsultPayload}
          onLoadingChange={setIsLoading}
          adsEnabled={adsEnabled}
        />
      </Layout>

      {pageResponse?.hasDirectVehicles && (
        <Layout>
          <LazyMount>
            <ReletedToSearch
              data={relatedVehicles}
              loading={isLoading}
              gridCols="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            />
          </LazyMount>
        </Layout>
      )}
      <Layout>
        <LazyMount>
          <AdSenseAd
            enabled={adsEnabled}
            slot={process.env.NEXT_PUBLIC_ADSENSE_SEARCH_CONSULTANTS_SLOT}
            format="horizontal"
            className="w-full mx-auto pt-0 pb-6 md:pb-8"
          />
          <AutoConsualt
            limit={4}
            data={consultants}
            filterPayload={consultPayload}
            loading={isLoading}
          />
        </LazyMount>
      </Layout>

      <AdSenseAd
        enabled={adsEnabled}
        slot={process.env.NEXT_PUBLIC_ADSENSE_SEARCH_BANNER_SLOT}
        className="container py-4 md:py-6"
      />

      <SearchLandingVehicleLinks
        vehicles={seo?.initialVehicles}
        cityName={initialFilters?.cityName}
        heading={
          initialFilters?.vehicleType === "two-wheelers"
            ? "Bikes available"
            : "Cars available"
        }
      />

      <SearchLandingSeoContent
        intro={seo?.intro}
        localNotes={seo?.localNotes}
        faqItems={seo?.faqItems}
        vehicles={seo?.initialVehicles}
        cityName={seo?.placeName || initialFilters?.cityName}
        relatedLinks={seo?.relatedPlaceLinks}
        relatedBlogLinks={seo?.relatedBlogLinks}
      />

      <DownloadAppSection />

      <FooterLink />
      <Footer />

      <ScrollDownArrow />
    </>
  );
}

function loadPlaceLinks(placeSlug, currentPath) {
  if (!placeSlug) return [];
  try {
    const file = path.join(process.cwd(), "public", "seo_place_links.json");
    const data = fs.existsSync(file)
      ? JSON.parse(fs.readFileSync(file, "utf8"))
      : {};
    const place = String(placeSlug).toLowerCase();
    const list = [...(data[place] || [])];

    const FOCUS_STOREFRONTS = {
      palanpur: {
        label: "Aabad Motors — Auto Consultant Palanpur",
        href: "/auto-consultant/aabadmotors",
      },
    };

    const priority = [
      {
        label: `Used cars in ${placeSlug}`,
        href: `/search/buy-used-cars-${place}`,
      },
      {
        label: `Used bikes in ${placeSlug}`,
        href: `/search/buy-used-two-wheelers-${place}`,
      },
    ];
    if (FOCUS_STOREFRONTS[place]) priority.push(FOCUS_STOREFRONTS[place]);

    for (const item of [...priority].reverse()) {
      if (!item?.href || item.href === currentPath) continue;
      if (list.some((x) => x.href === item.href)) continue;
      list.unshift(item);
    }

    return list
      .filter((item) => item?.href && item.href !== currentPath)
      .slice(0, 12);
  } catch {
    return [];
  }
}

function loadRelatedBlogLinks(slug, placeSlug) {
  try {
    const {
      relatedBlogLinksForPath,
      relatedBlogLinksForPlace,
    } = require("../../components/features/Blog/geoCalendarPosts");
    const pathLinks = relatedBlogLinksForPath(`/search/${slug}`);
    const placeLinks = relatedBlogLinksForPlace(placeSlug);
    const seen = new Set();
    return [...pathLinks, ...placeLinks].filter((item) => {
      if (!item?.href || seen.has(item.href)) return false;
      seen.add(item.href);
      return true;
    }).slice(0, 4);
  } catch {
    return [];
  }
}

async function fetchSearchPromoBanners(apiUrl, clientType) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);
  try {
    const res = await fetch(
      `${apiUrl}/users/profile/display-image?placement=SEARCH_PAGE&platform=WEB`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          "X-Client-Type": clientType || getClientType(),
        },
        signal: controller.signal,
      },
    );
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? json.data : [];
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function fetchLandingListings(apiUrl, filterPath, body, clientType, sortParams = {}) {
  const size = sortParams?.size || 10;
  let url = `${apiUrl}/vehicle/filter/${filterPath}?pageNo=1&size=${size}`;
  if (sortParams?.sortBy) {
    url += `&sortBy=${encodeURIComponent(sortParams.sortBy)}&direction=${encodeURIComponent(sortParams.direction || "desc")}`;
  }
  const listRes = await fetch(
    url,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-Client-Type": clientType || getClientType(),
      },
      body: JSON.stringify(body),
    },
  );
  if (!listRes.ok) return { totalCount: 0, initialVehicles: [] };
  const listJson = await listRes.json();
  const bucket = pickPrimaryVehicleBucket(listJson?.data || listJson);
  let rawList = bucket.vehicles;
  if (!rawList.length) {
    rawList =
      (Array.isArray(listJson?.data) ? listJson.data : null) ||
      (Array.isArray(listJson?.content) ? listJson.content : null) ||
      (Array.isArray(listJson?.vehicles) ? listJson.vehicles : null) ||
      [];
  }
  const totalCount = resolveDisplayTotalElements(
    bucket.pageResponse?.totalElements != null
      ? bucket.pageResponse
      : {
          totalElements:
            listJson?.pageResponse?.totalElements ||
            listJson?.totalElements ||
            0,
        },
    rawList,
  );
  const initialVehicles = Array.isArray(rawList)
    ? rawList.slice(0, 20).map((v) => ({
        id: v.id || null,
        yearOfMfg: v.yearOfMfg || v.year || null,
        makerName: v.makerName || v.makeName || null,
        modelName: v.modelName || null,
        variantName: v.variantName || null,
        slug: v.slug || null,
        price: v.price || null,
        fuelType: v.fuelType || null,
        ownership: v.ownership ?? v.ownerCount ?? v.numberOfOwners ?? null,
        transmissionType: v.transmissionType || null,
        thumbnailUrl:
          v.thumbnailUrl ||
          v.imageUrl ||
          v.vehicleImages?.[0]?.imageUrl ||
          null,
        consultantUsername:
          v.consultantUsername ||
          v.vehicleOwner?.username ||
          v.username ||
          null,
        consultantName:
          v.consultantName ||
          v.consultationName ||
          [v.vehicleOwner?.firstname || "", v.vehicleOwner?.lastname || ""]
            .join(" ")
            .trim() ||
          null,
        vehicleType: v.vehicleType || null,
        cityName: v.cityName || v.address?.city || null,
      }))
    : [];
  return { totalCount, initialVehicles };
}

// Phones only (tablets render the desktop sidebar at lg+).
const PHONE_UA_RE = /iPhone|iPod|Android.+Mobile|Windows Phone|IEMobile|Opera Mini/i;

export async function getServerSideProps(context) {
  const { params, query } = context;
  const clientType = getClientType(context?.req?.headers?.["user-agent"]);
  const slug = params?.slug;

  if (!slug || typeof slug !== "string") {
    return { notFound: true };
  }

  // ?cityName=Palanpur on slug hub → /search/buy-used-cars-palanpur (301)
  const querySlugRedirect = resolveSlugQueryRedirect(slug, query);
  if (querySlugRedirect && querySlugRedirect !== slug) {
    return {
      redirect: {
        destination: `/search/${querySlugRedirect}`,
        permanent: true,
      },
    };
  }

  // Keyword alias + misspelling redirects (bikes → two-wheelers, creta → hyundai-creta)
  const canonicalSlug = resolveSearchSlugRedirect(slug);
  if (canonicalSlug) {
    const qs = new URLSearchParams(query);
    qs.delete("slug");
    const q = qs.toString();
    return {
      redirect: {
        destination: `/search/${canonicalSlug}${q ? `?${q}` : ""}`,
        permanent: true,
      },
    };
  }

  if (!slug.startsWith("buy-used-")) {
    return { notFound: true };
  }

  let normalizedSlug = slug;
  let budgetFilter = null;

  if (slug.includes("-under-")) {
    const budgetMatch = slug.match(/-under-(\d+(?:\.\d+)?)-?(lakhs|lakh|k)/);
    if (budgetMatch) {
      let value = parseFloat(budgetMatch[1]);
      if (budgetMatch[2] === "k") {
        value = value / 100;
      }
      budgetFilter = `0-${value}`;
      normalizedSlug = slug.replace(
        /-under-\d+(?:\.\d+)?-?(?:lakhs|lakh|k)/,
        ""
      );
    }
  } else if (slug.match(/-(\d+(?:\.\d+)?)-to-(\d+(?:\.\d+)?)-lakhs/)) {
    // Mid-range budget: e.g. "-1-to-2-lakhs", "-2-to-3-lakhs"
    const budgetMatch = slug.match(/-(\d+(?:\.\d+)?)-to-(\d+(?:\.\d+)?)-lakhs/);
    if (budgetMatch) {
      budgetFilter = `${budgetMatch[1]}-${budgetMatch[2]}`;
      normalizedSlug = slug.replace(/-\d+(?:\.\d+)?-to-\d+(?:\.\d+)?-lakhs/, "");
    }
  } else if (slug.includes("-above-")) {
    const budgetMatch = slug.match(/-above-(\d+)-lakhs/);
    if (budgetMatch) {
      budgetFilter = `${budgetMatch[1]}-20`;
      normalizedSlug = slug.replace(/-above-\d+-lakhs/, "");
    }
  }


  const regex = /^buy-used-(?:(.+)-)?(cars|two-wheelers)(?:-(.+))?$/;
  const match = normalizedSlug.match(regex);

  if (!match) {
    return { notFound: true };
  }

  const detailsRaw = match[1] || "";
  const vehicleTypeParam = match[2];
  const city = match[3] || "";

  const initialFilters = {
    vehicleType: vehicleTypeParam,
  };

  if (budgetFilter) {
    initialFilters.budget = budgetFilter;
  }

  let fuelTypeFilter = "";
  let transmissionFilter = "";
  let bodyTypeFilter = "";
  let details = detailsRaw;

  if (detailsRaw.includes("petrol")) {
    fuelTypeFilter = "Petrol";
    details = details.replace(/petrol/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  } else if (detailsRaw.includes("diesel")) {
    fuelTypeFilter = "Diesel";
    details = details.replace(/diesel/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  } else if (detailsRaw.includes("cng")) {
    fuelTypeFilter = "CNG";
    details = details.replace(/cng/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  } else if (detailsRaw.includes("electric")) {
    fuelTypeFilter = "Electric";
    details = details.replace(/electric/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  }

  if (detailsRaw.includes("automatic")) {
    transmissionFilter = "Automatic";
    details = details.replace(/automatic/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  } else if (detailsRaw.includes("manual")) {
    transmissionFilter = "Manual";
    details = details.replace(/manual/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  }

  let bodyTypes = [];

  if (detailsRaw.includes("luxury-sedan") || detailsRaw.includes("sedan-luxury")) {
    bodyTypes.push("luxury sedan");
    details = details.replace(/luxury-sedan|sedan-luxury/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  } else if (detailsRaw.includes("luxury-suv") || detailsRaw.includes("suv-luxury")) {
    bodyTypes.push("luxury suv");
    details = details.replace(/luxury-suv|suv-luxury/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  }

  if (detailsRaw.includes("hatchback")) {
    bodyTypes.push("hatchback");
    details = details.replace(/hatchback/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  }
  if (detailsRaw.includes("sedan") && !bodyTypes.includes("luxury sedan")) {
    bodyTypes.push("sedan");
    details = details.replace(/sedan/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  }
  if (detailsRaw.includes("suv") && !bodyTypes.includes("luxury suv")) {
    bodyTypes.push("suv");
    details = details.replace(/suv/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  }
  if (detailsRaw.includes("muv")) {
    bodyTypes.push("muv");
    details = details.replace(/muv/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  }
  if (detailsRaw.includes("luxury") && !bodyTypes.includes("luxury suv") && !bodyTypes.includes("luxury sedan")) {
    bodyTypes.push("luxury");
    details = details.replace(/luxury/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  }
  
  if (bodyTypes.length > 0) {
    bodyTypeFilter = bodyTypes.join(",");
  } else if (detailsRaw.includes("commuter-bikes")) {
    bodyTypeFilter = "commuter_bikes";
    details = details.replace(/commuter-bikes/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  } else if (detailsRaw.includes("sports-bikes")) {
    bodyTypeFilter = "sports_bikes";
    details = details.replace(/sports-bikes/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  } else if (detailsRaw.includes("cruiser-retro")) {
    bodyTypeFilter = "cruiser_retro";
    details = details.replace(/cruiser-retro/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  } else if (detailsRaw.includes("adventure-touring")) {
    bodyTypeFilter = "adventure_touring";
    details = details.replace(/adventure-touring/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  } else if (detailsRaw.includes("electric-2w")) {
    bodyTypeFilter = "electric_2w";
    details = details.replace(/electric-2w/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  } else if (detailsRaw.includes("scooters") || detailsRaw.includes("scooter")) {
    // Match "scooters" first (longer match) to avoid leaving trailing "s"
    bodyTypeFilter = "scooter";
    details = details.replace(/scooters?/g, "").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  }

  if (fuelTypeFilter) {
    initialFilters.fuelType = fuelTypeFilter;
  }
  if (transmissionFilter) {
    initialFilters.transmission = transmissionFilter;
  }
  if (bodyTypeFilter) {
    initialFilters.bodyType = bodyTypeFilter;
  }

  const backendHost = (
    process.env.BACKEND_URL || "https://api.reecomm.online"
  ).replace(/\/$/, "");
  const apiUrl = `${backendHost}/api/v1/website`;
  const nodeApiUrl = (
    process.env.NEXT_PUBLIC_NODE_API_URL &&
    process.env.NEXT_PUBLIC_NODE_API_URL.startsWith("http")
      ? process.env.NEXT_PUBLIC_NODE_API_URL
      : `${backendHost}/api/v1/vehicle-lookup/lookup`
  ).replace(/\/$/, "");

  if (city) {
    const searchLocation = city.replace(/-/g, " ");
    initialFilters.cityName =
      searchLocation.charAt(0).toUpperCase() + searchLocation.slice(1);
    initialFilters.location = initialFilters.cityName;

    try {
      const cityRes = await fetch(
        `${apiUrl}/util/address/search-cities-states?searchText=${encodeURIComponent(searchLocation)}`,
        {
          headers: {
            "X-Client-Type": clientType,
          },
        }
      );
      if (cityRes.ok) {
        const cityJson = await cityRes.json();
        const locationLower = searchLocation.toLowerCase();
        // States like Delhi also have a city with the same name; the state hub wins.
        const foundState = cityJson?.data?.find(
          (c) => c.stateName?.toLowerCase() === locationLower
        );
        const foundCity = foundState
          ? null
          : cityJson?.data?.find(
              (c) => c.cityName?.toLowerCase() === locationLower
            );
        if (foundState) {
          initialFilters.stateId = foundState.stateId;
          initialFilters.stateName = foundState.stateName;
          initialFilters.location = foundState.stateName;
          initialFilters.cityName = "";
        } else if (foundCity) {
          initialFilters.cityId = foundCity.cityId;
          initialFilters.stateId = foundCity.stateId;
          initialFilters.cityName = foundCity.cityName;
          initialFilters.location = foundCity.cityName;
          if (foundCity.stateName) {
            initialFilters.stateName = foundCity.stateName;
          }
        }
      }
    } catch (e) {
      console.error("City/State resolution failed:", e);
    }
  }

  let brandName = "";
  let modelName = "";

  if (details) {
    const normalize = (s) => s.toLowerCase().replace(/[\s-]/g, "");
    const detailsNormalized = normalize(details);

    const isTwoWheeler = initialFilters.vehicleType === "two-wheelers";
    const candidateMakers = isTwoWheeler ? TWO_WHEELER_MAKERS : MAKER_NAME_MAPPING;
    const allMakers = candidateMakers;
    const brandEntries = Object.entries(candidateMakers).sort(
      (a, b) => b[1].length - a[1].length
    );
    const brandEntry = brandEntries.find(([, name]) => {
      const nameNorm = normalize(name);
      return (
        detailsNormalized === nameNorm ||
        detailsNormalized.startsWith(nameNorm)
      );
    });

    if (brandEntry) {
      const [id, name] = brandEntry;
      initialFilters.makerId = id;
      initialFilters.brandName = name;
      brandName = name;

      const nameNorm = normalize(name);
      if (detailsNormalized.length > nameNorm.length) {
        const slugPrefix = name.toLowerCase().replace(/\s+/g, "-");
        if (details.startsWith(slugPrefix + "-")) {
          modelName = details.slice(slugPrefix.length + 1);
        } else if (details.startsWith(slugPrefix)) {
          modelName = details.slice(slugPrefix.length);
        } else {
          modelName = details
            .replace(new RegExp(name.split(" ").join("|"), "gi"), "")
            .replace(/^-+|-+$/g, "");
        }

        let hasInvalidModelSegment = false;
        const matchedFamily =
          findModelFamilyBySlugSegment(details) ||
          findModelFamily(modelName) ||
          findModelFamily(details);

        if (matchedFamily && String(matchedFamily.makerId) === String(id)) {
          const familyModelIds = matchedFamily.models.map((m) => Number(m.modelId));
          const familyItems = matchedFamily.models.map((m) => ({
            value: String(m.modelId),
            label: m.modelName,
            makerId: String(id),
          }));
          const familyNamesMap = {};
          matchedFamily.models.forEach((m) => {
            familyNamesMap[String(m.modelId)] = m.modelName;
          });

          // Also check API dynamically to pick up any additional models in this family
          try {
            const bodyTypeParam =
              initialFilters.vehicleType === "two-wheelers" ? "TWO_WHEELER" : "";
            const rawModelName = modelName.replace(/-/g, " ");
            const modelRes = await fetch(
              `${nodeApiUrl}/search/models?search=${encodeURIComponent(rawModelName)}&makerId=${id}&bodyType=${bodyTypeParam}`,
              {
                headers: {
                  "X-Client-Type": clientType,
                },
              }
            );
            if (modelRes.ok) {
              const modelJson = await modelRes.json();
              if (Array.isArray(modelJson?.data)) {
                modelJson.data.forEach((m) => {
                  const mId = m.modelId || m.model_id;
                  const mName = m.modelName || m.modelDisplayName || m.model_name;
                  if (mId && mName) {
                    const normM = normalize(mName);
                    const normFamily = normalize(matchedFamily.key);
                    if (normM.includes(normFamily) || normFamily.includes(normM)) {
                      familyNamesMap[String(mId)] = mName;
                      if (!familyModelIds.includes(Number(mId))) {
                        familyModelIds.push(Number(mId));
                        familyItems.push({
                          value: String(mId),
                          label: mName,
                          makerId: String(id),
                        });
                      }
                    }
                  }
                });
              }
            }
          } catch (e) {
            console.warn("Dynamic family model lookup failed, using config:", e);
          }

          initialFilters.modelId = familyModelIds.join(",");
          initialFilters.modelIds = familyModelIds;
          initialFilters.model = matchedFamily.familyName;
          initialFilters.modelFamily = matchedFamily.key;
          initialFilters.modelItems = familyItems;
          initialFilters.modelNamesMap = familyNamesMap;
          modelName = matchedFamily.familyName;
        } else if (modelName) {
          const rawModelName = modelName.replace(/-/g, " ");
          try {
            const bodyTypeParam =
              initialFilters.vehicleType === "two-wheelers" ? "TWO_WHEELER" : "";
            const modelRes = await fetch(
              `${nodeApiUrl}/search/models?search=${encodeURIComponent(rawModelName)}&makerId=${id}&bodyType=${bodyTypeParam}`,
              {
                headers: {
                  "X-Client-Type": clientType,
                },
              }
            );
            if (modelRes.ok) {
              const modelJson = await modelRes.json();
              const foundModel = modelJson?.data?.find((m) => {
                const n =
                  m.modelName || m.modelDisplayName || m.model_name || "";
                return (
                  normalize(n) === normalize(rawModelName) ||
                  n.toLowerCase().replace(/[\s-]/g, "") ===
                  rawModelName.toLowerCase().replace(/[\s-]/g, "")
                );
              });
              if (foundModel) {
                initialFilters.modelId =
                  foundModel.modelId || foundModel.model_id;
                initialFilters.model =
                  foundModel.modelName ||
                  foundModel.modelDisplayName ||
                  foundModel.model_name;
                modelName = initialFilters.model;
              } else {
                hasInvalidModelSegment = true;
                modelName = "";
                initialFilters.model = "";
              }
            } else {
              hasInvalidModelSegment = true;
              modelName = "";
              initialFilters.model = "";
            }
          } catch (e) {
            console.error("Model resolution failed:", e);
            hasInvalidModelSegment = true;
            modelName = "";
            initialFilters.model = "";
          }
        }

        if (hasInvalidModelSegment) {
          const canonicalBrandSlug = slugPrefix
            ? `buy-used-${slugPrefix}-cars`
            : "buy-used-cars";
          return {
            redirect: {
              destination: `/search/${canonicalBrandSlug}`,
              permanent: false,
            },
          };
        }
      }
    } else {
      const matchedFamily = findModelFamily(details);
      if (matchedFamily) {
        const familyModelIds = matchedFamily.models.map((m) => Number(m.modelId));
        const familyItems = matchedFamily.models.map((m) => ({
          value: String(m.modelId),
          label: m.modelName,
          makerId: String(matchedFamily.makerId),
        }));
        const familyNamesMap = {};
        matchedFamily.models.forEach((m) => {
          familyNamesMap[String(m.modelId)] = m.modelName;
        });

        initialFilters.makerId = matchedFamily.makerId;
        initialFilters.brandName = matchedFamily.brandName;
        brandName = matchedFamily.brandName;
        initialFilters.modelId = familyModelIds.join(",");
        initialFilters.modelIds = familyModelIds;
        initialFilters.model = matchedFamily.familyName;
        initialFilters.modelFamily = matchedFamily.key;
        initialFilters.modelItems = familyItems;
        initialFilters.modelNamesMap = familyNamesMap;
        modelName = matchedFamily.familyName;
      } else {
        const rawModelName = details.replace(/-/g, " ");
        try {
          const bodyTypeParam =
            initialFilters.vehicleType === "two-wheelers" ? "TWO_WHEELER" : "";
          const modelRes = await fetch(
            `${nodeApiUrl}/search/models?search=${encodeURIComponent(rawModelName)}&bodyType=${bodyTypeParam}`,
            {
              headers: {
                "X-Client-Type": clientType,
              },
            }
          );
          if (modelRes.ok) {
            const modelJson = await modelRes.json();
            const foundModel = modelJson?.data?.find((m) => {
              const n =
                m.modelName || m.modelDisplayName || m.model_name || "";
              return (
                normalize(n) === normalize(rawModelName)
              );
            });
            if (foundModel) {
              initialFilters.modelId =
                foundModel.modelId || foundModel.model_id;
              initialFilters.model =
                foundModel.modelName ||
                foundModel.modelDisplayName ||
                foundModel.model_name;
              modelName = initialFilters.model;
              const mId = foundModel.makerId || foundModel.maker_id;
              if (mId) {
                initialFilters.makerId = mId;
                if (allMakers[mId]) {
                  initialFilters.brandName = allMakers[mId];
                  brandName = allMakers[mId];
                }
              }
            }
          }
        } catch (e) {
          console.error("Model resolution failed:", e);
        }
      }
    }
  }

  // Canonical SEO redirect: If details was provided but matched neither brand, model, city, body type, fuel, nor transmission,
  // redirect to the canonical listing page to prevent indexing thin/0-result pages.
  if (details && !brandName && !modelName && !bodyTypeFilter && !fuelTypeFilter && !transmissionFilter && !city) {
    return {
      redirect: {
        destination:
          vehicleTypeParam === "two-wheelers"
            ? "/search/buy-used-two-wheelers"
            : "/search/buy-used-cars",
        permanent: false,
      },
    };
  }

  let budgetPart = "";
  if (budgetFilter) {
    const [min, max] = budgetFilter.split("-");
    if (min === "0") {
      budgetPart = ` under ${max} Lakh`;
    } else {
      budgetPart = ` above ${min} Lakh`;
    }
  }

  // SEO inventory must stay city-true. Nearby/state stock is UI-only via client
  // related rails — never used for title / intro / FAQ / ItemList counts.
  let totalCount = 0;
  let initialVehicles = [];
  let inventoryMinPrice = null;
  let seoPlaceName = initialFilters.cityName || initialFilters.location || "";
  try {
    const isTwo = vehicleTypeParam === "two-wheelers";
    const filterPath = isTwo ? "two-wheeler" : "four-wheeler";
    const body = { avxInspected: false };
    if (initialFilters.cityId) body.cityId = Number(initialFilters.cityId);
    if (initialFilters.stateId) body.stateId = Number(initialFilters.stateId);
    if (initialFilters.modelIds && Array.isArray(initialFilters.modelIds) && initialFilters.modelIds.length > 0) {
      body.modelIds = initialFilters.modelIds.map(Number);
    } else if (initialFilters.modelId) {
      body.modelIds = String(initialFilters.modelId)
        .split(",")
        .map(Number)
        .filter((n) => !isNaN(n) && n > 0);
    } else if (initialFilters.makerId) {
      body.makerIds = [Number(initialFilters.makerId)];
    }
    if (initialFilters.category || initialFilters.vehicleTag) {
      body.vehicleTag = String(initialFilters.category || initialFilters.vehicleTag);
    }
    if (fuelTypeFilter) {
      body.fuelTypes = [String(fuelTypeFilter).toUpperCase()];
    }
    if (transmissionFilter) {
      body.transmissionTypes = [String(transmissionFilter).toUpperCase()];
    }
    if (bodyTypeFilter) {
      body.vehicleSubTypes = String(bodyTypeFilter)
        .split(",")
        .map((b) => b.trim().toUpperCase())
        .filter(Boolean);
    }
    if (budgetFilter) {
      const [minLakh, maxLakh] = budgetFilter.split("-").map(Number);
      if (!Number.isNaN(minLakh) && minLakh > 0) {
        body.minPrice = minLakh * 100000;
      }
      if (!Number.isNaN(maxLakh) && maxLakh < 200) {
        body.maxPrice = maxLakh * 100000;
      } else if (!Number.isNaN(maxLakh) && minLakh === 0) {
        body.maxPrice = maxLakh * 100000;
      }
    }

    if (query?.sortBy) {
      initialFilters.sortBy = String(query.sortBy);
      initialFilters.direction = String(query.direction || "desc");
    }

    const sortParams = query?.sortBy ? { sortBy: query.sortBy, direction: query.direction } : {};
    const [listed, cheapest] = await Promise.all([
      fetchLandingListings(apiUrl, filterPath, body, clientType, sortParams),
      fetchLandingListings(apiUrl, filterPath, body, clientType, {
        sortBy: "price",
        direction: "asc",
        size: 1,
      }).catch(() => ({ initialVehicles: [] })),
    ]);
    totalCount = listed.totalCount;
    initialVehicles = listed.initialVehicles;
    const cheapestPrice = Number(cheapest?.initialVehicles?.[0]?.price);
    if (Number.isFinite(cheapestPrice) && cheapestPrice > 0) {
      inventoryMinPrice = cheapestPrice;
    }

    // Do NOT replace SEO inventory with state-widened listings when the city
    // is empty. SearchWithCard still shows similar/related rails for UX.
  } catch (e) {
    console.error("Search count resolution failed:", e);
  }

  const vehicleWord =
    initialFilters.vehicleType === "two-wheelers" ? "Two Wheelers" : "Cars";
  const formattedBodyType = bodyTypeFilter
    ? String(bodyTypeFilter)
        .split(",")[0]
        .trim()
        .replace(/\b\w/g, (c) => c.toUpperCase())
    : "";
  const typePart = [fuelTypeFilter, transmissionFilter, formattedBodyType]
    .filter(Boolean)
    .join(" ");

  const isHub =
    !details &&
    !city &&
    !budgetFilter &&
    !fuelTypeFilter &&
    !transmissionFilter &&
    !bodyTypeFilter;

  const resolvedModel =
    initialFilters.model ||
    (modelName ? modelName.replace(/-/g, " ") : "");
  const resolvedCity = seoPlaceName || initialFilters.cityName || "";
  const topModels = extractTopModels(initialVehicles);
  const hasPlaceIntent = Boolean(city || resolvedCity);
  const hasBrandOrModelIntent = Boolean(
    brandName ||
      resolvedModel ||
      details ||
      initialFilters.makerId ||
      initialFilters.modelId
  );

  const prices = (initialVehicles || [])
    .map((v) => Number(v?.price))
    .filter((n) => Number.isFinite(n) && n > 0);
  const minPrice =
    inventoryMinPrice ?? (prices.length ? Math.min(...prices) : null);

  const seoBuilt = buildSearchLandingSeo({
    brand: brandName,
    model: resolvedModel,
    city: resolvedCity,
    vehicleWord,
    typePart,
    budgetPart,
    totalCount,
    isHub,
    topModels,
    sampleVehicles: initialVehicles,
    minPrice,
  });

  const intro = buildSearchLandingIntro({
    brand: brandName,
    model: resolvedModel,
    city: resolvedCity,
    vehicleWord,
    budgetPart,
    totalCount,
    isHub,
    sampleVehicles: initialVehicles,
  });

  const { items: faqItems, schema: faqSchema } = buildSearchLandingFaq({
    brand: brandName,
    model: resolvedModel,
    city: resolvedCity,
    vehicleWord,
    isHub,
    sampleVehicles: initialVehicles,
    totalCount,
  });

  const isTwoWheelerLanding = vehicleWord === "Two Wheelers";
  const localNotes =
    resolvedCity && totalCount >= MIN_INDEXABLE_LISTINGS
      ? buildCityBuyingNotes(resolvedCity, {
          isTwoWheeler: isTwoWheelerLanding,
          brand: brandName,
          model: resolvedModel,
          topModels,
        })
      : null;

  const orgSchema = buildSearchLandingOrgSchema({
    city: resolvedCity,
    brand: brandName,
    model: resolvedModel,
    canonical: `https://www.reecomm.com/search/${slug}`,
  });

  // National hubs stay indexable; place / brand×city / model×city need local stock.
  // Thin or empty place landings stay noindex so they cannot steal money-hub rankings.
  const noindex =
    !isHub &&
    (totalCount < MIN_INDEXABLE_LISTINGS ||
      (hasPlaceIntent && totalCount < 1) ||
      (hasPlaceIntent &&
        hasBrandOrModelIntent &&
        totalCount < MIN_INDEXABLE_LISTINGS));
  const firstWithImage = initialVehicles.find(
    (v) => v?.thumbnailUrl || v?.imageUrl
  );
  const firstVehicleRaw =
    firstWithImage?.thumbnailUrl || firstWithImage?.imageUrl || null;
  // Larger OG asset for social / SERP thumbs (detail ~1080w vs card 400w)
  let firstVehicleImage = firstVehicleRaw
    ? getCdnImageUrl(firstVehicleRaw, { preset: "detail" }) || firstVehicleRaw
    : null;
  if (firstVehicleImage && firstVehicleImage.startsWith("/")) {
    firstVehicleImage = `https://www.reecomm.com${firstVehicleImage}`;
  }
  const listingAltBase = firstWithImage
    ? formatVehicleListingLine(firstWithImage)
    : "";
  const ogImageAlt = firstWithImage
    ? `${listingAltBase}${resolvedCity ? ` in ${resolvedCity}` : ""} | Reecomm`
    : `${seoBuilt.title}${seoBuilt.title?.includes("Reecomm") ? "" : " | Reecomm"}`;

  const placeLinks = loadPlaceLinks(city, `/search/${slug}`);
  const relatedPlaceLinks = buildRelatedInventoryLinks({
    brand: brandName,
    model: resolvedModel,
    city: resolvedCity,
    isTwoWheeler: isTwoWheelerLanding,
    placeLinks,
    currentPath: `/search/${slug}`,
    max: 12,
  });

  const initialPromoBanners = await fetchSearchPromoBanners(apiUrl, clientType);

  return {
    props: {
      seo: {
        title: seoBuilt.title,
        description: seoBuilt.description,
        h1: seoBuilt.h1,
        canonical: `https://www.reecomm.com/search/${slug}`,
        noindex,
        intro,
        localNotes,
        faqItems,
        faqSchema,
        orgSchema,
        initialVehicles,
        totalCount,
        minPrice,
        placeName: resolvedCity,
        relatedPlaceLinks,
        relatedBlogLinks: loadRelatedBlogLinks(slug, city),
        ogImage: firstVehicleImage || "https://www.reecomm.com/logo/logo1.webp",
        ogImageAlt,
        adEligible: isSearchLandingAdEligible({
          noindex,
          totalCount,
          minListings: MIN_ADSENSE_LISTINGS,
        }),
      },
      initialFilters,
      initialPromoBanners,
      initialIsPhone: PHONE_UA_RE.test(
        context?.req?.headers?.["user-agent"] || "",
      ),
    },
  };
}

SlugSearchPage.fullWidth = true;
export default SlugSearchPage;
