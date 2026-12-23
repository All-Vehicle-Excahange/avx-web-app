"use client";

import { useState, useEffect } from "react";
import {
  Fuel,
  Heart,
  MapPin,
  Settings2,
  Calendar,
  Users,
  ArrowLeftRight,
  CarFront,
  ArrowRight,
  Store,
  Sparkles,
  Snowflake,
} from "lucide-react";
import { useCompareStore } from "@/stores/useCompareStore";
import Image from "next/image";
import NoPrefetchLink from "@/components/ui/NoPrefetchLink";
import { addWishList, removeWishList } from "@/services/user.service";
import { addClickEvent } from "@/services/ppc.service";
import { useAuthStore } from "@/stores/useAuthStore";
import { trackWishlistLoginRequired } from "@/lib/amplitude";
import LoginPopup from "@/components/auth/LoginPopup";
import { generateVehicleUrl } from "@/lib/helper";
import { useDebouncedCallback } from "@/hooks/useDebounce";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { event as metaEvent } from "@/lib/fpixel";
import {
  resolveVehicleImageSrc,
  buildVehicleImageAlt,
} from "@/lib/vehicleImage";

const ASSET = "/images/christmas/christmas-assets";

/* Decorative snow dots (absolute => add zero height / width) */
const SNOW_DOTS = [
  { top: "6%", right: "10%", size: 3, o: 0.7 },
  { top: "16%", right: "26%", size: 2, o: 0.5 },
  { top: "28%", right: "5%", size: 2, o: 0.6 },
  { top: "10%", right: "44%", size: 2, o: 0.35 },
];

