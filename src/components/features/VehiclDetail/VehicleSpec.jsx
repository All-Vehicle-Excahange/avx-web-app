"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import FeatureGroup from "@/components/ui/FeatureGroup";
import {
  Calendar,
  ChevronDown,
  Clock,
  X,
  Settings,
  Car,
  Armchair,
  Share2,
  CircleDashed,
  Cpu,
  Wrench,
  Shield,
  Lock,
  Tag,
} from "lucide-react";
import Button from "@/components/ui/button";
import Image from "next/image";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import CustomDatePicker from "@/components/ui/CustomDatePicker";
import Select from "react-select";
import {
  complateInspectionPayment,
  createInpection,
  getInspectionPricForBuyer,
} from "@/services/inspection.service";
import toast from "react-hot-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  trackInspectionPaymentSuccess,
  trackInspectionStarted,
  trackInspectionScheduleOpened,
  trackInspectionSlotSelected,
  trackInspectionPaymentStarted,
  trackInspectionPaymentFailed,
  trackInspectionReportAvailable,
} from "@/lib/amplitude";
import {
  getInspectionByVehicleIdQuery,
  getActiveInspectionQuery,
} from "@/queries/vehicle.queries";
import InspectionTrackingModal from "@/components/features/user/InspectionTrackingModal";
import { getInspectionPricForBuyerQuery } from "@/queries/inspection.queries";
import { useAuthStore } from "@/stores/useAuthStore";
import { customEvent } from "@/lib/fpixel";

