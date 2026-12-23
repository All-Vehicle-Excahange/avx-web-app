"use client";

import { ChevronLeft, ChevronRight, Play, Heart, Eye } from "lucide-react";
import Image from "next/image";
import { useMemo, useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { addWishList, removeWishList } from "@/services/user.service";
import { useAuthStore } from "@/stores/useAuthStore";
import dynamic from "next/dynamic";
import { useDebouncedCallback } from "@/hooks/useDebounce";
import { useQueryClient } from "@tanstack/react-query";
import { event as metaEvent } from "@/lib/fpixel";
import { trackWishlistLoginRequired } from "@/lib/amplitude";
import { isCleanImageUrl, buildVehicleImageAlt } from "@/lib/vehicleImage";

const LoginPopup = dynamic(() => import("@/components/auth/LoginPopup"), {
  ssr: false,
});
const VehicleGalleryModal = dynamic(() => import("./VehicleGalleryModal"), {
  ssr: false,
});

const optimizeVideoUrl = (src) => {
  if (!src) return "";
  return src;
};

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? "100%" : "-100%",
  }),
  center: {
    zIndex: 1,
    x: 0,
  },
  exit: (direction) => ({
    zIndex: 0,
    x: direction > 0 ? "-100%" : "100%",
  }),
};

