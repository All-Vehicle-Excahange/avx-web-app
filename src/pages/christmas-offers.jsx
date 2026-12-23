"use client";

import React, { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { getOfferVehicles } from "@/services/vehicle.service";
import { ChristmasVehicleCard } from "@/components/festivals/christmas";
import VehicleCardSkeleton from "@/components/ui/skeleton/VehicleCardSkeleton";
import Button from "@/components/ui/button";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";

export default function ChristmasOffersPage() {
  const [pageNo, setPageNo] = useState(1);
  const [accumulatedVehicles, setAccumulatedVehicles] = useState([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const pageSize = 24;

  const { data: offerData, isLoading, isFetching, isPlaceholderData } = useQuery({
    queryKey: ["offer-vehicles-all", { pageNo, size: pageSize }],
    queryFn: () => getOfferVehicles({ pageNo, size: pageSize }),
    placeholderData: (prev) => prev,
    staleTime: 1000 * 60 * 5,
  });

  const payload = offerData?.data ?? offerData;
  const rawList = Array.isArray(payload)
    ? payload
    : payload?.vehicles || payload?.content || [];
  const currentVehicles = Array.isArray(rawList) ? rawList : [];

  const pageResponse =
    offerData?.pagination ?? offerData?.pageResponse ?? payload?.pageResponse ?? payload;
  const totalPages = pageResponse?.totalPages || 1;
  const totalElements = pageResponse?.totalElements || currentVehicles.length;

  useEffect(() => {
    if (!offerData) return;
    if (pageNo === 1) {
      setAccumulatedVehicles(currentVehicles);
    } else if (currentVehicles.length > 0) {
      setAccumulatedVehicles((prev) => {
        const existingIds = new Set(prev.map((v) => v.id));
        const next = currentVehicles.filter((v) => !existingIds.has(v.id));
        return [...prev, ...next];
      });
    }
    setIsLoadingMore(false);
  }, [offerData, pageNo]);

  const vehicles = accumulatedVehicles.length > 0 ? accumulatedVehicles : currentVehicles;

  const handleLoadMore = () => {
    if (pageNo < totalPages && !isLoadingMore && !isFetching) {
      setIsLoadingMore(true);
      setPageNo((p) => p + 1);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <Head>
        <title>Festive Christmas Deals | Reecomm</title>
        <meta
          name="description"
          content="Explore all handpicked pre-owned vehicles with special year-end festive Christmas offers on Reecomm."
        />
      </Head>
      <Navbar />
      <main className="relative flex-1 overflow-x-clip pt-20 sm:pt-10 pb-16">
        {/* Full-bleed Christmas background (mobile & desktop) */}
        <img
          src="/images/christmas/christmas-assets/christmas-bg-mobile.webp"
          alt=""
          className="pointer-events-none fixed inset-0 w-full h-full object-cover opacity-80 -z-10 sm:hidden"
        />
        <img
          src="/images/christmas/christmas-assets/christmas-bg.webp"
          alt=""
          className="pointer-events-none fixed inset-0 hidden w-full h-full object-cover opacity-80 -z-10 sm:block"
        />
        <div className="pointer-events-none fixed inset-0 bg-black/40 -z-10" />

        <div className="relative z-10 ">

          {/* Centered Header */}
          <div className="flex flex-col items-center text-center mb-8 sm:mb-10">
            <img
              src="/images/christmas/christmas-assets/christmas.webp"
              alt="Christmas Special"
              className="h-24 sm:h-28 md:h-32 w-auto object-contain drop-shadow-lg mb-2"
            />

            <div className="flex items-center justify-center gap-3 sm:gap-5">
              <img
                src="/images/christmas/christmas-assets/left-snowflake.webp"
                alt=""
                className="hidden sm:block h-14 md:h-20 w-auto object-contain shrink-0"
              />
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white font-primary tracking-tight">
                  IS CHRISTMAS,
                </h2>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-primary tracking-tight bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-500 bg-clip-text text-transparent">
                  REECOMM BANEGA AAPKA SANTA!
                </h2>
              </div>
              <img
                src="/images/christmas/christmas-assets/right-snowflake.webp"
                alt=""
                className="hidden sm:block h-14 md:h-20 w-auto object-contain shrink-0"
              />
            </div>

            <p className="mt-2.5 text-xs sm:text-sm md:text-base text-white/80 max-w-xl">
              Aapki favourite cars par exciting festive deals. Explore karo aur apni dream ride chuno!
            </p>
          </div>

          {/* Vehicles Grid */}
          {isLoading && pageNo === 1 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, idx) => (
                <VehicleCardSkeleton key={`christmas-all-skeleton-${idx}`} />
              ))}
            </div>
          ) : vehicles.length === 0 ? (
            <div className="text-center py-16 text-white/75">
              <p className="text-base sm:text-lg font-semibold">
                No Christmas offer vehicles available right now.
              </p>
              <Link
                href="/search"
                className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-colors"
              >
                Browse All Vehicles
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {vehicles.map((vehicle) => (
                  <ChristmasVehicleCard
                    key={vehicle.id}
                    data={vehicle}
                    source="christmas_offers_page"
                  />
                ))}
              </div>

              {totalElements > 0 && (() => {
                const displayTotalElements = Math.max(totalElements || 0, vehicles.length);
                const displayedCount = Math.min(vehicles.length, displayTotalElements);
                const isButtonLoading = isLoadingMore || (isFetching && (isPlaceholderData || pageNo > 1));
                return (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 mb-4 pt-4 border-t border-white/20">
                    <div className="text-sm text-white/75">
                      Showing <span className="font-semibold text-white">{displayedCount}</span> of{" "}
                      <span className="font-semibold text-white">{displayTotalElements}</span> vehicles
                    </div>
                    {displayedCount < displayTotalElements && pageNo < totalPages && (
                      <button
                        type="button"
                        className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/30 text-sm font-semibold transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={handleLoadMore}
                        disabled={isButtonLoading}
                      >
                        <RefreshCw className={`w-4 h-4 ${isButtonLoading ? "animate-spin" : ""}`} />
                        {isButtonLoading ? "Loading..." : "Load More"}
                      </button>
                    )}
                  </div>
                );
              })()}
            </>
          )}
        </div>
      </main>

      <div className="relative z-10 mt-12">
        <Footer />
      </div>
    </div>
  );

}
