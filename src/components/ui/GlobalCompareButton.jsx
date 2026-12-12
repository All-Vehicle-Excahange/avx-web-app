"use client";

import { useRef, useState, useEffect } from "react";
import { motion, useMotionValue, animate } from "framer-motion";
import { ArrowLeftRight, X, Trash2, ChevronDown, ChevronUp, CarFront } from "lucide-react";
import { useRouter } from "next/router";
import { useCompareStore } from "@/stores/useCompareStore";
import VehicleComparePopup from "@/components/ui/VehicleComparePopup";
import { useUIStore } from "@/stores/useUIStore";

const BTN = 56; // 14 * 4 = 56px (w-14 h-14)
const MARGIN_X = 16;
const MARGIN_TOP = 90;

export default function GlobalCompareButton() {
  const router = useRouter();
  const {
    isOpen,
    closeCompare,
    openCompare,
    selectedVehicle,
    compareVehicles,
    removeFromCompare,
    clearCompare,
  } = useCompareStore();
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const { isSearchDropdownOpen, isAccountPopupOpen } = useUIStore();

  const isDetailPage = router.pathname.includes("/vehicle/details/");
  const isStartPage = router.pathname.startsWith("/start");
  const isProfileRoute = router.pathname.startsWith("/user/") || router.pathname.startsWith("/consult/");
  const isHomePage = router.pathname === "/";

  const [isMobile, setIsMobile] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleScroll = () => {
      const threshold = Math.min(450, window.innerHeight * 0.55);
      setScrolledPastHero(window.scrollY > threshold);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [router.pathname]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleResize = () => setIsMobile(window.innerWidth < 1024);
      handleResize(); // Initial check
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  const MARGIN_BOTTOM = isDetailPage ? 90 : (isMobile ? 88 : 24);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Track which corner the button is resting at
  // 0 = bottom-left, 1 = bottom-right (default), 2 = top-right, 3 = top-left
  const [corner, setCorner] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const updatePositionForCorner = (currentCorner) => {
    const W = document.documentElement.clientWidth;
    const H = window.innerHeight;

    const targetX_Right = 0;
    const targetX_Left = -(W - (MARGIN_X * 2) - BTN);
    const targetY_Bottom = 0;
    const targetY_Top = -(H - MARGIN_TOP - MARGIN_BOTTOM - BTN);

    let targetX = targetX_Right;
    let targetY = targetY_Bottom;

    if (currentCorner === 0) { targetX = targetX_Left; targetY = targetY_Bottom; }
    else if (currentCorner === 1) { targetX = targetX_Right; targetY = targetY_Bottom; }
    else if (currentCorner === 2) { targetX = targetX_Right; targetY = targetY_Top; }
    else if (currentCorner === 3) { targetX = targetX_Left; targetY = targetY_Top; }

    x.set(targetX);
    y.set(targetY);
  };

  useEffect(() => {
    // Check initial state
    if (typeof window !== "undefined") {
      setIsModalOpen(document.body.style.overflow === "hidden");

      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (
            mutation.type === "attributes" &&
            mutation.attributeName === "style"
          ) {
            setIsModalOpen(document.body.style.overflow === "hidden");
          }
        });
      });

      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ["style"],
      });

      const handleResize = () => {
        updatePositionForCorner(corner);
      };
      window.addEventListener("resize", handleResize);

      return () => {
        observer.disconnect();
        window.removeEventListener("resize", handleResize);
      };
    }
  }, [corner, MARGIN_BOTTOM]);

  // If MARGIN_BOTTOM changes (e.g. crossing mobile breakpoint), snap to update bounds
  useEffect(() => {
    updatePositionForCorner(corner);
  }, [MARGIN_BOTTOM]);

  const snapToNearestCorner = () => {
    const W = document.documentElement.clientWidth;
    const H = window.innerHeight;

    // Base position is right: MARGIN_X, bottom: MARGIN_BOTTOM
    // x = 0 is right. Negative x moves left.
    const targetX_Right = 0;
    const targetX_Left = -(W - (MARGIN_X * 2) - BTN);

    // y = 0 is bottom. Negative y moves up.
    const targetY_Bottom = 0;
    const targetY_Top = -(H - MARGIN_TOP - MARGIN_BOTTOM - BTN);

    const currentX = x.get();
    const currentY = y.get();

    const corners = [
      { x: targetX_Left, y: targetY_Bottom, id: 0 }, // bottom-left
      { x: targetX_Right, y: targetY_Bottom, id: 1 }, // bottom-right
      { x: targetX_Right, y: targetY_Top, id: 2 }, // top-right
      { x: targetX_Left, y: targetY_Top, id: 3 }, // top-left
    ];

    let nearest = corners[0];
    let minDist = Infinity;
    for (const c of corners) {
      const d = Math.hypot(currentX - c.x, currentY - c.y);
      if (d < minDist) { minDist = d; nearest = c; }
    }

    animate(x, nearest.x, { type: "spring", stiffness: 400, damping: 30 });
    animate(y, nearest.y, { type: "spring", stiffness: 400, damping: 30 });
    setCorner(nearest.id);
  };

  const canShowOnCurrentPage = !isHomePage || scrolledPastHero;

  return (
    <>
      {/* Floating Compare Circle Button hidden — using Bottom Compare Dock instead */}

      {/* Bottom Compare Dock (visible when >= 1 vehicle is added and popup is closed) */}
      {compareVehicles.length > 0 && !isOpen && !isStartPage && !isProfileRoute && (
        <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-[1060] w-[calc(100%-1.5rem)] max-w-4xl bg-[#111111]/95 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl p-3.5 sm:p-4 text-white">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-8 h-8 rounded-full bg-fourth/20 text-fourth flex items-center justify-center shrink-0">
                <ArrowLeftRight size={16} />
              </span>
              <span className="text-sm sm:text-base font-bold truncate">
                <span className="sm:hidden">Compare</span>
                <span className="hidden sm:inline">Compare Vehicles</span>
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-fourth/15 text-fourth border border-fourth/30 shrink-0">
                {compareVehicles.length}/4
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={compareVehicles.length < 2}
                onClick={() => openCompare(false)}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  compareVehicles.length >= 2
                    ? "bg-fourth text-white hover:bg-fourth/90 shadow-md shadow-fourth/25"
                    : "bg-fourth/40 text-white/60 cursor-not-allowed"
                }`}
              >
                Compare ({compareVehicles.length})
              </button>
              <button
                type="button"
                onClick={clearCompare}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Trash2 size={14} />
                <span className="hidden sm:inline">Clear</span>
              </button>
              <button
                type="button"
                onClick={() => setDockCollapsed((prev) => !prev)}
                className="p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label={dockCollapsed ? "Expand compare bar" : "Collapse compare bar"}
              >
                {dockCollapsed ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>
          </div>

          {!dockCollapsed && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
              {Array.from({ length: 4 }).map((_, idx) => {
                const v = compareVehicles[idx];
                if (!v) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      className={`h-14 rounded-xl border border-dashed border-white/15 bg-white/[0.02] items-center justify-center text-xs text-gray-500 px-2 text-center ${
                        idx >= 2 && compareVehicles.length <= 2 ? "hidden sm:flex" : "flex"
                      }`}
                    >
                      + Add to compare
                    </div>
                  );
                }
                const title =
                  v.title ||
                  [v.makerName, v.modelName, v.variantName].filter(Boolean).join(" ") ||
                  "Vehicle";
                const thumb = v.thumbnailUrl || v.image;
                return (
                  <div
                    key={v.id || idx}
                    className="h-14 rounded-xl border border-white/15 bg-white/5 px-2.5 flex items-center gap-2.5 relative group"
                  >
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-black/40 shrink-0 flex items-center justify-center">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <CarFront className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-white truncate">{title}</p>
                      {v.price != null && (
                        <p className="text-[11px] font-bold text-fourth truncate">
                          ₹{Number(v.price).toLocaleString("en-IN")}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCompare(v.id)}
                      className="p-1 rounded-full bg-white/10 text-gray-300 hover:bg-white/20 hover:text-white transition-colors shrink-0 cursor-pointer"
                      aria-label={`Remove ${title}`}
                    >
                      <X size={12} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Global Popup */}
      <VehicleComparePopup
        isOpen={isOpen}
        onClose={closeCompare}
        selectedVehicle={selectedVehicle}
      />
    </>
  );
}