export default function ChristmasVehicleCard({
  data,
  onWishlistChange,
  source = "search",
  isSold = false,
  isTierActive = true,
}) {
  const queryClient = useQueryClient();

  const isCardActive =
    isTierActive !== false &&
    data?.isActive !== false &&
    data?.active !== false &&
    data?.isActiveTier !== false &&
    data?.isTierActive !== false;

  const [isFavorite, setIsFavorite] = useState(
    () => data?.isWishlisted || false
  );
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const resolvedImage = resolveVehicleImageSrc(data);
  const [imageSrc, setImageSrc] = useState(resolvedImage || null);

  useEffect(() => {
    setImageSrc(resolvedImage || null);
  }, [resolvedImage]);

  useEffect(() => {
    setIsFavorite(data?.isWishlisted || false);
  }, [data?.isWishlisted]);

  const { compareVehicles = [], addToCompare, removeFromCompare } =
    useCompareStore();
  const isCompared =
    Array.isArray(compareVehicles) && compareVehicles.some((v) => v.id === data?.id);

  const handleCompareClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isCardActive || isSold) return;
    if (isCompared) {
      removeFromCompare(data.id);
    } else {
      if (compareVehicles.length >= 4) {
        toast.error("You can compare up to 4 vehicles at a time.");
        return;
      }
      addToCompare(data);
    }
  };

  const debouncedWishlistSync = useDebouncedCallback(async (nextState) => {
    try {
      if (nextState) {
        await addWishList(data.id);
      } else {
        await removeWishList(data.id);
      }
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      onWishlistChange?.(data.id, nextState);
    } catch {
      setIsFavorite(!nextState);
      toast.error("Failed to update wishlist");
    }
  }, 300);

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isCardActive || isSold) return;
    const isLoggedIn = useAuthStore.getState().isLoggedIn;
    if (!isLoggedIn) {
      trackWishlistLoginRequired({ vehicle_id: data?.id, source });
      setIsLoginOpen(true);
      return;
    }
    const nextState = !isFavorite;
    setIsFavorite(nextState);
    debouncedWishlistSync(nextState);
  };

  const handleCardClick = () => {
    if (data?.isSponsored && data?.ppcId) {
      addClickEvent(data.ppcId).catch(() => { });
    }
    metaEvent("ViewContent", {
      content_name: `${data?.makerName || ""} ${data?.modelName || ""}`.trim(),
      content_ids: [data?.id],
      content_type: "vehicle",
      value: data?.price,
      currency: "INR",
    });
  };

  const vehicleUrl = generateVehicleUrl(data, source);
  const title =
    [data?.makerName, data?.modelName, data?.variantName]
      .filter(Boolean)
      .join(" ") || "Vehicle";

  const formattedPrice = data?.price
    ? `₹ ${Number(data.price).toLocaleString("en-IN")}`
    : "Price on Request";

  const rawOriginal = data?.originalPrice || data?.displayPrice;
  const originalPrice =
    rawOriginal && Number(rawOriginal) > Number(data?.price || 0)
      ? `₹ ${Number(rawOriginal).toLocaleString("en-IN")}`
      : null;

  const discountPercent =
    data?.discountPercent ||
    data?.discountPercentage ||
    data?.offerPercent ||
    (originalPrice && data?.price
      ? Math.max(
          1,
          Math.round(
            ((Number(rawOriginal) - Number(data.price)) / Number(rawOriginal)) *
              100
          )
        )
      : null);

  const location = [
    data?.address?.city || data?.city,
    data?.address?.state || data?.state,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <>
      {/* SAME outer structure / sizing as the original card */}
      <NoPrefetchLink
        href={isCardActive ? vehicleUrl : "#"}
        onClick={handleCardClick}
        className="group relative flex flex-col rounded-2xl bg-gradient-to-b from-[#2e0a10] via-[#1a0709] to-[#0e0406] border-2 border-white/90 shadow-[0_0_0_1px_rgba(255,255,255,0.35),0_0_24px_rgba(224,242,254,0.32)] hover:shadow-[0_0_0_1px_rgba(255,255,255,0.55),0_0_34px_rgba(224,242,254,0.5)] transition-all duration-300 overflow-visible h-full font-secondary"
      >
        {/* Snow drift sitting on the top border (starts after the badge) */}
        <img
          src={`${ASSET}/snow-cap.webp`}
          alt=""
          className="pointer-events-none absolute -top-2 inset-x-0 w-full h-5 object-fill z-30 drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]"
        />

        {/* Christmas Special badge (the asset already includes its Santa cap) pinned to the top-left corner */}
        <img
          src={`${ASSET}/christmas-special.webp`}
          alt="Christmas Special"
          className="pointer-events-none absolute -top-3 -left-3 z-40 h-16 w-auto object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]"
        />

        {/* ================= IMAGE (same aspect ratio) ================= */}
        <div className="relative w-full aspect-[16/10] bg-secondary overflow-hidden rounded-t-2xl">
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt={buildVehicleImageAlt(data)}
              fill
              className="object-cover"
              onError={() => setImageSrc(null)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-third">
              <CarFront className="w-12 h-12 opacity-40" />
            </div>
          )}

          {/* Vignette */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1a0709]/85 via-transparent to-black/30" />

          {/* Discount badge */}
          <div className="pointer-events-none absolute top-2 right-2 z-20 inline-flex items-center justify-center">
            <img
              src={`${ASSET}/percent-off.webp`}
              alt=""
              className="h-9 w-auto object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.45)]"
            />
            <span className="absolute inset-0 flex items-center justify-center pt-1 pr-1.5 text-[#7f1d1d] text-[9px] font-extrabold leading-none text-center whitespace-nowrap">
              {discountPercent ? `${discountPercent}% OFF` : "DEAL"}
            </span>
          </div>

          {/* Tree */}
          <img
            src={`${ASSET}/christmas-tree.webp`}
            alt=""
            className="pointer-events-none absolute bottom-1 left-1 z-20 h-12 w-auto object-contain drop-shadow-md"
          />

          {/* Gifts + Santa */}
          <div className="pointer-events-none absolute bottom-1 right-12 z-20 flex items-end -space-x-2">
            <img
              src={`${ASSET}/gifts.webp`}
              alt=""
              className="h-9 w-auto object-contain drop-shadow-md"
            />
            <img
              src={`${ASSET}/santa.webp`}
              alt=""
              className="h-12 w-auto object-contain drop-shadow-md"
            />
          </div>

          {/* Compare + Wishlist (matched to VehicleCard) */}
          {!isSold && isCardActive && (
            <>
              <button
                type="button"
                onClick={handleCompareClick}
                aria-label="Compare vehicle"
                aria-pressed={isCompared}
                title="Add to compare"
                className={`absolute bottom-12 right-2 shrink-0 flex items-center justify-center w-8 h-8 rounded-full transition-all z-30 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${isCompared
                  ? "bg-fourth text-secondary shadow-lg scale-110"
                  : "bg-black/50 text-white hover:bg-black/70"
                  }`}
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleWishlistClick}
                aria-label="Add to wishlist"
                aria-pressed={isFavorite}
                title={isFavorite ? "Remove from wishlist" : "Add to wishlist"}
                className="absolute bottom-2 right-2 shrink-0 flex items-center justify-center w-8 h-8 rounded-full transition-all z-30 bg-black/50 text-white hover:bg-black/70 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <Heart
                  className={`w-5 h-5 transition-colors ${isFavorite ? "fill-red-500 text-red-500" : "text-white"
                    }`}
                />
              </button>
            </>
          )}

          {/* Snow ridge at bottom of image */}
          <img
            src={`${ASSET}/snow-cap.webp`}
            alt=""
            className="pointer-events-none absolute -bottom-2 inset-x-0 w-full h-5 object-fill z-10"
          />
        </div>

        {/* ================= CONTENT (same padding / font sizes) ================= */}
        <div className="relative flex-1 flex flex-col justify-between p-2.5 md:p-4 space-y-2 md:space-y-3 z-10">
          {/* Snow dots + flake: absolute, so no size change */}
          {SNOW_DOTS.map((d, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="pointer-events-none absolute rounded-full bg-white"
              style={{
                top: d.top,
                right: d.right,
                width: d.size,
                height: d.size,
                opacity: d.o,
              }}
            />
          ))}
          <Snowflake
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-[24%] w-3.5 h-3.5 text-white/75"
          />

          <div className="space-y-2">
            {/* Title: original size */}
            <div className="min-h-10 md:min-h-14">
              <h3
                className="text-sm font-secondary md:text-xl font-bold leading-tight tracking-wide text-white line-clamp-2 overflow-hidden group-hover:text-red-400 transition-colors"
                title={title}
              >
                {title}
              </h3>
            </div>

            {/* Consultant: original size */}
            {data?.consultantName && (
              <div className="flex items-center gap-1.5 text-xs md:text-sm text-white/90">
                <Store className="w-3.5 h-3.5 text-white/70 shrink-0" />
                <span className="truncate capitalize">{data.consultantName}</span>
                {data?.tierTitle === "PREMIUM" && (
                  <Sparkles
                    className="w-3.5 h-3.5 shrink-0 fill-white text-white"
                    aria-label="Premium Consultant"
                  />
                )}
              </div>
            )}

            {/* Location: original size */}
            {location && (
              <div className="flex items-center gap-1.5 text-xs md:text-sm text-white/80">
                <MapPin className="w-3.5 h-3.5 text-white/70 shrink-0" />
                <span className="truncate capitalize">{location}</span>
              </div>
            )}

            {/* Specs: original size / layout */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-2 md:gap-x-4 gap-y-1 pt-1 text-xs md:text-sm text-white/85 font-medium">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4 text-white/60 shrink-0" />
                <span>{data?.yearOfMfg || data?.year || "-"}</span>
              </div>
              <div className="flex items-center gap-1">
                <Settings2 className="w-4 h-4 text-white/60 shrink-0" />
                <span>{data?.transmissionType || data?.transmission || "-"}</span>
              </div>
              <div className="flex items-center gap-1">
                <Fuel className="w-4 h-4 text-white/60 shrink-0" />
                <span>{data?.fuelType || "-"}</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4 text-white/60 shrink-0" />
                <span>{data?.ownership ?? data?.ownerCount ?? 1}</span>
              </div>
            </div>
          </div>

          {/* Price + CTA: original size */}
          <div className="pt-2 border-t border-red-500/25 flex items-center justify-between gap-2 relative z-10">
            <div className="flex flex-col justify-center min-w-0">
              <h3 className="text-[15px] md:text-xl font-bold text-white leading-none mb-1 truncate">
                {formattedPrice}
              </h3>
              {originalPrice && (
                <span className="text-[11px] md:text-xs text-white/50 line-through leading-none truncate">
                  {originalPrice}
                </span>
              )}
            </div>

            <img
              src={`${ASSET}/holly.webp`}
              alt=""
              className="pointer-events-none h-7 w-auto object-contain shrink-0"
            />

            <img
              src={`${ASSET}/view-details-btn.webp`}
              alt="View Details"
              className="h-11 md:h-12 w-auto object-contain shrink-0 drop-shadow-[0_4px_10px_rgba(220,38,38,0.4)]"
            />
          </div>
        </div>

        {/* Snow village (absolute: adds zero height) */}
        <img
          src={`${ASSET}/snow-village.webp`}
          alt=""
          className="pointer-events-none absolute bottom-0 inset-x-0 w-full h-10 object-cover object-bottom opacity-25 z-0 rounded-b-2xl"
        />
      </NoPrefetchLink>

      <LoginPopup isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
    </>
  );
}