export default function VehicleImageGallery({ vehicle, isTierActive = true }) {
  const queryClient = useQueryClient();

  const vehicleId = vehicle?.id;
  const [isFavorite, setIsFavorite] = useState(vehicle?.isWishlisted || false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState(() => new Set());
  const pendingAction = useRef(null);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const lastSyncedValue = useRef(vehicle?.isWishlisted || false);

  const imageAltBase = useMemo(
    () => buildVehicleImageAlt(vehicle),
    [vehicle],
  );

  const debouncedSyncWishlist = useDebouncedCallback(async (nextState) => {
    try {
      if (!nextState) {
        const res = await removeWishList(vehicleId);
        if (!(res?.success || res?.status)) {
          throw new Error("Failed to remove");
        }
      } else {
        const res = await addWishList(vehicleId);
        if (!(res?.success || res?.status)) {
          throw new Error("Failed to add");
        }
        const contentName =
          `${vehicle?.yearOfMfg || vehicle?.year || ""} ${vehicle?.makerName || ""} ${vehicle?.modelName || ""}`.trim() ||
          "Vehicle";
        metaEvent("AddToWishlist", {
          content_type: "vehicle",
          content_ids: [String(vehicleId)],
          content_name: contentName,
          value: Number(vehicle?.price) || 0,
          currency: "INR",
        });
      }
      lastSyncedValue.current = nextState;
      queryClient.invalidateQueries({ queryKey: ["user-wishlist-infinite"] });
    } catch (err) {
      console.log("Wishlist sync error:", err);
      setIsFavorite(!nextState);
    }
  }, 1000);

  useEffect(() => {
    setIsFavorite(vehicle?.isWishlisted || false);
  }, [vehicle?.isWishlisted]);

  const handleWishlistToggle = () => {
    if (!isLoggedIn) {
      pendingAction.current = "wishlist";
      trackWishlistLoginRequired({
        vehicle_id: vehicleId || vehicle?.id,
        vehicle_name:
          `${vehicle?.yearOfMfg || ""} ${vehicle?.makerName || ""} ${vehicle?.modelName || ""} ${vehicle?.variantName || ""}`.trim() ||
          undefined,
        source: "vdp",
      });
      useAuthStore.getState().setAuthFunnelContext({
        entry_context: "vehicle_detail",
        trigger_action: "wishlist",
        user_role_intent: "buyer",
      });
      setIsLoginOpen(true);
      return;
    }

    if (!vehicleId) return;

    const nextState = !isFavorite;
    setIsFavorite(nextState);

    if (nextState === lastSyncedValue.current) {
      debouncedSyncWishlist.cancel();
    } else {
      debouncedSyncWishlist(nextState);
    }
  };

  const handleAuthSuccess = () => {
    setIsLoginOpen(false);
    if (pendingAction.current === "wishlist") {
      pendingAction.current = null;
      handleWishlistToggle();
    }
  };

  useEffect(() => {
    if (isLoggedIn && pendingAction.current === "wishlist") {
      pendingAction.current = null;
      handleWishlistToggle();
    }
  }, [isLoggedIn]);

  const media = useMemo(() => {
    const items = [];
    const seen = new Set();

    const pushImage = (src, thumbnail) => {
      if (!isCleanImageUrl(src) || seen.has(src)) return;
      seen.add(src);
      items.push({
        type: "image",
        src,
        thumbnail: isCleanImageUrl(thumbnail) ? thumbnail : src,
      });
    };

    if (vehicle?.thumbnailUrl) {
      pushImage(vehicle.thumbnailUrl, vehicle.thumbnailUrl);
    }

    if (vehicle?.vehicleImages?.length) {
      const sorted = [...vehicle.vehicleImages].sort(
        (a, b) => a.displayOrder - b.displayOrder,
      );
      for (const item of sorted) {
        if (item.isVideo) {
          const thumb = isCleanImageUrl(item.videoThumbnailUrl)
            ? item.videoThumbnailUrl
            : null;
          items.push({
            type: "video",
            src: item.imageUrl,
            thumbnail: thumb,
          });
        } else if (item.imageUrl) {
          pushImage(item.imageUrl, item.imageUrl);
        }
      }
    }

    return items;
  }, [vehicle]);

  const markFailed = (src) => {
    if (!src) return;
    setFailedSrcs((prev) => {
      if (prev.has(src)) return prev;
      const next = new Set(prev);
      next.add(src);
      return next;
    });
  };

  const [[page, direction], setPage] = useState([0, 0]);
  const thumbsContainerRef = useRef(null);

  const activeIndex = page;

  const paginate = (newDirection) => {
    if (media.length <= 1) return;
    let nextIndex = activeIndex + newDirection;
    if (nextIndex < 0) nextIndex = media.length - 1;
    if (nextIndex >= media.length) nextIndex = 0;
    setPage([nextIndex, newDirection]);
  };

  // Safe index reset when media list changes
  useEffect(() => {
    if (page >= media.length) {
      setPage([0, 0]);
    }
  }, [media.length, page]);

  // Center active thumbnail into view without scrolling the page
  useEffect(() => {
    if (thumbsContainerRef.current) {
      const activeEl = thumbsContainerRef.current.children[activeIndex];
      if (activeEl) {
        const container = thumbsContainerRef.current;
        const scrollLeft = activeEl.offsetLeft - container.offsetWidth / 2 + activeEl.offsetWidth / 2;
        container.scrollTo({
          left: scrollLeft,
          behavior: "smooth"
        });
      }
    }
  }, [activeIndex]);

  if (!media.length) {
    return (
      <section className="w-full rounded-xl p-4 shadow border border-third/60">
        <div className="relative w-full aspect-video bg-third/10 rounded-lg overflow-hidden flex flex-col items-center justify-center gap-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-14 h-14 text-third/40"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <p className="text-sm text-third/60 font-medium">
            No images uploaded by the seller
          </p>
        </div>
      </section>
    );
  }

  const currentItem = media[activeIndex] || media[0];

  return (
    <section className="w-full rounded-xl p-4 shadow border border-third/60">
      {/* ===== MAIN PREVIEW ===== */}
      <div className="relative w-full aspect-video bg-black/95 rounded-lg overflow-hidden group select-none">
        {/* Top Right Actions */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-3">
          {/* Wishlist Button */}
          <button
            onClick={isTierActive ? handleWishlistToggle : undefined}
            disabled={!isTierActive}
            title={!isTierActive ? "Unavailable" : (isFavorite ? "Remove from Wishlist" : "Add to Wishlist")}
            className={`p-2.5 rounded-full transition border shadow-md backdrop-blur-md ${!isTierActive
              ? "bg-black/30 text-white/30 border-white/10 cursor-not-allowed opacity-50 pointer-events-none"
              : "bg-black/50 hover:bg-black/70 text-white hover:scale-105 cursor-pointer border-white/20"
              }`}
          >
            <Heart
              className={`w-4 h-4 md:w-5 md:h-5 transition-colors ${!isTierActive ? "text-white/30" : isFavorite ? "fill-red-500 text-red-500" : "text-white"
                }`}
            />
          </button>
        </div>

        {/* Slides Wrapper */}
        <div className="absolute inset-0 overflow-hidden">
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={page}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "tween", ease: "easeInOut", duration: 0.35 },
              }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.6}
              onDragEnd={(e, info) => {
                const swipeThreshold = 50;
                if (info.offset.x < -swipeThreshold) {
                  paginate(1);
                } else if (info.offset.x > swipeThreshold) {
                  paginate(-1);
                }
              }}
              onClick={() => setIsModalOpen(true)}
              className="absolute inset-0 w-full h-full flex items-center justify-center cursor-pointer active:cursor-grabbing"
            >
              {currentItem.type === "image" ? (
                failedSrcs.has(currentItem.src) ? (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-neutral-900 text-center p-4">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-12 h-12 text-white/30 mb-2"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <p className="text-xs text-white/40 font-medium">Image unavailable</p>
                  </div>
                ) : (
                  <Image
                    src={currentItem.src}
                    alt={buildVehicleImageAlt(vehicle, {
                      photoIndex: activeIndex,
                    })}
                    fill
                    sizes="(max-width: 768px) 100vw, 800px"
                    className="object-cover pointer-events-none select-none"
                    priority={activeIndex === 0}
                    fetchPriority={activeIndex === 0 ? "high" : undefined}
                    onError={() => markFailed(currentItem.src)}
                  />
                )
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center bg-black"
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  <video
                    src={currentItem.src}
                    preload="metadata"
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* NAV BUTTONS */}
        <button
          onClick={() => paginate(-1)}
          className="absolute left-3 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full hover:scale-105 transition-all duration-300 cursor-pointer hidden md:block border border-white/20 shadow-md backdrop-blur-md"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          onClick={() => paginate(1)}
          className="absolute right-3 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full hover:scale-105 transition duration-300 cursor-pointer hidden md:block border border-white/20 shadow-md backdrop-blur-md"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* BOTTOM RIGHT VIEW GALLERY BUTTON */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsModalOpen(true);
          }}
          className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-black/70 hover:bg-black/90 backdrop-blur-md text-white text-xs font-medium border border-white/20 shadow-md transition-colors cursor-pointer"
          title="View Gallery"
        >
          <Eye size={14} className="text-white" />
          <span>View Gallery</span>
        </button>
      </div>

      {/* ===== THUMBNAILS ===== */}
      <div className="mt-4">
        <div
          ref={thumbsContainerRef}
          className="flex overflow-x-auto no-scrollbar gap-3 py-1 scroll-smooth"
        >
          {media.map((item, idx) => {
            const isActive = activeIndex === idx;
            return (
              <div
                key={idx}
                onClick={() => setPage([idx, idx > activeIndex ? 1 : -1])}
                className="w-20 sm:w-24 shrink-0 rounded-md overflow-hidden cursor-pointer transition-all"
              >
                <div
                  className={`w-20 h-14 sm:w-24 sm:h-16 bg-black/5 flex items-center justify-center relative border transition rounded-md overflow-hidden ${isActive
                    ? "border-primary border-2 shadow-sm"
                    : "border-primary/40 hover:border-primary/70"
                    }`}
                >
                  {item.type === "image" ? (
                    failedSrcs.has(item.thumbnail) ? (
                      <div className="w-full h-full flex items-center justify-center bg-neutral-800 text-white/30 text-[10px]">
                        No Img
                      </div>
                    ) : (
                      <Image
                        src={item.thumbnail}
                        width={100}
                        height={100}
                        sizes="96px"
                        loading="lazy"
                        alt={buildVehicleImageAlt(vehicle, { photoIndex: idx })}
                        className="w-full h-full object-cover pointer-events-none select-none"
                        onError={() => markFailed(item.thumbnail)}
                      />
                    )
                  ) : (
                    <>
                      <VideoThumbnail
                        videoUrl={item.src}
                        providedThumbnail={item.thumbnail}
                        alt={buildVehicleImageAlt(vehicle, {
                          suffix: "video thumbnail",
                        })}
                      />
                      <div className="absolute inset-0 bg-black/30" />
                      <Play size={18} className="absolute text-white" />
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Popups */}
      {isLoginOpen && (
        <LoginPopup
          isOpen={isLoginOpen}
          onClose={() => setIsLoginOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      )}
      {isModalOpen && (
        <VehicleGalleryModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          media={media}
          initialSlide={activeIndex}
          imageAltBase={imageAltBase}
        />
      )}
    </section>
  );
}

const VideoThumbnail = ({
  videoUrl,
  providedThumbnail,
  alt = "Used vehicle for sale | Reecomm — video thumbnail",
}) => {
  const [imgError, setImgError] = useState(false);

  const isVideoFile = (url) => {
    if (!url || typeof url !== "string") return false;
    return /\.(mp4|mov|webm|ogg|m4v)(\?.*)?$/i.test(url) || url === videoUrl;
  };

  const hasValidThumbnail = Boolean(
    providedThumbnail &&
    !isVideoFile(providedThumbnail) &&
    !imgError
  );

  if (hasValidThumbnail) {
    return (
      <Image
        src={providedThumbnail}
        width={100}
        height={100}
        sizes="96px"
        alt={alt}
        className="w-full h-full object-cover"
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <div className="w-full h-full bg-neutral-900 overflow-hidden relative flex items-center justify-center">
      {videoUrl ? (
        <video
          src={`${videoUrl}#t=0.001`}
          preload="metadata"
          muted
          playsInline
          className="w-full h-full object-cover pointer-events-none"
        />
      ) : null}
    </div>
  );
};