export default function VehicleSpec({
  open,
  setOpen,
  vehicle,
  inspectionDetails,
  isTierActive = true,
}) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [showPromoInput, setShowPromoInput] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [appliedCouponCode, setAppliedCouponCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [scheduleError, setScheduleError] = useState("");

  const handleApplyPromo = async () => {
    const code = promoCode.trim();
    if (!code || !vehicle?.id) return;
    setIsApplyingPromo(true);
    setPromoError("");
    try {
      const res = await getInspectionPricForBuyer(vehicle.id, code);
      const priceData = res?.data || res;
      if (priceData?.couponApplied) {
        setDiscountAmount(Number(priceData.couponDiscount || 0));
        setAppliedCouponCode(code);
        setShowPromoInput(false);
        toast.success("Coupon applied!");
      } else {
        setDiscountAmount(0);
        setAppliedCouponCode("");
        setPromoError("Invalid or expired coupon code.");
      }
    } catch (err) {
      setDiscountAmount(0);
      setAppliedCouponCode("");
      setPromoError(
        err?.response?.data?.message || "Failed to apply coupon code."
      );
    } finally {
      setIsApplyingPromo(false);
    }
  };
  const [animateModal, setAnimateModal] = useState(false);
  const [inspectionType, setInspectionType] = useState("report");
  const [inspectionDate, setInspectionDate] = useState(null);
  const [inspectionTime, setInspectionTime] = useState(null);
  const [mobileNumber, setMobileNumber] = useState("");
  const [step, setStep] = useState(1);
  const [createdInspectionId, setCreatedInspectionId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const openLoginPopup = useAuthStore((state) => state.openLoginPopup);
  const pendingAction = useRef(null);
  const datePickerRef = useRef(null);
  const timeSelectRef = useRef(null);

  const ampVehicleName =
    `${vehicle?.yearOfMfg || ""} ${vehicle?.makerName || ""} ${vehicle?.modelName || ""} ${vehicle?.variantName || ""}`.trim() ||
    undefined;

  const minAllowedDate = new Date();
  minAllowedDate.setDate(minAllowedDate.getDate() + 2);
  minAllowedDate.setHours(0, 0, 0, 0);

  const renderDayContents = (day, date) => {
    const isDisabled = date < minAllowedDate;
    if (isDisabled) {
      return <span title="You can schedule from 2 days ahead.">{day}</span>;
    }
    return <span>{day}</span>;
  };

  const { data: existingInspection, isFetching: isCheckingInspection } =
    useQuery({
      ...getInspectionByVehicleIdQuery(vehicle?.id),
      enabled: !!vehicle?.id && open,
    });

  const { data: priceData, isLoading: isPriceLoading } = useQuery({
    ...getInspectionPricForBuyerQuery(vehicle?.id),
    enabled: !!vehicle?.id && open,
  });

  const reportOnlyPrice = priceData?.reportOnlyPrice ?? null;
  const videoCallWithReportPrice = priceData?.videoCallWithReportPrice ?? null;
  const formatInspectionPrice = (price) =>
    isPriceLoading ? "₹..." : price != null ? `₹${Number(price).toLocaleString("en-IN")}` : "—";

  useEffect(() => {
    const initUser = () => {
      if (typeof window !== "undefined") {
        const savedUser = localStorage.getItem("user");
        if (savedUser) {
          try {
            const userObj = JSON.parse(savedUser);
            if (userObj) {
              setMobileNumber(
                userObj.phoneNumber || userObj.phone || userObj.mobile || "",
              );
            }
          } catch (e) {
            console.error("Error parsing user from localStorage", e);
          }
        }
      }
    };
    initUser();
  }, []);

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 21; hour++) {
      for (let min of ["00", "30"]) {
        const h = hour > 12 ? hour - 12 : hour;
        const ampm = hour >= 12 ? "PM" : "AM";
        const label = `${h}:${min} ${ampm}`;
        slots.push({ value: label, label: label });
      }
    }
    return slots;
  };
  const timeOptions = generateTimeSlots();
  const inspectionAvailable = true;
  const reportUrl =
    inspectionDetails?.reportUrl || existingInspection?.reportUrl;
  const isSold = vehicle?.isVehicleSold || vehicle?.status === "SOLD";

  const closeModal = () => {
    setAnimateModal(false);
    setTimeout(() => {
      setShowModal(false);
      setStep(1);
      setCreatedInspectionId("");
      setIsSubmitting(false);
    }, 300);
  };

  const [trackingInspection, setTrackingInspection] = useState(null);
  const [animateTrackingModal, setAnimateTrackingModal] = useState(false);
  const [isCheckingActiveInspection, setIsCheckingActiveInspection] =
    useState(false);

  const handleOpenTracking = (data) => {
    setTrackingInspection(data);
    setTimeout(() => setAnimateTrackingModal(true), 10);
  };

  const handleCloseTracking = () => {
    setAnimateTrackingModal(false);
    setTimeout(() => {
      setTrackingInspection(null);
    }, 300);
  };

  const openInspectionFlow = (stepToOpen = 1) => {
    trackInspectionStarted({
      vehicle_id: vehicle?.id,
      vehicle_name: ampVehicleName,
      source: "vdp",
      inspection_type: inspectionType === "video" ? "VIDEO_CALL_WITH_REPORT" : "REPORT_ONLY",
    });
    setStep(stepToOpen);
    setShowModal(true);
    setTimeout(() => setAnimateModal(true), 10);
  };

  const handleOpenModalRef = useRef(null);
  useEffect(() => {
    handleOpenModalRef.current = handleOpenModal;
  });

  useEffect(() => {
    const onOpenInspection = (e) => {
      const code = e?.detail?.code;
      const discount = Number(e?.detail?.discountAmount || 0);
      if (code && discount > 0) {
        setAppliedCouponCode(code);
        setPromoCode(code);
        setDiscountAmount(discount);
        setShowPromoInput(false);
        setPromoError("");
      }
      handleOpenModalRef.current?.();
    };
    window.addEventListener("open-inspection-modal", onOpenInspection);
    return () => window.removeEventListener("open-inspection-modal", onOpenInspection);
  }, []);

  const handleOpenModal = async () => {
    if (!vehicle?.id) {
      toast.error("Vehicle information is not available.");
      return;
    }
    if (!isLoggedIn) {
      pendingAction.current = "requestInspection";
      openLoginPopup({
        entry_context: "vehicle_detail",
        trigger_action: "inspection",
        user_role_intent: "buyer",
      });
      return;
    }
    setIsCheckingActiveInspection(true);
    try {
      const data = await queryClient.fetchQuery(
        getActiveInspectionQuery(vehicle.id),
      );
      if (data) {
        if (data.inspectionRequestStatus === "PAYMENT_PENDING") {
          openInspectionFlow(1);
        } else {
          handleOpenTracking(data);
        }
      } else {
        openInspectionFlow(1);
      }
    } catch (error) {
      if (error?.response?.status === 404 || error?.status === 404) {
        openInspectionFlow(1);
      } else {
        toast.error(
          error?.response?.data?.message ||
            "Failed to check inspection status.",
        );
      }
    } finally {
      setIsCheckingActiveInspection(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn && pendingAction.current === "requestInspection") {
      pendingAction.current = null;
      handleOpenModal();
    }
  }, [isLoggedIn]);

  const modalRef = useRef(null);

  // Prevent background scroll without hiding the scrollbar (prevents layout shift glitch, same as LoginPopup)
  useEffect(() => {
    if (!showModal) return;

    const preventBackgroundScroll = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        if (e.cancelable) {
          e.preventDefault();
        }
      }
    };

    window.addEventListener("wheel", preventBackgroundScroll, { passive: false, capture: true });
    window.addEventListener("touchmove", preventBackgroundScroll, { passive: false, capture: true });
    document.addEventListener("wheel", preventBackgroundScroll, { passive: false, capture: true });
    document.addEventListener("touchmove", preventBackgroundScroll, { passive: false, capture: true });

    return () => {
      window.removeEventListener("wheel", preventBackgroundScroll, { capture: true });
      window.removeEventListener("touchmove", preventBackgroundScroll, { capture: true });
      document.removeEventListener("wheel", preventBackgroundScroll, { capture: true });
      document.removeEventListener("touchmove", preventBackgroundScroll, { capture: true });
    };
  }, [showModal]);

  const reportedAvailableRef = useRef(false);
  useEffect(() => {
    const url = inspectionDetails?.reportUrl || existingInspection?.reportUrl;
    if (!url || reportedAvailableRef.current) return;
    reportedAvailableRef.current = true;
    trackInspectionReportAvailable({
      vehicle_id: vehicle?.id,
      vehicle_name: ampVehicleName,
      inspection_id: existingInspection?.id || inspectionDetails?.id,
      source: "vdp",
    });
  }, [inspectionDetails, existingInspection, vehicle?.id]);

  const selectInspectionType = (type) => {
    setInspectionType(type);
    if (type === "video") {
      trackInspectionScheduleOpened({
        vehicle_id: vehicle?.id,
      vehicle_name: ampVehicleName,
        source: "vdp",
        inspection_type: "VIDEO_CALL_WITH_REPORT",
      });
    }
  };

  const selectInspectionSlot = (option) => {
    setInspectionTime(option);
    if (option) {
      trackInspectionSlotSelected({
        vehicle_id: vehicle?.id,
      vehicle_name: ampVehicleName,
        source: "vdp",
        inspection_type: "VIDEO_CALL_WITH_REPORT",
        slot_label: option.label || option.value,
      });
    }
  };

  const parseTime = (timeStr) => {
    if (!timeStr) return { hours: 0, minutes: 0 };
    const [time, modifier] = timeStr.split(" ");
    let [hoursStr, minutesStr] = time.split(":");
    let hours = parseInt(hoursStr, 10);
    const minutes = parseInt(minutesStr, 10);
    if (modifier === "PM" && hours < 12) hours += 12;
    if (modifier === "AM" && hours === 12) hours = 0;
    return { hours, minutes };
  };

  const formatLocalDateTime = (date, timeObj) => {
    if (!date || !timeObj) return "";
    const parsed = parseTime(timeObj.value);
    const d = new Date(date);
    d.setHours(parsed.hours, parsed.minutes, 0, 0);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  };

  const handleConfirm = async () => {
    if (!vehicle?.id) {
      toast.error("Vehicle information is not available.");
      return;
    }
    if (inspectionType === "video") {
      if (!mobileNumber.trim()) {
        toast.error("Please enter your WhatsApp number.");
        return;
      }
      if (!inspectionDate) {
        setScheduleError("Please select a preferred date.");
        return;
      }
      if (!inspectionTime) {
        setScheduleError("Please select a preferred time.");
        return;
      }
      setScheduleError("");
    }
    setIsSubmitting(true);
    try {
      const payload =
        inspectionType === "video"
          ? {
              inspectionType: "VIDEO_CALL_WITH_REPORT",
              whatsappNumber: mobileNumber,
              videoCallScheduledAt: formatLocalDateTime(
                inspectionDate,
                inspectionTime,
              ),
            }
          : { inspectionType: "REPORT_ONLY" };
      const response = await createInpection(vehicle.id, payload);
      if (response?.success) {
        // Meta Pixel Custom Event: InspectionRequest
        customEvent("InspectionRequest", {
          content_type: "vehicle",
          content_ids: [String(vehicle.id)],
          content_name:
            `${vehicle?.yearOfMfg || ""} ${vehicle?.makerName || ""} ${vehicle?.modelName || ""}`.trim() ||
            "Vehicle Inspection Request",
        });

        const id = response.data?.id || response.id;
        if (id) {
          setCreatedInspectionId(id);
          setStep(2);
          queryClient.invalidateQueries({
            queryKey: ["inspection-by-vehicle", vehicle.id],
          });
        } else toast.error("Failed to retrieve request ID.");
      } else {
        toast.error(
          response?.message || "Failed to create inspection request.",
        );
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async (idToPay) => {
    const targetId =
      typeof idToPay === "string" ? idToPay : createdInspectionId;
    if (!targetId) {
      toast.error("Inspection request ID not found.");
      return;
    }
    setIsSubmitting(true);
    trackInspectionPaymentStarted({
      vehicle_id: vehicle?.id,
      vehicle_name: ampVehicleName,
      inspection_id: targetId,
      source: "vdp",
      inspection_type:
        inspectionType === "video" ? "VIDEO_CALL_WITH_REPORT" : "REPORT_ONLY",
    });
    try {
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        trackInspectionPaymentFailed({
          vehicle_id: vehicle?.id,
      vehicle_name: ampVehicleName,
          inspection_id: targetId,
          source: "vdp",
          error_type: "sdk_load_failed",
        });
        toast.error(
          "Razorpay SDK failed to load. Please check your connection.",
        );
        return;
      }

      const response = await complateInspectionPayment(
        targetId,
        appliedCouponCode || undefined
      );
      if (response?.success && response?.data) {
        const orderData = response.data;

        const storeUser = useAuthStore.getState().user;
        let prefillName = "";
        if (storeUser) {
          if (storeUser.firstname || storeUser.lastname) {
            prefillName =
              `${storeUser.firstname || ""} ${storeUser.lastname || ""}`.trim();
          } else {
            prefillName =
              storeUser.name || storeUser.fullName || storeUser.firstName || "";
          }
        }
        let prefillEmail = storeUser?.email || "";
        let prefillContact =
          storeUser?.phoneNumber ||
          storeUser?.phone ||
          storeUser?.mobile ||
          mobileNumber ||
          "";

        if (
          typeof window !== "undefined" &&
          (!prefillName || !prefillEmail || !prefillContact)
        ) {
          try {
            const savedUser = localStorage.getItem("user");
            if (savedUser) {
              const userObj = JSON.parse(savedUser);
              if (userObj) {
                if (!prefillName) {
                  if (userObj.firstname || userObj.lastname) {
                    prefillName =
                      `${userObj.firstname || ""} ${userObj.lastname || ""}`.trim();
                  } else {
                    prefillName =
                      userObj.name ||
                      userObj.fullName ||
                      userObj.firstName ||
                      "";
                  }
                }
                if (!prefillEmail) prefillEmail = userObj.email || "";
                if (!prefillContact)
                  prefillContact =
                    userObj.phoneNumber ||
                    userObj.phone ||
                    userObj.mobile ||
                    mobileNumber ||
                    "";
              }
            }
          } catch (e) {
            console.error(
              "Error parsing user from localStorage for prefill",
              e,
            );
          }
        }

        const options = {
          key: orderData.keyId,
          amount: Math.round(orderData.amount * 100), // Razorpay expects amount in paise
          currency: orderData.currency || "INR",
          name: "Reecomm",
          description: "Vehicle Inspection Payment",
          order_id: orderData.razorpayOrderId,
          prefill: {
            name: prefillName,
            email: prefillEmail,
            contact: prefillContact,
          },
          handler: async function (paymentResponse) {
            setStep(3);
            queryClient.invalidateQueries({
              queryKey: ["inspection-by-vehicle", vehicle.id],
            });
            trackInspectionPaymentSuccess({
              vehicle_id: vehicle?.id,
      vehicle_name: ampVehicleName,
              inspection_id: targetId,
              amount: orderData?.amount,
              currency: orderData?.currency || "INR",
              source: "vdp",
            });
            toast.success("Payment completed successfully!");
            setTimeout(() => {
              closeModal();
            }, 6000);
          },
          theme: {
            color: "#007bff",
          },
          modal: {
            ondismiss: function () {
              trackInspectionPaymentFailed({
                vehicle_id: vehicle?.id,
      vehicle_name: ampVehicleName,
                inspection_id: targetId,
                source: "vdp",
                error_type: "cancelled",
              });
              toast.error("Payment cancelled.");
            },
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on("payment.failed", function (failResponse) {
          trackInspectionPaymentFailed({
            vehicle_id: vehicle?.id,
      vehicle_name: ampVehicleName,
            inspection_id: targetId,
            source: "vdp",
            error_type: "razorpay_failed",
          });
          toast.error("Payment failed: " + failResponse.error.description);
        });
        rzp.open();
      } else {
        trackInspectionPaymentFailed({
          vehicle_id: vehicle?.id,
      vehicle_name: ampVehicleName,
          inspection_id: targetId,
          source: "vdp",
          error_type: "order_failed",
        });
        toast.error(response?.message || "Payment completion failed.");
      }
    } catch (err) {
      trackInspectionPaymentFailed({
        vehicle_id: vehicle?.id,
      vehicle_name: ampVehicleName,
        inspection_id: targetId,
        source: "vdp",
        error_type: "order_failed",
      });
      toast.error(err?.response?.data?.message || "Payment completion failed.");
    } finally {
      setIsSubmitting(false);
    }
  };
  if (isSold) return null;
  return (
    <section id="inspect-before-you-buy" className="relative rounded-2xl overflow-hidden  text-primary border border-third/60">
      {/* <div className="absolute inset-0 bg-[url('/bg_blur.jpg')] bg-cover bg-center opacity-40 blur-lg z-0" /> */}

      <div className="relative z-10">
        <div
          className="flex justify-between items-center px-6 py-3 text-primary cursor-pointer"
          onClick={() => setOpen((prev) => !prev)}
        >
          <h3 className="text-xl font-semibold">Inspect Before You Buy</h3>
          <div className="text-xl">
            <ChevronDown
              size={20}
              className={`transition-transform duration-300 ${
                open ? "rotate-180" : "rotate-0"
              }`}
            />
          </div>
        </div>
        <div
          className={`grid transition-all duration-300 ease-in-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
        >
          <div className="overflow-hidden">
            <div className="mt-3 space-y-8">
              {/* ================= AVX INSPECTION REPORT ================= */}
              <div className="space-y-6 px-6 pb-6">
                {inspectionAvailable ? (
                  <>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-sm text-third font-normal mt-1">
                        The report above reflects this vehicle&apos;s last
                        check-in. A fresh inspection re-checks everything that
                        matters, scheduled around your purchase — current,
                        complete, and yours.
                      </p>
                      {reportUrl && (
                        <div className="shrink-0">
                          <Button
                            variant="outline"
                            size="sm"
                            showIcon={true}
                            onClick={() => window.open(reportUrl, "_blank")}
                          >
                            View Inspection Report
                          </Button>
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      {[
                        { title: "Engine & powertrain", icon: Settings },
                        { title: "Mechanical & brakes", icon: Settings },
                        { title: "Exterior & body", icon: Car },
                        { title: "Interior & cabin", icon: Armchair },
                        { title: "Structural history", icon: Share2 },
                        { title: "Tyres & tread depth", icon: CircleDashed },
                        { title: "OBD diagnostics", icon: Cpu },
                        { title: "Modifications check", icon: Wrench },
                      ].map((feature, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-3 p-3 border border-third/20 rounded-xl transition-colors"
                        >
                          <feature.icon
                            className="w-5 h-5 shrink-0 text-primary"
                            strokeWidth={1.5}
                          />
                          <span className="font-semibold text-primary leading-tight">
                            {feature.title}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="md:col-span-3 border-t border border-third/40" />
                    <div>
                      <h3 className="text-lg font-normal">
                        Want extra assurance before booking?
                      </h3>
                      <p className="text-sm text-primary font-normal mt-1">
                        You can request a fresh inspection or a live video
                        walkthrough for added confidence.
                      </p>
                    </div>
                    {/* Inspection Type */}
                    <div className="space-y-3">
                      <p className="text-sm font-medium">
                        Choose inspection type
                      </p>

                      <div className="space-y-3">
                        {/* Only Report */}
                        <label
                          className={`
        flex items-start gap-3 p-4 rounded-xl border cursor-pointer
        transition-all
        ${
          inspectionType === "report"
            ? "border-primary bg-primary/5"
            : "border-third/40 hover:bg-secondary/80"
        }
      `}
                        >
                          <input
                            type="radio"
                            name="inspection"
                            value="report"
                            checked={inspectionType === "report"}
                            onChange={() => selectInspectionType("report")}
                            className="mt-1 accent-primary"
                          />

                          <div className="flex-1">
                            <p className="text-sm font-semibold">
                              Inspection Report Only
                            </p>
                            <p className="text-xs text-third mt-0.5">
                              Complete physical inspection with digital report
                            </p>
                            <p className="text-sm font-medium mt-1">
                              {formatInspectionPrice(reportOnlyPrice)}{" "}
                              <span className="text-xs text-third font-normal">
                                (Include GST)
                              </span>
                            </p>
                          </div>
                        </label>
                        {/* Video Call + Report */}
                        <label
                          className={`
        flex items-start gap-3 p-4 rounded-xl border cursor-pointer
        transition-all
        ${
          inspectionType === "video"
            ? "border-primary bg-primary/5"
            : "border-third/40 hover:bg-secondary/80"
        }
      `}
                        >
                          <input
                            type="radio"
                            name="inspection"
                            value="video"
                            checked={inspectionType === "video"}
                            onChange={() => selectInspectionType("video")}
                            className="mt-1 accent-primary"
                          />

                          <div className="flex-1">
                            <p className="text-sm font-semibold">
                              Personalize Video Call + Inspection Report
                            </p>
                            <p className="text-xs text-third mt-0.5">
                              Live video walkthrough with inspector + detailed
                              digital report
                            </p>
                            <p className="text-sm font-medium mt-1">
                              ₹
                              {formatInspectionPrice(videoCallWithReportPrice).replace("₹", "")}{" "}
                              <span className="text-xs text-third font-normal">
                                (Include GST)
                              </span>
                            </p>
                          </div>
                        </label>
                      </div>
                    </div>
                    {!isSold && (
                      <div className="flex flex-col gap-3 md:flex-row justify-between items-center">
                        <p className="text-sm text-primary font-normal mt-1">
                          Recommended for high-value vehicles
                        </p>
                        <div>
                          <Button
                            variant="outline"
                            size="sm"
                            showIcon={false}
                            onClick={isTierActive ? handleOpenModal : undefined}
                            loading={isCheckingActiveInspection}
                            disabled={!isTierActive}
                            className={!isTierActive ? "!bg-white/5 !text-white/40 !border-white/10 cursor-not-allowed opacity-50 pointer-events-none" : ""}
                            title={!isTierActive ? "Unavailable" : "Request New Reecomm Inspection"}
                          >
                            Request New Reecomm Inspection
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="space-y-3">
                    {/* Status */}
                    <div className="flex items-center gap-2 text-sm">
                      <span className="px-2 py-0.5 rounded-full bg-yellow-500/15 text-yellow-400 font-medium">
                        Inspection not available
                      </span>
                      {/* <span className="text-third">
                    No recent Reecomm report found for this vehicle
                  </span> */}
                    </div>

                    {/* Heading */}
                    <div>
                      <p className="text-lg font-semibold text-primary">
                        Want deeper verification before deciding?
                      </p>
                      <p className="text-sm text-third mt-1">
                        Request a fresh Reecomm inspection to get a complete
                        picture of the vehicle’s condition.
                      </p>
                    </div>

                    {/* Benefits */}
                    <div className="rounded-lg bg-secondary/80 border border-third/30 p-4">
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-primary">
                        <li>✔ 200+ point physical inspection</li>
                        <li>✔ Engine, transmission & structure check</li>
                        <li>✔ Odometer & flood verification</li>
                        <li>✔ Detailed digital inspection report</li>
                      </ul>
                    </div>

                    {/* Turnaround */}
                    <div className="flex items-center justify-between text-sm">
                      <p className="font-medium text-primary">
                        Inspection within{" "}
                        <span className="font-semibold">24–48 hours</span>
                      </p>
                      <p className="text-third text-xs">
                        Fee adjusted if you purchase
                      </p>
                    </div>

                    {/* CTA */}
                    {!isSold && (
                      <div className="flex justify-end">
                        <Button
                          variant="outline"
                          size="md"
                          showIcon={false}
                          onClick={isTierActive ? handleOpenModal : undefined}
                          loading={isCheckingActiveInspection}
                          disabled={!isTierActive}
                          className={!isTierActive ? "!bg-white/5 !text-white/40 !border-white/10 cursor-not-allowed opacity-50 pointer-events-none" : ""}
                          title={!isTierActive ? "Unavailable" : "Request Reecomm Inspection"}
                        >
                          Request Reecomm Inspection
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* ================= MODAL ================= */}
      {showModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center">
          {/* Backdrop */}
          <div
            className={`
        absolute inset-0 bg-black/60 backdrop-blur-sm
        transition-opacity duration-300
        ${animateModal ? "opacity-100" : "opacity-0"}
      `}
            onClick={closeModal}
          />

          {/* Modal Card */}
          <div
            ref={modalRef}
            className={`
        relative z-50 mx-3
        w-full md:w-[85%] lg:w-[70%] max-w-3xl
        h-auto max-h-[85vh] md:max-h-[620px]
        flex flex-col md:flex-row items-stretch
        rounded-2xl
        bg-secondary overflow-hidden text-primary
        border border-third/50 shadow-2xl
        transition-all duration-300 ease-out
        ${
          animateModal
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 translate-y-4"
        }
      `}
          >
            {/* CLOSE */}
            <button
              type="button"
              onClick={closeModal}
              className="absolute bg-white cursor-pointer top-4 right-4 z-20 p-1 rounded-full hover:opacity-70 text-secondary"
            >
              <X size={20} />
            </button>

            {/* IMAGE (LEFT SIDE) */}
            <div className="hidden md:block md:w-[40%] shrink-0">
              <Image
                width={500}
                height={500}
                src="/inspection-payment.webp"
                alt="reecomm-payment"
                className="w-full h-full object-cover"
              />
            </div>

            {/* CONTENT (RIGHT SIDE) */}
            <div className="p-5 sm:p-6 space-y-5 w-full md:w-[60%] overflow-y-auto overscroll-contain custom-scrollbar">
              {/* ---- STEP 0: Already Submitted ---- */}
              {step === 0 && existingInspection && (
                <>
                  <div className="flex flex-col items-center justify-center text-center py-6 space-y-3">
                    <div className="w-16 h-16 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-400 border border-yellow-500/20">
                      <svg
                        className="w-8 h-8"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <h2 className="text-xl font-bold">
                      Request Already Submitted
                    </h2>
                    <p className="text-sm text-third max-w-sm">
                      You have already submitted an inspection request for this
                      vehicle. Our team is processing it.
                    </p>
                  </div>

                  <div className="border border-third/30 rounded-2xl p-5 space-y-3 bg-secondary/80">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-third">Inspection Type</span>
                      <span className="font-semibold">
                        {existingInspection.inspectionType ===
                        "VIDEO_CALL_WITH_REPORT"
                          ? "Video Call + Report"
                          : "Report Only"}
                      </span>
                    </div>
                    {existingInspection.inspectionType ===
                      "VIDEO_CALL_WITH_REPORT" && (
                      <>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-third">WhatsApp Number</span>
                          <span className="font-semibold">
                            {existingInspection.whatsappNumber}
                          </span>
                        </div>
                        {existingInspection.videoCallScheduledAt && (
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-third">Scheduled At</span>
                            <span className="font-semibold">
                              {new Date(existingInspection.videoCallScheduledAt)
                                .toLocaleDateString("en-GB")
                                .replace(/\//g, "/")}
                            </span>
                          </div>
                        )}
                      </>
                    )}
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-third">Status</span>
                      <span className="px-2 py-0.5 rounded-full bg-yellow-500/15 text-yellow-400 font-medium text-xs">
                        {existingInspection.inspectionRequestStatus?.replace(
                          /_/g,
                          " ",
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-third">Submitted On</span>
                      <span className="font-semibold">
                        {new Date(
                          existingInspection.createdAt,
                        ).toLocaleDateString("en-GB")}
                      </span>
                    </div>
                  </div>

                  {/* <div className="flex justify-end gap-3 pt-2">
                    <Button variant="outline" size="md" onClick={closeModal} showIcon={false}>Close</Button>
                  </div> */}
                </>
              )}

              {/* ---- STEP 1: Inspection Form ---- */}
              {step === 1 && (
                <>
                  <h2 className="text-xl font-semibold">
                    Request Fresh Reecomm Inspection
                  </h2>
                  <div className="border-t border-third/40" />

                  {appliedCouponCode && discountAmount > 0 && (
                    <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm">
                      <span>
                        Coupon <strong className="font-mono">{appliedCouponCode}</strong> applied
                      </span>
                      <span className="font-bold">
                        -₹{discountAmount.toLocaleString("en-IN")} OFF
                      </span>
                    </div>
                  )}

                  <div className="text-sm space-y-2">
                    <p className="font-medium">A new inspection will:</p>
                    <ul className="list-disc list-inside space-y-1 text-third">
                      <li>Re-verify current condition</li>
                      <li>Check for recent changes</li>
                      <li>Generate updated report</li>
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm font-medium">
                      Choose inspection type
                    </p>
                    <div className="space-y-3">
                      <label
                        className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${inspectionType === "report" ? "border-primary bg-primary/5" : "border-third/40 hover:bg-secondary/80"}`}
                      >
                        <input
                          type="radio"
                          name="inspection"
                          value="report"
                          checked={inspectionType === "report"}
                          onChange={() => selectInspectionType("report")}
                          className="mt-1 accent-primary"
                        />
                        <div className="flex-1">
                          <p className="text-sm font-semibold">
                            Inspection Report Only
                          </p>
                          <p className="text-xs text-third mt-0.5">
                            Complete physical inspection with digital report
                          </p>
                          <p className="text-sm font-medium mt-1">
                            {discountAmount > 0 ? (
                              <>
                                <span className="text-emerald-400 font-bold">
                                  {reportOnlyPrice != null ? `₹${Math.max(0, reportOnlyPrice - discountAmount).toLocaleString("en-IN")}` : formatInspectionPrice(reportOnlyPrice)}
                                </span>{" "}
                                <span className="text-xs text-third line-through">
                                  {formatInspectionPrice(reportOnlyPrice)}
                                </span>{" "}
                              </>
                            ) : (
                              <>{formatInspectionPrice(reportOnlyPrice)} </>
                            )}
                            <span className="text-xs text-third font-normal">
                              (Include GST)
                            </span>
                          </p>
                        </div>
                      </label>
                      <label
                        className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${inspectionType === "video" ? "border-primary bg-primary/5" : "border-third/40 hover:bg-secondary/80"}`}
                      >
                        <input
                          type="radio"
                          name="inspection"
                          value="video"
                          checked={inspectionType === "video"}
                          onChange={() => selectInspectionType("video")}
                          className="mt-1 accent-primary"
                        />
                        <div className="flex-1">
                          <p className="text-sm font-semibold">
                            Personalize Video Call + Inspection Report
                          </p>
                          <p className="text-xs text-third mt-0.5">
                            Live video walkthrough with inspector + detailed
                            digital report
                          </p>
                          <p className="text-sm font-medium mt-1">
                            {discountAmount > 0 ? (
                              <>
                                <span className="text-emerald-400 font-bold">
                                  {videoCallWithReportPrice != null ? `₹${Math.max(0, videoCallWithReportPrice - discountAmount).toLocaleString("en-IN")}` : formatInspectionPrice(videoCallWithReportPrice)}
                                </span>{" "}
                                <span className="text-xs text-third line-through">
                                  {formatInspectionPrice(videoCallWithReportPrice)}
                                </span>{" "}
                              </>
                            ) : (
                              <>{formatInspectionPrice(videoCallWithReportPrice)} </>
                            )}
                            <span className="text-xs text-third font-normal">
                              (Include GST)
                            </span>
                          </p>
                        </div>
                      </label>
                    </div>
                  </div>

                  {inspectionType === "video" && (
                    <>
                      <div className="rounded-xl border border-third/40 bg-secondary/60 p-4 space-y-4">
                        <p className="text-sm font-semibold">WhatsApp Number</p>
                        <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-third/40 bg-secondary focus-within:border-primary">
                          <input
                            type="tel"
                            value={mobileNumber}
                            onChange={(e) => {
                              const digitsOnly = e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 10);
                              setMobileNumber(digitsOnly);
                            }}
                            maxLength={10}
                            placeholder="Enter WhatsApp number"
                            className="w-full text-sm bg-transparent focus:outline-none text-primary"
                          />
                        </div>
                      </div>
                      <div className="rounded-xl border border-third/40 bg-secondary/60 p-4 space-y-4">
                        <div className="flex items-center gap-2">
                          <Calendar size={16} className="text-primary" />
                          <p className="text-sm font-semibold">
                            Schedule Video Inspection
                          </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-medium text-third">
                              Preferred Date
                            </label>
                            <CustomDatePicker
                              value={
                                inspectionDate
                                  ? `${inspectionDate.getFullYear()}-${String(inspectionDate.getMonth() + 1).padStart(2, "0")}-${String(inspectionDate.getDate()).padStart(2, "0")}`
                                  : ""
                              }
                              min={
                                minAllowedDate
                                  ? `${minAllowedDate.getFullYear()}-${String(minAllowedDate.getMonth() + 1).padStart(2, "0")}-${String(minAllowedDate.getDate()).padStart(2, "0")}`
                                  : undefined
                              }
                              onChange={(e) => {
                                const val = e.target.value;
                                setScheduleError("");
                                if (!val) {
                                  setInspectionDate(null);
                                  return;
                                }
                                const [y, m, d] = val.split("-").map(Number);
                                setInspectionDate(new Date(y, m - 1, d));
                              }}
                              placeholder="Select Date"
                              className="w-full px-3 py-2 rounded-lg border border-third/40 bg-secondary text-sm focus:outline-none focus:border-primary"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-medium text-third">
                              Preferred Time
                            </label>
                            <div
                              className="flex items-center gap-2 px-3 py-1 rounded-lg border border-third/40 bg-secondary focus-within:border-primary cursor-pointer"
                              onClick={() => timeSelectRef.current?.focus()}
                            >
                              <Clock size={14} className="text-third" />
                              <Select
                                ref={timeSelectRef}
                                openMenuOnFocus={true}
                                options={timeOptions}
                                value={inspectionTime}
                                onChange={(option) => selectInspectionSlot(option)}
                                placeholder="Select Time"
                                className="w-full text-sm"
                                styles={{
                                  control: (b) => ({
                                    ...b,
                                    backgroundColor: "transparent",
                                    border: "none",
                                    boxShadow: "none",
                                    minHeight: "auto",
                                    cursor: "pointer",
                                  }),
                                  singleValue: (b) => ({
                                    ...b,
                                    color: "#ffffff",
                                  }),
                                  placeholder: (b) => ({
                                    ...b,
                                    color: "#bebebe",
                                  }),
                                  menu: (b) => ({
                                    ...b,
                                    backgroundColor: "#121212",
                                    borderRadius: "12px",
                                    border: "1px solid #2f2e2e",
                                    zIndex: 100,
                                    width: "calc(100% + 46px)", // Matches outer wrapper (34px left + 12px right padding offset)
                                    marginLeft: "-34px", // Pulls it left to align with the outer border
                                    marginTop: "12px", // Spacing from the wrapper
                                    boxShadow: "0 4px 24px rgba(0,0,0,0.6)",
                                  }),
                                  menuList: (b) => ({
                                    ...b,
                                    padding: "4px",
                                    maxHeight: "160px",
                                    "::-webkit-scrollbar": {
                                      width: "4px",
                                      height: "0px",
                                    },
                                    "::-webkit-scrollbar-track": {
                                      background: "transparent",
                                    },
                                    "::-webkit-scrollbar-thumb": {
                                      background: "#3f3e3e",
                                      borderRadius: "10px",
                                    },
                                    "::-webkit-scrollbar-thumb:hover": {
                                      background: "#555555",
                                    },
                                  }),
                                  option: (b, s) => ({
                                    ...b,
                                    backgroundColor: s.isSelected
                                      ? "var(--color-fourth)" // Uses brand color for selected
                                      : s.isFocused
                                        ? "rgba(255,255,255,0.05)"
                                        : "transparent",
                                    color: s.isSelected ? "#ffffff" : "#e5e5e5",
                                    cursor: "pointer",
                                    borderRadius: "6px",
                                    padding: "6px 12px",
                                    margin: "1px 0",
                                    ":active": {
                                      backgroundColor: "rgba(255,255,255,0.1)",
                                    },
                                  }),
                                  indicatorSeparator: () => ({
                                    display: "none",
                                  }),
                                  dropdownIndicator: (b) => ({
                                    ...b,
                                    color: "#bebebe",
                                    padding: "0 4px",
                                  }),
                                }}
                              />
                            </div>
                          </div>
                        </div>
                        {scheduleError && (
                          <p className="text-xs text-red-400">{scheduleError}</p>
                        )}
                        <p className="text-xs text-third leading-relaxed">
                          Our inspector will confirm the exact slot based on
                          availability.
                        </p>
                      </div>
                    </>
                  )}

                  <div className="flex justify-end gap-3 pt-2">
                    <Button
                      variant="outline"
                      size="md"
                      onClick={handleConfirm}
                      showIcon={false}
                      loading={isSubmitting}
                    >
                      Confirm & Proceed
                    </Button>
                  </div>
                </>
              )}

              {/* ---- STEP 2: Payment ---- */}
              {step === 2 && (() => {
                const baseInspectionAmount =
                  inspectionType === "video"
                    ? (videoCallWithReportPrice ?? 0)
                    : (reportOnlyPrice ?? 0);
                const selectedTotalPrice = Math.max(
                  0,
                  baseInspectionAmount - discountAmount
                );

                return (
                  <div className="space-y-6">
                    {/* Header with Shield Icon */}
                    <div className="flex items-start gap-4">
                      <div className="flex-1">
                        <h2 className="text-xl font-bold text-white">
                          Complete your payment
                        </h2>
                        <p className="text-xs text-zinc-400 mt-1">
                          Please review your details and confirm to complete the
                          payment.
                        </p>
                      </div>
                    </div>

                    {/* Details Box */}
                    <div className="border border-third/30 rounded-2xl p-5 space-y-4 bg-secondary/80 divide-y divide-third/20">
                      <div className="flex justify-between items-center text-sm pb-3">
                        <span className="text-third">Inspection Type</span>
                        <span className="font-semibold text-white">
                          {inspectionType === "video"
                            ? "Video Call + Report"
                            : "Inspection Report Only"}
                        </span>
                      </div>
                      {inspectionType === "video" && (
                        <>
                          <div className="flex justify-between items-center text-sm py-3">
                            <span className="text-third">WhatsApp Number</span>
                            <span className="font-semibold text-white">
                              {mobileNumber}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-sm py-3">
                            <span className="text-third">Scheduled Slot</span>
                            <div className="flex items-center gap-1.5 text-xs text-white font-semibold">
                              <Calendar size={14} className="text-third" />
                              <span>
                                {inspectionDate?.toLocaleDateString("en-GB", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </span>
                              <span className="text-third/50 mx-0.5">|</span>
                              <Clock size={14} className="text-third" />
                              <span>{inspectionTime?.label}</span>
                            </div>
                          </div>
                        </>
                      )}
                      <div className="flex justify-between items-center text-sm py-3">
                        <span className="text-third">Inspection Amount</span>
                        <span className="font-semibold text-white">
                          ₹{baseInspectionAmount.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm py-3">
                        <span className="text-third">Discount Amount</span>
                        <span className="font-semibold text-white">
                          {discountAmount > 0
                            ? `-₹${discountAmount.toLocaleString("en-IN")}`
                            : "₹0"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-4 text-base font-bold">
                        <span>Total Amount</span>
                        <span className="text-white text-xl font-extrabold">
                          ₹{selectedTotalPrice.toLocaleString("en-IN", {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Have a promo code? */}
                    <div className="px-1">
                      {appliedCouponCode && !showPromoInput ? (
                        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-400">
                          <span className="flex items-center gap-1.5 font-medium">
                            <Tag size={13} />
                            <span>
                              Code <strong className="font-mono">{appliedCouponCode}</strong> applied (-₹{discountAmount.toLocaleString("en-IN")})
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setAppliedCouponCode("");
                              setDiscountAmount(0);
                              setPromoCode("");
                              setPromoError("");
                            }}
                            className="text-third hover:text-white cursor-pointer"
                            aria-label="Remove promo code"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : !showPromoInput ? (
                        <button
                          type="button"
                          onClick={() => {
                            setShowPromoInput(true);
                            setPromoError("");
                          }}
                          className="inline-flex items-center gap-1.5 text-sm text-blue-500 hover:text-blue-400 underline underline-offset-4 cursor-pointer transition-colors"
                        >
                          <Tag size={14} />
                          <span>Have a promo code?</span>
                        </button>
                      ) : (
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={promoCode}
                              onChange={(e) => {
                                setPromoCode(e.target.value.toUpperCase());
                                if (promoError) setPromoError("");
                              }}
                              placeholder="Enter promo code"
                              className="flex-1 px-3 py-2 text-sm rounded-lg border border-third/40 bg-secondary text-white placeholder:text-third focus:outline-none focus:border-primary"
                            />
                            <button
                              type="button"
                              onClick={handleApplyPromo}
                              disabled={!promoCode.trim() || isApplyingPromo}
                              className="px-4 py-2 text-sm font-semibold rounded-lg bg-primary text-secondary hover:opacity-90 disabled:opacity-50 cursor-pointer transition-all"
                            >
                              {isApplyingPromo ? "Applying..." : "Apply"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowPromoInput(false);
                                setPromoCode("");
                                setPromoError("");
                              }}
                              className="p-2 text-third hover:text-white cursor-pointer"
                              aria-label="Cancel promo code"
                            >
                              <X size={16} />
                            </button>
                          </div>
                          {promoError && (
                            <p className="text-xs text-red-400">{promoError}</p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Agree Text with Lock Icon */}
                    <div className="flex items-start gap-2.5 px-1 py-1 text-zinc-400">
                      <Lock size={14} className="text-zinc-500 shrink-0 mt-0.5" />
                      <p className="text-xs leading-normal">
                        By clicking Confirm Payment, you agree to complete the
                        payment workflow.
                      </p>
                    </div>

                    {/* Footer Buttons */}
                    <div className="flex flex-row justify-end gap-3 pt-2 w-full">
                      <Button
                        onClick={() => setStep(1)}
                        disabled={isSubmitting}
                        variant="outlineSecondary"
                        size="sm"
                        className="flex-1 sm:flex-none whitespace-nowrap"
                      >
                        Back
                      </Button>
                      <Button
                        onClick={() => handlePayment()}
                        disabled={isSubmitting}
                        loading={isSubmitting}
                        variant="ghost"
                        size="sm"
                        className="flex-1 sm:flex-none whitespace-nowrap"
                      >
                        <span className="mt-0.5">Confirm Payment</span>
                      </Button>
                    </div>
                  </div>
                );
              })()}

              {/* ---- STEP 3: Success ---- */}
              {step === 3 && (
                <>
                  <div className="flex flex-col items-center justify-center text-center py-8 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 border border-green-500/20">
                      <svg
                        className="w-8 h-8"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                    <h2 className="text-2xl font-bold">Inspection Booked.</h2>
                    <p className="text-sm text-third max-w-sm">
                      Your payment is confirmed and your inspection request is
                      now live. A Reecomm inspector will be assigned shortly —
                      you can track every step right here.
                    </p>
                    <div className="pt-2">
                      <Button
                        variant="ghost"
                        size="md"
                        onClick={() => {
                          closeModal();
                          router.push("/user/details/inspections");
                        }}
                        showIcon={false}
                      >
                        Track Your Inspection &rarr;
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {trackingInspection && (
        <InspectionTrackingModal
          inspection={trackingInspection}
          onClose={handleCloseTracking}
          animateModal={animateTrackingModal}
          vehicle={vehicle}
        />
      )}
    </section>
  );
}
