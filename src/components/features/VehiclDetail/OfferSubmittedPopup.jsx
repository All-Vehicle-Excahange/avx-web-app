"use client";

import React, { useEffect, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  CarFront,
  CheckCircle2,
  Send,
  Users,
  MessageCircle,
} from "lucide-react";
import { buildVehicleImageAlt } from "@/lib/vehicleImage";
import { useQuery } from "@tanstack/react-query";
import { getOfferVehicles } from "@/services/vehicle.service";
import { generateInspectionCoupon } from "@/services/inspection.service";
import InspectionCouponPopup from "./InspectionCouponPopup";

export default function OfferSubmittedPopup({ isOpen, onClose, vehicle }) {
  const [isClosing, setIsClosing] = useState(false);
  const [generatedCoupon, setGeneratedCoupon] = useState(null);
  const [showCouponPopup, setShowCouponPopup] = useState(false);

  const { data: offerData } = useQuery({
    queryKey: ["offer-vehicles", { pageNo: 1, size: 4 }],
    queryFn: () => getOfferVehicles({ pageNo: 1, size: 4 }),
    staleTime: 1000 * 60 * 5,
  });
  const isChristmasLive = (offerData?.data ?? offerData)?.isLive === true;

  const handleClose = useCallback(async () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose?.();
    }, 150);

    if (!isChristmasLive) return;

    try {
      const res = await generateInspectionCoupon();
      const couponData = res?.data || res;
      if (couponData?.code) {
        setGeneratedCoupon(couponData);
        setShowCouponPopup(true);
      }
    } catch (err) {
      console.error("Failed to generate inspection coupon:", err);
    }
  }, [onClose, isChristmasLive]);

  const handleFindNextRide = useCallback(() => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("shouldGenerateInspectionCoupon", "true");
    }
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose?.();
    }, 150);
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen && !isClosing) {
    return (
      <InspectionCouponPopup
        isOpen={showCouponPopup}
        onClose={() => setShowCouponPopup(false)}
        coupon={generatedCoupon}
      />
    );
  }

  const makeModel = [vehicle?.makerName, vehicle?.modelName]
    .filter(Boolean)
    .join(" ");
  const fullVehicleTitle =
    [
      vehicle?.yearOfMfg || vehicle?.year || "",
      vehicle?.makerName || "",
      vehicle?.modelName || "",
      vehicle?.variantName || "",
    ]
      .filter(Boolean)
      .join(" ")
      .trim() || "Selected Vehicle";
  const displayName = makeModel || fullVehicleTitle;

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overscroll-contain"
      onClick={handleClose}
      style={{
        animation: isClosing
          ? "modalBackdropOut 0.15s ease-in forwards"
          : "modalBackdropIn 0.15s ease-out",
      }}
    >
      <div
        className="relative w-full max-w-md max-h-[90vh] bg-secondary border border-third/20 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
        style={{
          animation: isClosing
            ? "modalCardOut 0.15s ease-in forwards"
            : "modalCardIn 0.15s ease-out",
        }}
      >
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 z-20 p-1 rounded-full bg-primary text-secondary hover:bg-primary/90 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <div className="p-5 md:p-6 flex-1 overflow-y-auto custom-scrollbar text-primary overscroll-contain space-y-5">
          {/* Success Header */}
          <div className="flex flex-col items-center text-center space-y-2 pt-1">
            <div className="w-12 h-12 rounded-full bg-fourth/15 border border-fourth/30 flex items-center justify-center text-fourth">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-primary font-primary">
              Your offer is submitted!
            </h3>
            <p className="text-xs text-third">
              And we&apos;ve made your search easier.
            </p>
          </div>

          {/* Selected Vehicle Card */}
          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-primary/5 border border-third/15">
            {vehicle?.thumbnailUrl || vehicle?.image ? (
              <div className="relative w-16 h-12 rounded-lg overflow-hidden shrink-0 bg-white">
                <Image
                  src={vehicle?.thumbnailUrl || vehicle?.image}
                  alt={buildVehicleImageAlt(vehicle)}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="w-16 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <CarFront className="w-6 h-6 text-third" />
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-sm font-bold text-primary truncate">
                {displayName}
              </p>
              <p className="text-[11px] text-third">Your selected vehicle</p>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-fourth/15 border border-fourth/30 text-fourth text-[11px] font-semibold">
                Offer received
              </span>
            </div>
          </div>

          {/* Info Copy */}
          <div className="space-y-2.5 text-xs sm:text-[13px] leading-relaxed">
            <h4 className="text-sm font-bold text-primary">
              More options. Less searching.
            </h4>
            <p className="text-primary/85">
              We understand your excitement about buying your next ride!
            </p>
            <p className="text-primary/85">
              That&apos;s why we&apos;ve shared your inquiry with other Reecomm consultants
              who have{" "}
              <span className="font-semibold text-primary">
                {makeModel || "similar"}
              </span>{" "}
              vehicles available.
            </p>
            <p className="text-primary/85">
              Now, interested consultants can connect with you and help you explore more options.
            </p>
          </div>

          {/* What happens next */}
          <div className="space-y-2.5 pt-1">
            <p className="text-xs font-bold text-primary">What happens next?</p>
            <div className="space-y-2 text-xs text-primary/85">
              <div className="flex items-center gap-2.5">
                <Send className="w-3.5 h-3.5 text-fourth shrink-0" />
                <span>Your inquiry is shared with matching consultants.</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Users className="w-3.5 h-3.5 text-fourth shrink-0" />
                <span>Interested consultants can accept your request.</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MessageCircle className="w-3.5 h-3.5 text-fourth shrink-0" />
                <span>You can connect with the consultants who respond.</span>
              </div>
            </div>
          </div>

          {/* Primary Theme CTA -> My Activity / Send Inquiry tab */}
          <Link
            href="/user/details/sent-inquiries"
            onClick={handleFindNextRide}
            className="block w-full py-3.5 px-4 rounded-xl bg-fourth hover:bg-fourth/90 active:scale-[0.99] text-white text-center transition-all cursor-pointer shadow-lg border border-fourth/40"
          >
            <span className="block text-sm sm:text-base font-bold">
              Let&apos;s find your next ride!
            </span>
            <span className="block text-[11px] text-white/85 mt-0.5">
              Buy smart. Sell fair. Move forward.
            </span>
          </Link>
        </div>
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes modalBackdropIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes modalBackdropOut { from { opacity: 1; } to { opacity: 0; } }
        @keyframes modalCardIn { from { opacity: 0; transform: scale(0.95) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes modalCardOut { from { opacity: 1; transform: scale(1) translateY(0); } to { opacity: 0; transform: scale(0.95) translateY(10px); } }
      `,
        }}
      />
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(modalContent, document.body)
    : null;
}
