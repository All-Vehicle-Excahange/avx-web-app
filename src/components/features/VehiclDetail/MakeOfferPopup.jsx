"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { X, CarFront } from "lucide-react";
import Button from "@/components/ui/button";
import { sendInquary } from "@/services/vehicle.service";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/useAuthStore";
import {
  trackMakeOfferOptionSelected,
  trackMakeOfferSubmitted,
  trackInquirySubmitted,
} from "@/lib/amplitude";
import { event, customEvent } from "@/lib/fpixel";
import {
  trackInquirySubmit,
  trackMakeOfferOptionSelected as trackGaMakeOfferOptionSelected,
  trackMakeOfferSubmitted as trackGaMakeOfferSubmitted,
} from "@/lib/gtag";
import Link from "next/link";
import { buildVehicleImageAlt } from "@/lib/vehicleImage";

export default function MakeOfferPopup({
  isOpen,
  onClose,
  vehicle,
  summary,
  onSuccess,
  onRequireAuth,
}) {
  const queryClient = useQueryClient();
  const [offerPrice, setOfferPrice] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isClosing, setIsClosing] = useState(false);
  const [pendingSubmit, setPendingSubmit] = useState(false);
  const [isAutoSubmitting, setIsAutoSubmitting] = useState(false);

  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);

  useEffect(() => {
    if (isLoggedIn && pendingSubmit) {
      setPendingSubmit(false);
      setIsAutoSubmitting(true);
      handleSendOffer();
    }
  }, [isLoggedIn, pendingSubmit]);

  const vehicleId = vehicle?._id || vehicle?.id;
  const vehicleOwnerRole = vehicle?.vehicleOwner?.userRole || "USER";
  const vehicleName =
    `${vehicle?.yearOfMfg || vehicle?.year || ""} ${vehicle?.makerName || ""} ${vehicle?.modelName || ""} ${vehicle?.variantName || ""}`.trim();
  const city =
    summary?.address?.city ||
    vehicle?.vehicleAddress?.city ||
    vehicle?.cityName ||
    "";
  const state =
    summary?.address?.state ||
    vehicle?.vehicleAddress?.state ||
    vehicle?.stateName ||
    "";
  const sellerType = vehicle?.sellerType || vehicleOwnerRole || "";
  const listedPrice = vehicle?.price || 0;

  const offerBaseProps = () => ({
    vehicle_id: vehicleId,
    vehicle_name: vehicleName || "Vehicle Details",
    seller_type: sellerType,
    source: "vdp",
    listed_price: listedPrice || undefined,
    city: city || undefined,
    state: state || undefined,
  });

  const handleClose = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      setSubmitError("");
      onClose();
    }, 150);
  }, [onClose]);

  useEffect(() => {
    const preventScroll = (e) => {
      // Allow scrolling inside the modal's scrollable areas
      const isScrollableContent = e.target.closest('.custom-scrollbar');
      if (isScrollableContent) return;
      if (e.cancelable) {
        e.preventDefault();
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    if (isOpen) {
      setIsLoading(false);
      setMessage("");

      // Start with empty offer (unless resuming a pending submit after login)
      if (!pendingSubmit) {
        setOfferPrice("");
      }

      window.addEventListener("wheel", preventScroll, { passive: false });
      window.addEventListener("touchmove", preventScroll, { passive: false });
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      window.removeEventListener("wheel", preventScroll);
      window.removeEventListener("touchmove", preventScroll);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, vehicle, handleClose]);

  // Format price exactly like listed price with commas
  const formatPrice = (num) => {
    if (!num) return "₹0";
    return "₹" + num.toLocaleString("en-IN");
  };

  const step = listedPrice < 500000 ? 1000 : 5000;
  let option1 = Math.round((listedPrice * 0.9) / step) * step;
  let option2 = Math.round((listedPrice * 0.93) / step) * step;
  let option3 = Math.round((listedPrice * 0.96) / step) * step;

  // Ensure strict uniqueness for very low prices
  if (option1 === option2) option1 = option2 - step;
  if (option2 === option3) option3 = option2 + step;

  const offerOptionForPrice = (price) => {
    if (price === option1) return "90_pct";
    if (price === option2) return "93_pct";
    if (price === option3) return "96_pct";
    return "custom";
  };

  const handlePresetOption = (opt, offerOption) => {
    setOfferPrice(opt.toString());
    const optionProps = {
      ...offerBaseProps(),
      offer_price: opt,
      offer_option: offerOption,
    };
    trackMakeOfferOptionSelected(optionProps);
    trackGaMakeOfferOptionSelected(optionProps);
  };

  const currentOffer = Number(offerPrice) || 0;
  const isOfferTooHigh = currentOffer > listedPrice;
  const minOfferPrice = Math.round(listedPrice * 0.7);
  const isOfferTooLow = currentOffer > 0 && currentOffer < minOfferPrice;
  const hasError = isOfferTooHigh || isOfferTooLow;
  const displayValue = offerPrice ? currentOffer.toLocaleString("en-IN") : "";

  const inputRef = useRef(null);

  const handlePriceChange = (e) => {
    const target = e.target;
    const cursor = target.selectionStart;
    const oldVal = target.value;

    // Count how many digits were before the cursor
    let digitsBeforeCursor = 0;
    for (let i = 0; i < cursor; i++) {
      if (/\d/.test(oldVal[i])) digitsBeforeCursor++;
    }

    const rawVal = oldVal.replace(/\D/g, "");
    setOfferPrice(rawVal);

    // Restore cursor position after the component re-renders with the formatted value
    window.requestAnimationFrame(() => {
      if (inputRef.current) {
        const newVal = inputRef.current.value;
        let newCursor = 0;
        let digitsCounted = 0;
        for (let i = 0; i < newVal.length; i++) {
          if (digitsCounted === digitsBeforeCursor) break;
          if (/\d/.test(newVal[i])) {
            digitsCounted++;
          }
          newCursor = i + 1;
        }
        inputRef.current.setSelectionRange(newCursor, newCursor);
      }
    });
  };

  const handleSendOffer = async () => {
    if (hasError) return;

    if (!isLoggedIn) {
      setPendingSubmit(true);
      if (onRequireAuth) onRequireAuth();
      return;
    }

    if (!currentOffer || currentOffer <= 0 || !vehicleId) return;
    try {
      setSubmitError("");
      setIsLoading(true);
      const payload = {
        inquiryTitle: `Offer: ₹${currentOffer.toLocaleString("en-IN")}`,
        inquiryDescription:
          message.trim() ||
          `I would like to make an offer of ₹${currentOffer.toLocaleString("en-IN")} for this vehicle.`,
      };
      const res = await sendInquary(vehicleId, payload);
      if (res?.success === false) {
        throw new Error(res?.message || "Failed to send offer. Please try again.");
      }

      const makeOfferSubmittedProps = {
        ...offerBaseProps(),
        offer_price: currentOffer,
        offer_option: offerOptionForPrice(currentOffer),
        has_message: Boolean(message.trim()),
      };
      trackMakeOfferSubmitted(makeOfferSubmittedProps);
      trackGaMakeOfferSubmitted(makeOfferSubmittedProps);

      trackInquirySubmitted({
        vehicle_id: vehicleId,
        vehicle_name: vehicleName || "Vehicle Inquiry",
        inquiry_type: `Make Offer: ₹${currentOffer.toLocaleString("en-IN")}`,
        seller_type: sellerType,
      });

      // Meta Pixel: Inquiry + Lead only after successful submit
      customEvent("Inquiry", {
        content_type: "vehicle",
        content_ids: [String(vehicleId)],
        content_name: vehicleName || "Vehicle Inquiry",
        seller_type: sellerType || "",
        offer_price: currentOffer,
      });
      event("Lead", {
        content_type: "vehicle",
        content_ids: [String(vehicleId)],
        content_name: vehicleName || "Vehicle Inquiry",
        value: currentOffer,
        currency: "INR",
      });

      // GA4: same inquiry_submit funnel as Send Inquiry
      trackInquirySubmit({
        vehicle_id: vehicleId,
        vehicle_name: vehicleName || "Vehicle Inquiry",
        inquiry_type: `Make Offer: ₹${currentOffer.toLocaleString("en-IN")}`,
        seller_type: sellerType,
      });

      // Invalidate queries to reflect the new inquiry
      queryClient.invalidateQueries({
        queryKey: ["inquiry-eligibility", vehicleId],
      });
      queryClient.invalidateQueries({
        queryKey: ["vehicle-overview", vehicleId],
      });

      if (onSuccess) onSuccess();
      handleClose();
    } catch (error) {
      console.error("Failed to send offer:", error);
      setSubmitError(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to send offer. Please try again.",
      );
    } finally {
      setIsLoading(false);
      setIsAutoSubmitting(false);
    }
  };

  if ((!isOpen && !isClosing) || isAutoSubmitting) return null;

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
          onClick={handleClose}
          className="absolute top-4 right-4 z-20 p-1 rounded-full bg-primary text-secondary hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="p-4 md:p-5 flex-1 overflow-y-auto custom-scrollbar text-primary overscroll-contain">
          {/* VEHICLE INFO */}
          <div className="flex items-center gap-4 border-b border-third/10 pb-4 mb-4">
            <div className="relative w-16 h-12 rounded-lg overflow-hidden shrink-0 bg-secondary/50 flex items-center justify-center">
              {vehicle?.thumbnailUrl || vehicle?.image ? (
                <Image
                  src={vehicle?.thumbnailUrl || vehicle?.image}
                  alt={buildVehicleImageAlt(vehicle)}
                  fill
                  className="object-cover"
                />
              ) : (
                <CarFront className="w-6 h-6 text-third" />
              )}
            </div>
            <div className="pr-12">
              <h3 className="font-bold text-[15px] leading-tight text-primary">
                {vehicle?.makerName} {vehicle?.modelName} {vehicle?.variantName}{" "}
                {vehicle?.yearOfMfg || vehicle?.year}
              </h3>
              <p className="text-primary/60 text-xs mt-1">
                {vehicle?.location || "India"} · Used vehicle
              </p>
            </div>
          </div>

          <div className="mb-4">
            <p className="text-primary/60 text-xs mb-1">Seller&apos;s listed price</p>
            <p className="text-2xl font-semibold text-primary">
              ₹{listedPrice.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="mb-4">
            <p className="text-primary/60 text-xs mb-2">Your offer price</p>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary/60 font-medium">
                ₹
              </span>
              <input
                ref={inputRef}
                type="text"
                value={displayValue}
                onChange={handlePriceChange}
                className={`w-full bg-transparent border rounded-xl py-3 pl-8 pr-4 text-primary font-semibold outline-none transition-colors ${hasError
                  ? "border-red-500 focus:border-red-500 bg-red-500/5"
                  : "border-third/20 focus:border-fourth"
                  }`}
                placeholder="Enter offer amount"
              />
            </div>
            {isOfferTooHigh && (
              <p className="text-red-500 text-xs mt-2 font-medium ml-1">
                Offer price cannot exceed the listed price.
              </p>
            )}
            {isOfferTooLow && (
              <p className="text-red-500 text-xs mt-2 font-medium ml-1">
                Offer price is too low.
              </p>
            )}

            {/* QUICK OPTIONS */}
            <div className="mt-3">
              <p className="text-primary/60 text-xs mb-2">Suggested price</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { opt: option1, key: "90_pct" },
                { opt: option2, key: "93_pct" },
                { opt: option3, key: "96_pct" },
              ].map(({ opt, key }) => (
                <button
                  key={key}
                  onClick={() => handlePresetOption(opt, key)}
                  className={`py-2 rounded-lg border text-sm font-medium cursor-pointer transition-colors ${Number(offerPrice) === opt
                    ? "bg-third/10 border-third/50 text-primary"
                    : "bg-transparent border-third/20 text-primary/70 hover:bg-third/5"
                    }`}
                >
                  {formatPrice(opt)}
                </button>
              ))}
              </div>
            </div>
          </div>

          {/* MESSAGE FIELD */}
          <div className="mb-4">
            <p className="text-primary/60 text-xs mb-2">
              Message <span className="opacity-70">(Optional)</span>
            </p>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-transparent border border-third/20 rounded-xl py-3 px-4 text-primary text-sm outline-none focus:border-fourth transition-colors resize-none custom-scrollbar"
              placeholder="I'm interested in this vehicle..."
              rows={2}
            />
          </div>

          {/* SUBMIT ERROR */}
          {submitError && (
            <p className="text-xs font-medium text-rose-400">
              {submitError}
            </p>
          )}

          {/* ACTIONS */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-end gap-2.5 pt-2 mt-auto">
            <Link href="/download" className="mr-auto shrink-0">
              <Button
                showIcon={false}
                variant="ghost"
                size="sm"
                className="whitespace-nowrap px-4"
              >
                <span className="hidden sm:inline">Chat with consultant</span>
                <span className="sm:hidden">Chat</span>
              </Button>
            </Link>
            <Button
              showIcon={false}
              variant="outlineSecondary"
              onClick={handleClose}
              disabled={isLoading}
              size="sm"
              className="whitespace-nowrap shrink-0"
            >
              Cancel
            </Button>
            <Button
              showIcon={false}
              variant="ghost"
              onClick={handleSendOffer}
              loading={isLoading}
              locked={!currentOffer || currentOffer <= 0 || hasError}
              size="sm"
              className="whitespace-nowrap shrink-0 min-w-[118px]"
            >
              {isLoading ? "Sending..." : "Send Offer"}
            </Button>
          </div>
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
