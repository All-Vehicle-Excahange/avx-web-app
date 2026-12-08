"use client";

import Button from "@/components/ui/button";
import { Star, MapPin, Loader2, ExternalLink, Pencil, Phone, AlertCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useAuthStore } from "@/stores/useAuthStore";
import LoginPopup from "@/components/auth/LoginPopup";
import SendInquaryPopup from "./SendInquaryPopup";
import CallSellerPopup from "./CallSellerPopup";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getInquiryEligibilityQuery } from "@/queries/vehicle.queries";
import {
  createVehicleCallLead,
  getVehicleOwnerContact,
} from "@/services/vehicle.service";
import DownloadAppPopup from "@/components/ui/DownloadAppPopup";
import RequestAlredySentPopup from "./RequestAlredySentPopup";
import MakeOfferPopup from "./MakeOfferPopup";
import OfferSubmittedPopup from "./OfferSubmittedPopup";
import NoPrefetchLink from "@/components/ui/NoPrefetchLink";
import { useRouter } from "next/router";
import {
  trackInquiryClick,
  trackMakeOfferInitiated as trackGaMakeOfferInitiated,
  trackCallInitiated as trackGaCallInitiated,
  trackCallSubmitted as trackGaCallSubmitted,
} from "@/lib/gtag";
import {
  trackInquiryInitiated,
  trackInquirySubmitted,
  trackInquiryLoginRequired,
  trackMakeOfferInitiated,
  trackCallInitiated,
  trackCallSubmitted,
} from "@/lib/amplitude";
import { event, customEvent } from "@/lib/fpixel";

