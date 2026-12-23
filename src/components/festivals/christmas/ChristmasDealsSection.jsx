"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Sparkles, ArrowRight } from "lucide-react";
import { getOfferVehicles } from "@/services/vehicle.service";
import ChristmasVehicleCard from "./ChristmasVehicleCard";
import VehicleCardSkeleton from "@/components/ui/skeleton/VehicleCardSkeleton";
import { ENABLE_CHRISTMAS_THEME } from "./index";

export default function ChristmasDealsSection() {
  if (!ENABLE_CHRISTMAS_THEME) return null;
  const { data: offerData, isLoading } = useQuery({
    queryKey: ["offer-vehicles", { pageNo: 1, size: 4 }],
    queryFn: () => getOfferVehicles({ pageNo: 1, size: 4 }),
    staleTime: 1000 * 60 * 5,
  });

  const payload = offerData?.data ?? offerData;
  const isLive = payload?.isLive ?? true;
  const rawList = Array.isArray(payload)
    ? payload
    : payload?.vehicles || payload?.content || [];
  const vehicles = Array.isArray(rawList) ? rawList.slice(0, 4) : [];

  if (!isLoading && (!isLive || vehicles.length === 0)) return null;

  return (
    <section className="relative w-screen ml-[calc(50%-50vw)] overflow-hidden pt-3 sm:pt-4 pb-8 sm:pb-10">
      {/* Full-bleed Christmas background (mobile & desktop) */}
      <img
        src="/images/christmas/christmas-assets/christmas-bg-mobile.webp"
        alt=""
        className="pointer-events-none absolute inset-0 w-full h-full object-fill sm:hidden"
      />
      <img
        src="/images/christmas/christmas-assets/christmas-bg.webp"
        alt=""
        className="pointer-events-none absolute inset-0 hidden w-full h-full object-fill sm:block"
      />
      <div className="pointer-events-none absolute inset-0 bg-black/25" />

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Header with Christmas Special Ribbon & Snowflake Dividers */}
        <div className="flex flex-col items-center text-center mb-4 sm:mb-5">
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {isLoading
            ? Array.from({ length: 4 }).map((_, idx) => (
              <VehicleCardSkeleton key={`christmas-skeleton-${idx}`} />
            ))
            : vehicles.map((vehicle) => (
              <ChristmasVehicleCard
                key={vehicle.id}
                data={vehicle}
                source="home_christmas"
              />
            ))}
        </div>

        {/* Bottom CTA (only when 4 vehicles are shown) */}
        {!isLoading && vehicles.length >= 4 && (
          <div className="mt-5 sm:mt-6 flex justify-center">
            <Link href="/christmas-offers" className="inline-block">
              <img
                src="/images/christmas/christmas-assets/explore-all-btn.webp"
                alt="EXPLORE ALL DEALS"
                className="h-14 sm:h-16 md:h-18 w-auto object-contain drop-shadow-[0_4px_14px_rgba(220,38,38,0.45)]"
              />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
