"use client";

import { ChevronRight, Star, ExternalLink, Share2, Handshake } from "lucide-react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useCompareStore } from "@/stores/useCompareStore";
import Button from "@/components/ui/button";
import SharePopup from "@/components/ui/SharePopup";

export default function VehicleHeader({ vehicle, vehicleSummary, isTierActive = true }) {
  const searchParams = useSearchParams();
  const source = searchParams.get("source"); // "home" | "search" | undefined

  // Global Comparison Store
  const { openCompare, setSelectedVehicle } = useCompareStore();

  // Sync vehicle with store when viewing details
  useEffect(() => {
    if (vehicle) {
      setSelectedVehicle(vehicle);
    }
  }, [vehicle, setSelectedVehicle]);

  const [isShareOpen, setIsShareOpen] = useState(false);
  const [currentUrl, setCurrentUrl] = useState("");

  useEffect(() => {
    setCurrentUrl(typeof window !== "undefined" ? window.location.href : "");
  }, []);

  const vehicleNameBase =
    [vehicle?.makerName, vehicle?.modelName, vehicle?.variantName]
      .filter(Boolean)
      .join(" ") || "Vehicle";

  // city / state — prefer summary (CONSULTATION) then fall back to vehicleAddress (USER_SELLER)
  const cityName = (
    vehicleSummary?.address?.city ||
    vehicle?.vehicleAddress?.city ||
    vehicle?.cityName ||
    vehicle?.address?.city ||
    ""
  )
    .split(",")[0]
    .trim();
  const stateName =
    vehicleSummary?.address?.state || vehicle?.vehicleAddress?.state;
  const cityId =
    vehicleSummary?.address?.cityId || vehicle?.vehicleAddress?.cityId;
  const stateId =
    vehicleSummary?.address?.stateId || vehicle?.vehicleAddress?.stateId;

  const rawPrice = Number(vehicle?.price) || 0;
  const rawDisplayPrice = vehicle?.displayPrice ? Number(vehicle?.displayPrice) : null;
  const discountPercent = (() => {
    if (!rawPrice || !rawDisplayPrice) return null;
    const max = Math.max(rawPrice, rawDisplayPrice);
    const min = Math.min(rawPrice, rawDisplayPrice);
    if (max === min) return null;
    return Math.round(((max - min) / max) * 100);
  })();

  const isTwoWheeler =
    String(vehicle?.vehicleType || "").toUpperCase().includes("TWO") ||
    /BIKE|SCOOTER/.test(String(vehicle?.vehicleSubType || "").toUpperCase()) ||
    String(vehicle?.vehicleSubType || "").toUpperCase() === "CRUISER_AND_RETRO";
  const kindSlug = isTwoWheeler ? "two-wheelers" : "cars";
  const kindLabel = isTwoWheeler ? "Two Wheelers" : "Cars";
  const brandSlug = String(vehicle?.makerName || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]/g, "");
  const citySlug = cityName
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]/g, "");

  // SEO hub URLs (brand × city landings) — preferred over /search?query
  const brandHubUrl = brandSlug
    ? `/search/buy-used-${brandSlug}-${kindSlug}`
    : `/search/buy-used-${kindSlug}`;
  const brandCityHubUrl =
    brandSlug && citySlug
      ? `/search/buy-used-${brandSlug}-${kindSlug}-${citySlug}`
      : brandHubUrl;
  const cityHubUrl = citySlug
    ? `/search/buy-used-${kindSlug}-${citySlug}`
    : `/search/buy-used-${kindSlug}`;

  // Fallback query-string search (legacy source=search)
  const searchQueryParams = new URLSearchParams();
  if (vehicle?.makerId || vehicle?.makeId)
    searchQueryParams.set("makerId", vehicle.makerId || vehicle.makeId);
  if (vehicle?.makerName) searchQueryParams.set("brand", vehicle.makerName);
  if (stateId) searchQueryParams.set("stateId", stateId);
  if (cityId) searchQueryParams.set("cityId", cityId);
  if (stateName) searchQueryParams.set("stateName", stateName);
  if (cityName) searchQueryParams.set("cityName", cityName);
  const searchUrl = `/search?${searchQueryParams.toString()}`;

  return (
    <header className="-mx-4 sm:mx-0 mt-4 sm:mt-0 pt-5 pb-3 sm:pt-4 sm:pb-4 mb-4 sm:mb-0 bg-[linear-gradient(90deg,#313131_0%,#1a1919_45%,#000000_100%)] flex flex-col gap-1.5 shadow-sm">
      {/* Breadcrumb: Home → Brand hub → Brand×City hub → vehicle */}
      <nav className="text-[10px] sm:text-xs text-third flex items-center gap-1.5 flex-wrap px-4 sm:px-0">
        <Link
          prefetch={false}
          href="/"
          className="hover:text-white transition-colors duration-200 cursor-pointer uppercase tracking-wide shrink-0"
        >
          Home
        </Link>

        <ChevronRight size={14} className="shrink-0 opacity-60" />
        <Link
          prefetch={false}
          href={`/search/buy-used-${kindSlug}`}
          className="hover:text-white transition-colors duration-200 cursor-pointer uppercase tracking-wide shrink-0"
        >
          Used {kindLabel}
        </Link>

        {vehicle?.makerName && (
          <>
            <ChevronRight size={14} className="shrink-0 opacity-60" />
            <Link
              prefetch={false}
              href={brandHubUrl}
              className="hover:text-white transition-colors duration-200 cursor-pointer uppercase tracking-wide shrink-0"
            >
              {vehicle.makerName}
            </Link>
          </>
        )}

        {vehicle?.makerName && cityName && (
          <>
            <ChevronRight size={14} className="shrink-0 opacity-60" />
            <Link
              prefetch={false}
              href={brandCityHubUrl}
              className="hover:text-white transition-colors duration-200 cursor-pointer uppercase tracking-wide shrink-0"
            >
              {cityName}
            </Link>
          </>
        )}

        {source === "search" && !vehicle?.makerName && (
          <>
            <ChevronRight size={14} className="shrink-0 opacity-60" />
            <Link
              prefetch={false}
              href={searchUrl}
              className="hover:text-white transition-colors duration-200 cursor-pointer uppercase tracking-wide shrink-0"
            >
              Search
            </Link>
          </>
        )}

        <ChevronRight size={14} className="shrink-0 opacity-60" />
        <span className="text-white font-medium uppercase tracking-wide inline-flex items-center gap-1 flex-wrap min-w-0">
          <span>{vehicleNameBase}</span>
          {cityName && !brandSlug && (
            <span className="inline-flex items-center gap-1">
              <span className="lowercase text-third font-normal">in</span>
              <Link
                prefetch={false}
                href={cityHubUrl}
                className="hover:text-white transition-colors duration-200 cursor-pointer underline decoration-white/30 hover:decoration-white/80 underline-offset-2"
              >
                {cityName}
              </Link>
            </span>
          )}
        </span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-1 px-4 sm:px-0">
        {/* LEFT SIDE: Title & Rating */}
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <div className="flex items-start justify-between gap-3 w-full">
            <h1 className="text-xl sm:text-2xl 3xl:text-3xl font-bold leading-tight text-white tracking-wide uppercase flex-1 min-w-0">
              {[
                vehicle?.makerName,
                vehicle?.modelName,
                vehicle?.variantName,
                vehicle?.yearOfMfg,
              ]
                .filter(Boolean)
                .join(" ") || "-"}
            </h1>
            {/* Mobile Share */}
            <button
              onClick={isTierActive ? () => setIsShareOpen(true) : undefined}
              disabled={!isTierActive}
              title={!isTierActive ? "Unavailable" : "Share Vehicle"}
              className={`sm:hidden flex h-9 w-9 items-center justify-center rounded-full transition-all shrink-0 border shadow-sm mt-0.5 ${!isTierActive
                  ? "!bg-white/5 !text-white/40 !border-white/10 cursor-not-allowed opacity-50 pointer-events-none"
                  : "bg-primary/20 text-primary hover:bg-primary/30 active:scale-95 cursor-pointer border-primary/20"
                }`}
              aria-label="Share Vehicle"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>

          {/* Badges (Rating + Sold + Negotiable) */}
          {(vehicle?.inspectionStatus === "AVX_INSPECTED" || vehicle?.avxInspectionRating || vehicle?.isVehicleSold || vehicle?.isNegotiable) && (
            <div className="flex flex-wrap items-center gap-2.5 mt-0.5">
              {/* 1. Rating */}
              {vehicle?.inspectionStatus === "AVX_INSPECTED" ? (
                <div className="flex items-center gap-2 bg-white/5 px-2 py-1 rounded border border-white/10 w-fit">
                  <span className="text-xs text-third font-medium">
                    Reecomm Inspection Rating:
                  </span>
                  <div className="relative w-12 h-5 shrink-0">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12">
                      <Image
                        src="/inspection_vector.svg"
                        alt="Reecomm Inspected"
                        fill
                        className="object-contain drop-shadow-md z-20"
                      />
                      <span className="absolute left-[25px] top-[17px] z-30 text-white font-bold text-[9px]">
                        {vehicle?.avxInspectionRating || "-"}
                      </span>
                    </div>
                  </div>
                </div>
              ) : vehicle?.avxInspectionRating ? (
                <div className="flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded border border-white/10 w-fit">
                  <Star className="text-yellow-400 fill-yellow-400" size={14} />
                  <span className="text-xs text-third font-medium">
                    {vehicle?.inspectionStatus === "SELF_INSPECTED"
                      ? "Self Inspection Rating:"
                      : "Inspection Rating:"}{" "}
                    <span className="font-bold text-white ml-0.5">{vehicle?.avxInspectionRating}</span>
                  </span>
                </div>
              ) : null}

              {/* 2. Sold Badge */}
              {vehicle?.isVehicleSold && (
                <span className="flex items-center justify-center bg-fourth text-white text-[10px] sm:text-xs font-semibold px-2.5 py-1 rounded border border-transparent uppercase tracking-wider shrink-0 w-fit">
                  Sold
                </span>
              )}

              {/* 3. Negotiable Badge */}
              {vehicle?.isNegotiable && (
                <div className="flex items-center gap-1.5 bg-emerald-700 text-white px-2.5 py-1 rounded border border-transparent w-fit shrink-0 shadow-sm">
                  <Handshake className="text-white" size={14} />
                  <span className="text-xs font-semibold leading-normal">
                    Price Negotiable
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT SIDE: Price & Share (Hidden on Mobile) */}
        <div className="hidden sm:flex items-center justify-end gap-5">
          {/* PRICE */}
          <div className="hidden lg:flex flex-col items-end justify-center text-right pl-4">
            <div className="flex items-center gap-2.5">
              <p className="text-2xl sm:text-3xl font-bold leading-none text-white tracking-tight">
                ₹{rawPrice.toLocaleString("en-IN")}
              </p>
              {rawDisplayPrice && discountPercent !== null && discountPercent !== 0 && (
                <span className="inline-block bg-gradient-to-r from-yellow-500 to-amber-600 text-white font-bold tracking-wide text-[10px] px-1.5 py-0.5 rounded shadow border border-yellow-400/20 leading-none">
                  {discountPercent}% off
                </span>
              )}
            </div>
            {rawDisplayPrice && (
              <p className="text-sm text-third line-through mt-1.5 leading-none font-medium">
                ₹{rawDisplayPrice.toLocaleString("en-IN")}
              </p>
            )}
          </div>

          {/* Desktop SHARE */}
          <button
            onClick={isTierActive ? () => setIsShareOpen(true) : undefined}
            disabled={!isTierActive}
            title={!isTierActive ? "Unavailable" : "Share"}
            className={`flex h-10 w-10 items-center justify-center rounded-full p-0 transition-all shrink-0 border shadow-sm ${!isTierActive
                ? "!bg-white/5 !text-white/40 !border-white/10 cursor-not-allowed opacity-50 pointer-events-none"
                : "bg-primary/20 text-primary hover:bg-primary/30 hover:scale-105 cursor-pointer border-primary/20"
              }`}
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <SharePopup
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        url={currentUrl}
        title={[
          `*${[vehicleNameBase, vehicle?.yearOfMfg].filter(Boolean).join(" ")}*`,
          "",
          rawPrice ? `*Price:* ₹${rawPrice.toLocaleString("en-IN")}` : null,
          vehicle?.fuelType
            ? `*Fuel Type:* ${String(vehicle.fuelType).replaceAll("_PLUS_", " + ").replaceAll("_", " ")}`
            : null,
          vehicle?.transmissionType ? `*Transmission:* ${vehicle.transmissionType}` : null,
          vehicle?.kmDriven != null
            ? `*KM Driven:* ${Number(vehicle.kmDriven).toLocaleString("en-IN")} km`
            : null,
          (() => {
            const addr = vehicle?.vehicleAddress;
            const loc = [addr?.city, addr?.state].filter(Boolean).join(", ");
            return loc ? `*Location:* ${loc}` : null;
          })(),
          "Listed on Reecomm Marketplace",
        ]
          .filter((item) => item !== null)
          .join("\n")}
      />
    </header>
  );
}