export default function VehicleSummaryRight({
  vehicle,
  summary,
  adId,
  sponsored,
  billingType,
  onRequestInspection,
  isCheckingInspection,
}) {
  const queryClient = useQueryClient();
  const { push } = useRouter();
  const vehicleId = vehicle?.id;
  const vehicleOwnerRole = vehicle?.vehicleOwner?.userRole || "USER";
  const isConsultant = vehicleOwnerRole === "CONSULTATION";
  const isTierActive = isConsultant
    ? (summary?.isActiveTier !== undefined
      ? summary.isActiveTier !== false
      : vehicle?.isActiveTier !== undefined
        ? vehicle.isActiveTier !== false
        : true)
    : true;

  const rawPrice = Number(vehicle?.price) || 0;
  const rawDisplayPrice = vehicle?.displayPrice ? Number(vehicle?.displayPrice) : null;
  const discountPercent = (() => {
    if (!rawPrice || !rawDisplayPrice) return null;
    const max = Math.max(rawPrice, rawDisplayPrice);
    const min = Math.min(rawPrice, rawDisplayPrice);
    if (max === min) return null;
    return Math.round(((max - min) / max) * 100);
  })();
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isCallPopupOpen, setIsCallPopupOpen] = useState(false);
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const [isMakeOfferOpen, setIsMakeOfferOpen] = useState(false);
  const [isOfferSuccess, setIsOfferSuccess] = useState(false);
  const [isOfferSubmittedOpen, setIsOfferSubmittedOpen] = useState(false);
  const [isAlreadySentOpen, setIsAlreadySentOpen] = useState(false);
  const [inquiryStatus, setInquiryStatus] = useState(null);
  const [localInquiryCount, setLocalInquiryCount] = useState(
    vehicle?.totalInquiryCount || 0,
  );

  const [loading, setLoading] = useState(false);
  const pendingAction = useRef(null);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const user = useAuthStore((state) => state.user);

  const isOwner = Boolean(
    user &&
    (
      (user?.id && vehicle?.vehicleOwner?.id && String(user.id) === String(vehicle.vehicleOwner.id)) ||
      (user?.id && vehicle?.userId && String(user.id) === String(vehicle.userId)) ||
      (user?.consultantId && vehicle?.consultantId && String(user.consultantId) === String(vehicle.consultantId)) ||
      (user?.consultationId && vehicle?.consultantId && String(user.consultationId) === String(vehicle.consultantId)) ||
      (user?.id && vehicle?.consultantId && String(user.id) === String(vehicle.consultantId)) ||
      (user?.id && vehicle?.consultationId && String(user.id) === String(vehicle.consultationId)) ||
      (user?.phone && vehicle?.vehicleOwner?.phone && user.phone === vehicle.vehicleOwner.phone) ||
      (user?.mobile && vehicle?.vehicleOwner?.phone && user.mobile === vehicle.vehicleOwner.phone) ||
      (user?.phoneNumber && vehicle?.vehicleOwner?.phone && user.phoneNumber === vehicle.vehicleOwner.phone)
    )
  );

  useEffect(() => {
    console.log("=== VehicleSummaryRight Owner Debug ===", {
      user,
      userId: user?.id,
      userConsultantId: user?.consultantId || user?.consultationId,
      userPhone: user?.phone || user?.mobile || user?.phoneNumber,
      vehicleOwner: vehicle?.vehicleOwner,
      vehicleOwnerId: vehicle?.vehicleOwner?.id,
      vehicleUserId: vehicle?.userId,
      vehicleConsultantId: vehicle?.consultantId || vehicle?.consultationId,
      vehicleOwnerPhone: vehicle?.vehicleOwner?.phone,
      isOwnerResult: isOwner,
    });
  }, [user, vehicle, isOwner]);

  const {
    data: eligibilityData,
    refetch: refetchEligibility,
  } = useQuery({
    ...getInquiryEligibilityQuery(vehicleId),
    enabled: !!vehicleId && isLoggedIn,
  });

  const hasActiveInquiry = eligibilityData &&
    eligibilityData.inquiryStatus !== "CLOSED_BY_VEHICLE_OWNER" &&
    eligibilityData.inquiryStatus !== "CLOSED_BY_INQUIRER";

  useEffect(() => {
    setLocalInquiryCount(vehicle?.totalInquiryCount || 0);
  }, [vehicle?.totalInquiryCount]);

  const handleInquirySuccess = () => {
    setLocalInquiryCount((prev) => prev + 1);

    // Invalidate inquiry caches to reflect the new inquiry elsewhere immediately
    queryClient.invalidateQueries({ queryKey: ["inquiries"] });
    queryClient.invalidateQueries({ queryKey: ["my-inquiries"] });
    queryClient.invalidateQueries({ queryKey: ["inquiries-infinite"] });
    queryClient.invalidateQueries({ queryKey: ["my-inquiries-infinite"] });

    // Refresh eligibility state so it knows we have an active inquiry
    refetchEligibility();
  };

  const handleRequestInspectionClick = () => {
    const el = document.getElementById("inspect-before-you-buy");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (onRequestInspection) {
      onRequestInspection();
    } else {
      setIsDownloadOpen(true);
    }
  };

  const handleRequestInquiry = async () => {
    if (!vehicleId) return;

    // Track GA4 inquire_initiated Event
    const vehicleName = `${vehicle?.yearOfMfg || ""} ${vehicle?.makerName || ""} ${vehicle?.modelName || ""} ${vehicle?.variantName || ""}`.trim();
    trackInquiryClick({
      vehicle_id: vehicleId,
      vehicle_name: vehicleName || "Vehicle Details",
      seller_type: vehicle?.sellerType || vehicleOwnerRole,
    });

    if (!isLoggedIn) {
      setIsPopupOpen(true);
      return;
    }

    setLoading(true);
    try {
      let data = eligibilityData;
      if (data === undefined || data === null) {
        const refetched = await refetchEligibility();
        data = refetched.data;
      }

      if (
        data === null ||
        data?.inquiryStatus === "CLOSED_BY_VEHICLE_OWNER" ||
        data?.inquiryStatus === "CLOSED_BY_INQUIRER"
      ) {
        setIsPopupOpen(true);
      } else {
        setInquiryStatus(data?.inquiryStatus || "PENDING");
        setIsAlreadySentOpen(true);
      }
    } catch (error) {
      console.error("Error checking inquiry eligibility:", error);
      setIsPopupOpen(true); // Fallback
    } finally {
      setLoading(false);
    }
  };

  const onSendInquiryClick = (source = "vdp") => {
    const vehicleName =
      `${vehicle?.yearOfMfg || ""} ${vehicle?.makerName || ""} ${vehicle?.modelName || ""} ${vehicle?.variantName || ""}`.trim();
    trackInquiryInitiated({
      vehicle_id: vehicleId || vehicle?.id,
      vehicle_name: vehicleName || "Vehicle Details",
      seller_type: vehicle?.sellerType || vehicleOwnerRole || "",
      source,
      is_logged_in: Boolean(isLoggedIn),
    });

    handleRequestInquiry();
  };

  const handleCallButtonClick = async () => {
    if (vehicle?.isVehicleSold) return;

    const vehicleTitle =
      `${vehicle?.yearOfMfg || ""} ${vehicle?.makerName || ""} ${vehicle?.modelName || ""} ${vehicle?.variantName || ""}`.trim() ||
      "Vehicle Details";

    // Track Amplitude inquiry_initiated on Call Button click
    trackInquiryInitiated({
      vehicle_id: vehicleId || vehicle?.id,
      vehicle_name: vehicleTitle,
      seller_type: vehicle?.sellerType || vehicleOwnerRole || "",
      source: "call_button",
      is_logged_in: Boolean(isLoggedIn),
    });

    if (!isLoggedIn) {
      pendingAction.current = "call";
      trackInquiryLoginRequired({
        vehicle_id: vehicleId || vehicle?.id,
        vehicle_name: vehicleTitle,
        source: "vdp",
      });
      useAuthStore.getState().setAuthFunnelContext?.({
        entry_context: "vehicle_detail",
        trigger_action: "call_seller",
        user_role_intent: "buyer",
      });
      setIsLoginOpen(true);
      return;
    }

    const isSmallScreen =
      typeof window !== "undefined" &&
      (window.innerWidth < 1024 ||
        /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        ));

    const inquiryType =
      vehicleOwnerRole === "CONSULTATION" ? "Call Consultant" : "Call Seller";

    const callInitiatedProps = {
      vehicle_id: vehicleId,
      vehicle_name: vehicleTitle,
      inquiry_type: inquiryType,
      seller_type: vehicleOwnerRole,
      is_logged_in: Boolean(isLoggedIn),
    };
    trackCallInitiated(callInitiatedProps);
    trackGaCallInitiated(callInitiatedProps);

    setLoading(true);
    let targetPhone =
      summary?.phone ||
      summary?.phoneNumber ||
      summary?.mobileNumber ||
      summary?.mobile ||
      summary?.contactNumber ||
      summary?.user?.phoneNumber ||
      summary?.user?.phone ||
      vehicle?.vehicleOwner?.phone ||
      vehicle?.vehicleOwner?.phoneNumber ||
      vehicle?.vehicleOwner?.mobile ||
      vehicle?.phone ||
      vehicle?.mobile ||
      "";

    try {
      const promises = [];
      if (vehicleId) {
        promises.push(createVehicleCallLead(vehicleId));
      }
      if (!targetPhone && vehicleId) {
        promises.push(
          getVehicleOwnerContact(vehicleId).then((res) => {
            const fetched =
              res?.data?.phoneNumber ||
              res?.data?.phone ||
              res?.data?.mobile ||
              "";
            if (fetched) targetPhone = fetched;
          })
        );
      }
      if (promises.length > 0) {
        await Promise.allSettled(promises);
      }
    } catch (err) {
      console.error("Error creating vehicle call lead:", err);
    } finally {
      setLoading(false);
      const cleanPhone = targetPhone
        ? String(targetPhone).replace(/[^0-9+]/g, "")
        : "";

      if (isSmallScreen && cleanPhone) {
        const inquiryType =
          vehicleOwnerRole === "CONSULTATION" ? "Call Consultant" : "Call Seller";

        const callSubmittedProps = {
          vehicle_id: vehicleId,
          vehicle_name: vehicleTitle,
          inquiry_type: inquiryType,
          seller_type: vehicleOwnerRole,
        };
        trackCallSubmitted(callSubmittedProps);
        trackGaCallSubmitted(callSubmittedProps);
        event("Lead", {
          content_type: "vehicle",
          content_ids: [String(vehicleId)],
          content_name: vehicleTitle || "Vehicle Call",
        });
        event("Contact", {
          content_type: "vehicle",
          content_ids: [String(vehicleId)],
          content_name: vehicleTitle || "Vehicle Call",
        });

        window.location.href = `tel:${cleanPhone}`;
      } else {
        setIsCallPopupOpen(true);
      }
    }
  };

  const handleAuthSuccess = () => {
    setIsLoginOpen(false);
    if (pendingAction.current === "call") {
      pendingAction.current = null;
      handleCallButtonClick();
    } else if (pendingAction.current === "request") {
      pendingAction.current = null;
      handleRequestInquiry();
    } else if (pendingAction.current === "make_offer") {
      pendingAction.current = null;
      openMakeOffer();
    }
  };

  const openMakeOffer = () => {
    if (hasActiveInquiry || vehicle?.isVehicleSold) return;

    const vehicleName =
      `${vehicle?.yearOfMfg || ""} ${vehicle?.makerName || ""} ${vehicle?.modelName || ""} ${vehicle?.variantName || ""}`.trim();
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

    const makeOfferInitiatedProps = {
      vehicle_id: vehicleId || vehicle?.id,
      vehicle_name: vehicleName || "Vehicle Details",
      seller_type: sellerType,
      source: "vdp",
      listed_price: vehicle?.price,
      city: city || undefined,
      state: state || undefined,
      is_logged_in: Boolean(isLoggedIn),
    };
    trackMakeOfferInitiated(makeOfferInitiatedProps);
    trackGaMakeOfferInitiated(makeOfferInitiatedProps);

    trackInquiryInitiated({
      vehicle_id: vehicleId || vehicle?.id,
      vehicle_name: vehicleName || "Vehicle Details",
      seller_type: sellerType,
      source: "make_offer_popup",
      is_logged_in: Boolean(isLoggedIn),
    });

    trackInquiryClick({
      vehicle_id: vehicleId || vehicle?.id,
      vehicle_name: vehicleName || "Vehicle Details",
      seller_type: sellerType,
    });

    setIsMakeOfferOpen(true);
  };

  useEffect(() => {
    if (isLoggedIn && pendingAction.current === "call") {
      pendingAction.current = null;
      handleCallButtonClick();
    } else if (isLoggedIn && pendingAction.current === "request") {
      pendingAction.current = null;
      handleRequestInquiry();
    } else if (isLoggedIn && pendingAction.current === "make_offer") {
      pendingAction.current = null;
      openMakeOffer();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  return (
    <>
      <aside className="relative text-primary rounded-2xl shadow-xl overflow-hidden border border-third/60">
        <div className="relative z-10 p-6 space-y-4">
          {/* HEADER + SELLER INFO — unified block with even spacing */}
          <div className="flex flex-col gap-3">

            {vehicleOwnerRole === "CONSULTATION" ? (
              <>
                {/* Label row + Visit Storefront + Edit button on same line */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs uppercase tracking-[0.1em] text-fourth font-bold">
                    Listed By Auto Consult
                  </span>
                  <div className="flex items-center gap-2">
                    {isOwner && (
                      <Button
                        variant="ghost"
                        onClick={() => setIsDownloadOpen(true)}
                        size="sm"
                        className="py-1 px-2.5 text-xs border border-white/20 hover:bg-white/10 rounded-lg flex items-center gap-1"
                      >
                        <Pencil size={12} className="mr-0.5" /> Edit
                      </Button>
                    )}
                    {summary?.consultationName && (
                      isTierActive ? (
                        <NoPrefetchLink
                          href={`/auto-consultant/${summary?.username || 1}`}
                          className="text-xs text-white font-semibold underline underline-offset-2 decoration-blue-400/70 hover:decoration-blue-400 transition-all flex items-center gap-0.5 shrink-0"
                          title="Visit Storefront"
                        >
                          Visit Storefront
                          <ExternalLink size={11} className="inline" />
                        </NoPrefetchLink>
                      ) : (
                        <span
                          className="text-xs text-white/40 font-semibold underline underline-offset-2 decoration-white/20 cursor-not-allowed pointer-events-none opacity-50 flex items-center gap-0.5 shrink-0"
                          title="Unavailable"
                        >
                          Visit Storefront
                          <ExternalLink size={11} className="inline" />
                        </span>
                      )
                    )}
                  </div>
                </div>

                {/* Consultant name — clickable → storefront */}
                {isTierActive ? (
                  <NoPrefetchLink
                    href={`/auto-consultant/${summary?.username || 1}`}
                    className="text-xl font-bold text-primary leading-tight -mt-1 hover:underline underline-offset-2 decoration-primary/50 transition-all capitalize"
                  >
                    {summary?.consultationName || "Auto Consultant"}
                  </NoPrefetchLink>
                ) : (
                  <h3 className="text-xl font-bold text-primary leading-tight -mt-1 cursor-default select-text capitalize">
                    {summary?.consultationName || "Auto Consultant"}
                  </h3>
                )}

                {/* Stats row */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm">
                    <Star className="text-yellow-400" size={16} />
                    <span className="font-medium text-primary">
                      {summary?.averageRating || 0}
                    </span>
                    <span className="text-third">
                      | {summary?.soldVehiclesCount || 0} Sold Vehicles
                    </span>
                  </div>
                  <p className="flex items-start gap-2 text-sm text-third">
                    <MapPin size={14} className="mt-0.5 shrink-0" />
                    <span className="line-clamp-2">
                      {summary?.address
                        ? `${summary.address.city}, ${summary.address.state}`
                        : "Location not available"}
                    </span>
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs uppercase tracking-[0.1em] text-third font-medium">
                    Private Seller
                  </span>
                  {isOwner && (
                    <Button
                      variant="ghost"
                      onClick={() => setIsDownloadOpen(true)}
                      size="sm"
                      className="py-1 px-2.5 text-xs border border-white/20 hover:bg-white/10 rounded-lg flex items-center gap-1"
                    >
                      <Pencil size={12} className="mr-0.5" /> Edit
                    </Button>
                  )}
                </div>
                <p className="text-xl font-bold text-primary leading-tight -mt-1 capitalize">
                  {[
                    vehicle?.vehicleOwner?.firstname,
                    vehicle?.vehicleOwner?.lastname,
                  ]
                    .filter(Boolean)
                    .join(" ") || "Individual Seller"}
                </p>
                {(vehicle?.vehicleAddress?.city || vehicle?.vehicleAddress?.state) && (
                  <p className="flex capitalize items-start gap-2 text-sm text-third">
                    <MapPin size={14} className="mt-0.5 shrink-0" />
                    <span className="line-clamp-2">
                      {[
                        vehicle.vehicleAddress.town,
                        vehicle.vehicleAddress.city,
                        vehicle.vehicleAddress.state,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </p>
                )}
              </>
            )}

            <h2 className="hidden text-2xl font-bold leading-tight">
              {[vehicle?.makerName, vehicle?.modelName, vehicle?.variantName]
                .filter(Boolean)
                .join(" ") || "-"}
            </h2>
          </div>

          {/* Services — only shown for consultants */}
          {vehicleOwnerRole === "CONSULTATION" && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-primary">
                Services Offered
              </p>
              <div className="flex flex-wrap gap-2">
                {summary?.services?.length > 0 ? (
                  summary.services.map((service, index) => (
                    <span
                      key={index}
                      className="text-xs py-1 px-3 rounded-full border border-third/40 bg-primary/5 text-third font-medium whitespace-nowrap"
                    >
                      {service
                        .replaceAll("_", " ")
                        .toLowerCase()
                        .replace(/\b\w/g, (c) => c.toUpperCase())}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-third">-</span>
                )}
              </div>
            </div>
          )}


          <div className="border-t border-third/40" />

          <div className="space-y-2">
            {(() => {
              const MAX_INQUIRIES = 15;
              const inquiries = localInquiryCount;

              const safeValue = Math.min(inquiries, MAX_INQUIRIES);
              let percentage = (safeValue / MAX_INQUIRIES) * 100;

              if (inquiries > 0 && percentage < 12) {
                percentage = 12;
              }

              return (
                <>
                  <div className="flex justify-between text-sm">
                    <span className="text-third">Current Inquiries</span>
                    <span className="font-semibold text-primary">
                      {inquiries}
                    </span>
                  </div>

                  <div className="w-full h-2 bg-third/30 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <p
                    className={`text-sm font-medium ${inquiries >= MAX_INQUIRIES
                      ? "text-red-500"
                      : inquiries > 10
                        ? "text-orange-500"
                        : inquiries > 0
                          ? "text-green-500"
                          : "text-primary"
                      }`}
                  >
                    {inquiries >= MAX_INQUIRIES
                      ? "Very high demand – Almost booked!"
                      : inquiries > 10
                        ? "High demand – Book soon!"
                        : inquiries > 0
                          ? "Getting attention"
                          : "Available now"}
                  </p>
                </>
              );
            })()}
          </div>

          <div className="border-t border-third/40" />

          {/* UNAVAILABLE NOTICE */}
          {!isTierActive && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-amber-300">
                  Consultant Currently Unavailable
                </p>
                <p className="text-[11px] text-amber-200/70 mt-0.5 leading-tight">
                  Inquiries and Call for this vehicle are temporarily paused.
                </p>
              </div>
            </div>
          )}

          {/* ACTION BUTTONS */}
          <div className={`${isOwner ? "hidden lg:grid grid-cols-2" : "flex flex-col"} gap-2 pt-2`}>
            {isOwner ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  showIcon={false}
                  className="rounded-full"
                  onClick={handleRequestInspectionClick}
                  loading={isCheckingInspection}
                >
                  Request Inspection
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  showIcon={false}
                  onClick={() => push(`/consult/dashboard/ads/create?vehicleId=${vehicleId}`)}
                >
                  Boost Listing
                </Button>
              </>
            ) : (
              <>
                {!vehicle?.isVehicleSold && (
                  <div className="hidden lg:grid grid-cols-2 gap-2 ">
                    <Button
                      variant="outline"
                      size="sm"
                      showIcon={false}
                      className={`rounded-full text-xs whitespace-nowrap px-1 ${!isTierActive
                        ? "!bg-white/5 !text-white/40 !border-white/10 cursor-not-allowed opacity-50 pointer-events-none"
                        : ""
                        }`}
                      onClick={isTierActive ? openMakeOffer : undefined}
                      disabled={!isTierActive || hasActiveInquiry || vehicle?.isVehicleSold}
                      title={!isTierActive ? "Unavailable" : (hasActiveInquiry ? "Offer Already Sent" : "Make An Offer")}
                    >
                      {hasActiveInquiry ? "Offer Already Sent" : "Make An Offer"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      showIcon={false}
                      className={`rounded-full text-xs whitespace-nowrap px-1 ${!isTierActive
                        ? "!bg-white/5 !text-white/40 !border-white/10 cursor-not-allowed opacity-50 pointer-events-none"
                        : ""
                        }`}
                      onClick={isTierActive ? handleRequestInspectionClick : undefined}
                      loading={isCheckingInspection}
                      disabled={!isTierActive}
                      title={!isTierActive ? "Unavailable" : "Request Inspection"}
                    >
                      Request Inspection
                    </Button>
                  </div>
                )}

                {/* CALL BUTTON */}
                <Button
                  variant="ghost"
                  size="sm"
                  showIcon={false}
                  className={`rounded-full w-full ${vehicle?.isVehicleSold ? "hidden lg:flex" : "flex"} items-center justify-center gap-2 ${!isTierActive
                    ? "!bg-white/5 !text-white/40 !border-white/10 cursor-not-allowed opacity-50 pointer-events-none"
                    : ""
                    }`}
                  loading={loading}
                  disabled={!isTierActive || vehicle?.isVehicleSold}
                  onClick={isTierActive ? handleCallButtonClick : undefined}
                  title={!isTierActive ? "Unavailable" : (vehicleOwnerRole === "CONSULTATION" ? "Call Consultant" : "Call Seller")}
                >
                  <Phone size={15} />
                  {vehicle?.isVehicleSold
                    ? "Sold Out"
                    : vehicleOwnerRole === "CONSULTATION"
                      ? "Call Consultant"
                      : "Call Seller"}
                </Button>
              </>
            )}
          </div>
        </div>
      </aside>

      {/* MOBILE STICKY BOTTOM BAR */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-secondary/95 border-t border-third/20 p-3 px-4 flex items-center justify-between lg:hidden backdrop-blur-md shadow-[0_-10px_25px_rgba(0,0,0,0.15)]">
        <div className="flex flex-col justify-center">
          <p className="text-lg sm:text-xl font-bold text-primary leading-tight">
            ₹{rawPrice ? rawPrice.toLocaleString("en-IN") : "0"}
          </p>
          {rawDisplayPrice && (
            <p className="text-[11px] text-third line-through mt-0.5 leading-none font-medium">
              ₹{rawDisplayPrice.toLocaleString("en-IN")}
            </p>
          )}
        </div>

        <div className="flex gap-2">
          {isOwner ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                showIcon={false}
                onClick={handleRequestInspectionClick}
                loading={isCheckingInspection}
              >
                Request Inspection
              </Button>

              <Button
                variant="outline"
                size="sm"
                showIcon={false}
                onClick={() => push(`/consult/dashboard/ads/create?vehicleId=${vehicleId}`)}
              >
                Boost
              </Button>
            </>
          ) : vehicle?.isVehicleSold ? (
            <Button
              variant="ghost"
              size="sm"
              showIcon={false}
              className="rounded-full text-xs px-4 flex items-center justify-center gap-2 opacity-80"
              disabled={true}
            >
              <Phone size={15} />
              Sold Out
            </Button>
          ) : !isTierActive ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs font-medium">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
              <span>Consultant Currently Unavailable</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                showIcon={false}
                className={`rounded-full text-[11px] whitespace-nowrap px-2.5 ${!isTierActive
                  ? "!bg-white/5 !text-white/40 !border-white/10 cursor-not-allowed opacity-50 pointer-events-none"
                  : ""
                  }`}
                onClick={isTierActive ? openMakeOffer : undefined}
                disabled={!isTierActive || hasActiveInquiry}
                title={!isTierActive ? "Unavailable" : (hasActiveInquiry ? "Offer Sent" : "Make An Offer")}
              >
                {hasActiveInquiry ? "Offer Sent" : "Make An Offer"}
              </Button>

              <Button
                variant="ghost"
                size="sm"
                showIcon={false}
                className={`rounded-full text-[11px] whitespace-nowrap px-2.5 ${!isTierActive
                  ? "!bg-white/5 !text-white/40 !border-white/10 cursor-not-allowed opacity-50 pointer-events-none"
                  : ""
                  }`}
                onClick={isTierActive ? handleRequestInspectionClick : undefined}
                loading={isCheckingInspection}
                disabled={!isTierActive}
                title={!isTierActive ? "Unavailable" : "Request Inspection"}
              >
                Request Inspection
              </Button>
            </div>
          )}
        </div>
      </div>

      <LoginPopup
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onSuccess={handleAuthSuccess}
        hideTabs={true}
      />
      {isPopupOpen && (
        <SendInquaryPopup
          onClose={() => {
            setIsPopupOpen(false);
            setIsOfferSuccess(false);
          }}
          onRequireAuth={() => setIsLoginOpen(true)}
          consultName={summary?.consultationName}
          vehicleId={vehicleId}
          vehicle={vehicle}
          onSuccess={handleInquirySuccess}
          adId={adId}
          sponsored={sponsored}
          billingType={billingType}
          initialSuccessState={isOfferSuccess}
          isOfferSuccess={isOfferSuccess}
        />
      )}
      {isAlreadySentOpen && (
        <RequestAlredySentPopup
          onClose={() => setIsAlreadySentOpen(false)}
          status={inquiryStatus}
        />
      )}
      <DownloadAppPopup
        isOpen={isDownloadOpen}
        onClose={() => setIsDownloadOpen(false)}
      />
      <MakeOfferPopup
        isOpen={isMakeOfferOpen}
        onClose={() => setIsMakeOfferOpen(false)}
        onRequireAuth={() => setIsLoginOpen(true)}
        vehicle={vehicle}
        summary={summary}
        onSuccess={() => {
          setIsOfferSuccess(true);
          setIsOfferSubmittedOpen(true);
          handleInquirySuccess();
        }}
      />
      <OfferSubmittedPopup
        isOpen={isOfferSubmittedOpen}
        onClose={() => setIsOfferSubmittedOpen(false)}
        vehicle={vehicle}
      />
      <CallSellerPopup
        isOpen={isCallPopupOpen}
        onClose={() => setIsCallPopupOpen(false)}
        vehicle={vehicle}
        summary={summary}
        onRequireAuth={() => {
          pendingAction.current = "call";
          setIsCallPopupOpen(false);
          setIsLoginOpen(true);
        }}
      />
    </>
  );
}
