"use client";
import Image from "next/image";

import { useState, useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X, Search, Loader2, CarFront, SlidersHorizontal, ShieldCheck, FileCheck2, Tag, Calendar, IndianRupee, MapPin, Fuel, Gauge, KeyRound, CheckCircle2 } from "lucide-react";
import Button from "@/components/ui/button";
import Link from "next/link";
import { getVehicleOverview } from "@/services/vehicle.service";
import { generateVehicleSlug } from "@/lib/helper";
import { useCompareStore } from "@/stores/useCompareStore";
import { useAuthStore } from "@/stores/useAuthStore";
import CompareSkeleton from "@/components/ui/skeleton/CompareSkeleton";
import {
    resolveVehicleImageSrc,
} from "@/lib/vehicleImage";

function CompareVehicleImage({ vehicle, alt, sizes = "96px" }) {
    const resolved = resolveVehicleImageSrc(vehicle);
    const [src, setSrc] = useState(resolved);

    useEffect(() => {
        setSrc(resolved);
    }, [resolved]);

    if (!src) {
        return (
            <span className="text-[8px] sm:text-[10px] text-primary/40 font-medium">
                No Img
            </span>
        );
    }

    return (
        <Image
            src={src}
            loading="lazy"
            alt={alt || "car"}
            width={800}
            height={500}
            sizes={sizes}
            className="w-full h-full object-cover"
            onError={() => {
                setSrc(null);
            }}
        />
    );
}

export default function VehicleComparePopup({
    isOpen,
    onClose,
    selectedVehicle
}) {
    const { isVehicleDetails, compareVehicles, removeFromCompare } = useCompareStore();
    const [detailedVehicles, setDetailedVehicles] = useState([]);
    const [isFetchingDetails, setIsFetchingDetails] = useState(false);
    const { isLoggedIn, openLoginPopup } = useAuthStore();
    const [isClosing, setIsClosing] = useState(false);

    // Independent state for both sides
    const [leftVehicle, setLeftVehicle] = useState(null);
    const [rightVehicle, setRightVehicle] = useState(null);
    const [leftSearch, setLeftSearch] = useState("");
    const [rightSearch, setRightSearch] = useState("");

    const [isComparing, setIsComparing] = useState(false);

    // API State
    const [wishlistCars, setWishlistCars] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    // Full Compare API State
    const [isFetchingComparison, setIsFetchingComparison] = useState(false);
    const [fullCompareData, setFullCompareData] = useState(null);
    const compareSectionRef = useRef(null);

    const getSearchResults = (searchTerm) =>
        searchTerm
            ? wishlistCars.filter(c => `${c.makerName} ${c.modelName}`.toLowerCase().includes(searchTerm.toLowerCase()))
            : wishlistCars;

    // Auto-lock body scroll when popup is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "unset";
        }
        return () => {
            document.body.style.overflow = "unset";
        };
    }, [isOpen]);

    useEffect(() => {
        if (isOpen) {
            // Reset states
            if (compareVehicles.length > 0) {
                setLeftVehicle(compareVehicles[0]);
                if (compareVehicles.length > 1) {
                    setRightVehicle(compareVehicles[1]);
                    // Auto-trigger comparison if two are provided
                    setTimeout(() => {
                        handleCompareNowExplicit(compareVehicles[0], compareVehicles[1]);
                    }, 100);
                }
            } else if (isVehicleDetails && selectedVehicle) {
                setLeftVehicle(selectedVehicle);
            } else {
                setLeftVehicle(null);
            }
            if (compareVehicles.length < 2) setRightVehicle(null);
            setLeftSearch("");
            setRightSearch("");
            setIsClosing(false);
            setIsComparing(false);
            setFullCompareData(null);
            setWishlistCars([]);
            setIsLoading(false);

            if (compareVehicles.length >= 2) {
                setIsFetchingDetails(true);
                Promise.all(
                    compareVehicles.map(async (v) => {
                        try {
                            const res = await getVehicleOverview(v.id);
                            return res?.data ? { ...v, ...res.data } : v;
                        } catch {
                            return v;
                        }
                    })
                ).then((results) => {
                    setDetailedVehicles(results);
                    setIsFetchingDetails(false);
                });
            } else {
                setDetailedVehicles([]);
            }
        }
    }, [isOpen, isVehicleDetails, selectedVehicle]);

    const triggerClose = useCallback(() => {
        setIsClosing(true);
        setTimeout(() => {
            setIsClosing(false);
            onClose();
        }, 250);
    }, [onClose]);

    const handleCompareNowExplicit = async (v1, v2) => {
        if (!v1?.id || !v2?.id) return;

        setIsFetchingComparison(true);
        try {
            const [res1, res2] = await Promise.all([
                getVehicleOverview(v1.id),
                getVehicleOverview(v2.id)
            ]);

            if (res1?.data && res2?.data) {
                setFullCompareData({ v1: res1.data, v2: res2.data });
                setIsComparing(true);

                setTimeout(() => {
                    compareSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
            }
        } catch (error) {
            console.error("Failed to fetch detailed comparison specs", error);
        } finally {
            setIsFetchingComparison(false);
        }
    };

    const handleCompareNow = () => handleCompareNowExplicit(leftVehicle, rightVehicle);

    if (!isOpen && !isClosing) return null;

    const renderVehicleBox = (vehicle, side) => {
        const isSearchable = side === "right" || (side === "left" && !isVehicleDetails);
        const currentSearch = side === "left" ? leftSearch : rightSearch;
        const setCurrentSearch = side === "left" ? setLeftSearch : setRightSearch;
        const setSideVehicle = side === "left" ? setLeftVehicle : setRightVehicle;
        const searchResults = getSearchResults(currentSearch);

        if (isSearchable && !vehicle) {
            return (
                <div className="border border-dashed border-primary/30 rounded-xl p-2 sm:p-4 flex flex-col h-full bg-primary/5 min-h-[220px] sm:min-h-[300px]">
                    <div className="flex items-center border rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 bg-secondary mb-3 border-primary/20">
                        <Search size={14} className="text-primary/60 shrink-0" />
                        <input
                            placeholder="Wishlist..."
                            className="bg-transparent outline-none ml-1 sm:ml-2 text-primary w-full text-[10px] sm:text-sm placeholder:text-primary/40 truncate"
                            value={currentSearch}
                            onChange={(e) => setCurrentSearch(e.target.value)}
                        />
                    </div>
                    <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[225px] sm:max-h-[350px] custom-scrollbar">
                        {isLoading ? (
                            <div className="space-y-2">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className="p-1.5 sm:p-3 rounded-lg border border-primary/10 flex items-center gap-2 sm:gap-3">
                                        <div className="skeleton-shimmer w-8 h-8 sm:w-12 sm:h-12 rounded-md shrink-0" />
                                        <div className="flex-1 space-y-1.5">
                                            <div className="skeleton-shimmer h-3 sm:h-4 w-[70%] rounded-md" />
                                            <div className="skeleton-shimmer h-2.5 sm:h-3 w-[45%] rounded-md" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : searchResults.length > 0 ? (
                            searchResults.map((v, i) => (
                                <div
                                    key={i}
                                    onClick={() => setSideVehicle(v)}
                                    className="p-1.5 sm:p-3 bg-secondary rounded-lg border border-primary/10 cursor-pointer hover:border-primary/40 focus:bg-primary/5 transition-colors flex items-center gap-2 sm:gap-3"
                                >
                                    <div className="w-8 h-8 sm:w-12 sm:h-12 bg-primary/5 rounded-md overflow-hidden relative shrink-0 flex items-center justify-center">
                                        {resolveVehicleImageSrc(v) ? (
                                            <CompareVehicleImage
                                                vehicle={v}
                                                alt="car"
                                                sizes="48px"
                                            />
                                        ) : (
                                            <span className="text-[8px] sm:text-[10px] text-primary/40 font-medium">No Img</span>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-[10px] sm:text-sm font-semibold text-primary truncate leading-tight">
                                            {v.makerName} {v.modelName}
                                        </div>
                                        <div className="text-[9px] sm:text-xs text-primary/60 mt-0.5">
                                            ₹{v.price?.toLocaleString("en-IN") || "NA"}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center text-primary/50 text-[10px] sm:text-sm mt-2 sm:mt-4 px-1">
                                {currentSearch ? "Not found" : "Empty wishlist"}
                            </div>
                        )}
                    </div>
                </div>
            );
        }

        if (!vehicle) return null;

        const name = [vehicle.makerName, vehicle.modelName, vehicle.variantName].filter(Boolean).join(" ");

        return (
            <div className="border border-primary/20 rounded-xl p-2 sm:p-4 flex flex-col h-full bg-secondary shadow-sm relative group transition-all duration-300">
                <div className="w-full h-20 sm:h-40 bg-primary/5 rounded-lg mb-2 sm:mb-4 relative overflow-hidden flex items-center justify-center shrink-0">
                    {resolveVehicleImageSrc(vehicle) ? (
                        <CompareVehicleImage
                            vehicle={vehicle}
                            alt={name}
                            sizes="(max-width: 640px) 50vw, 320px"
                        />
                    ) : (
                        <span className="text-primary/30 text-[10px] sm:text-sm font-medium">No Image</span>
                    )}
                </div>

                <h3 className="text-xs sm:text-base font-bold text-primary line-clamp-2 min-h-[32px] sm:min-h-[48px] mb-1 sm:mb-2 leading-tight">
                    {name || "Vehicle Info"}
                </h3>

                <div className="text-sm sm:text-xl font-bold text-primary mb-2 sm:mb-4 truncate">
                    {vehicle.price ? `₹${vehicle.price.toLocaleString("en-IN")}` : "Price TBA"}
                </div>

                <div className="space-y-1 sm:space-y-3 mt-auto pt-2 sm:pt-4 border-t border-primary/10">
                    <div className="flex flex-col xl:flex-row justify-between text-[9px] sm:text-sm leading-tight gap-0.5">
                        <span className="text-primary/60">Year</span>
                        <span className="font-medium text-primary xl:text-right truncate">{vehicle.registrationYear || vehicle.yearOfMfg || "-"}</span>
                    </div>
                    <div className="flex flex-col xl:flex-row justify-between text-[9px] sm:text-sm leading-tight gap-0.5">
                        <span className="text-primary/60">Fuel</span>
                        <span className="font-medium text-primary xl:text-right truncate">{vehicle.fuelType || "-"}</span>
                    </div>
                    <div className="flex flex-col xl:flex-row justify-between text-[9px] sm:text-sm leading-tight gap-0.5">
                        <span className="text-primary/60 xl:hidden">Trans.</span>
                        <span className="text-primary/60 hidden xl:inline">Transmission</span>
                        <span className="font-medium text-primary xl:text-right truncate">{vehicle.transmission || vehicle.transmissionType || "-"}</span>
                    </div>
                    <div className="flex flex-col xl:flex-row justify-between text-[9px] sm:text-sm leading-tight gap-0.5">
                        <span className="text-primary/60">Driven</span>
                        <span className="font-medium text-primary xl:text-right truncate">{vehicle.kmDriven ? `${vehicle.kmDriven.toLocaleString("en-IN")} km` : "-"}</span>
                    </div>
                </div>

                {/* Remove Button (Only for searchable slots) */}
                {isSearchable && !isComparing && (
                    <button
                        onClick={(e) => { e.stopPropagation(); setSideVehicle(null); }}
                        className="absolute top-1 right-1 sm:top-2 sm:right-2 bg-white/80 backdrop-blur-md p-1 sm:p-1.5 rounded-full text-red-500 cursor-pointer hover:bg-white shadow-sm opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                    >
                        <X size={12} className="sm:w-4 sm:h-4" />
                    </button>
                )}
            </div>
        );
    };

    const renderCompareSection = (title, fields) => (
        <div className="mb-6">
            <h4 className="font-semibold text-primary mb-3 bg-primary/5 px-3 py-2 rounded-md uppercase tracking-wider text-xs sm:text-sm text-center">{title}</h4>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 text-xs sm:text-sm px-1 sm:px-2">
                <div className="space-y-1 sm:space-y-2">
                    {fields.map((f, i) => (
                        <div key={i} className="flex flex-col xl:flex-row justify-between border-b border-primary/10 pb-1.5 pt-1">
                            <span className="text-primary/60 block xl:inline">{f.label}</span>
                            <span className="font-medium text-primary text-left xl:text-right">{f.val1}</span>
                        </div>
                    ))}
                </div>
                <div className="space-y-1 sm:space-y-2">
                    {fields.map((f, i) => (
                        <div key={i} className="flex flex-col xl:flex-row justify-between border-b border-primary/10 pb-1.5 pt-1">
                            <span className="text-primary/60 block xl:inline">{f.label}</span>
                            <span className="font-medium text-primary text-left xl:text-right">{f.val2}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const v1 = fullCompareData?.v1;
    const v2 = fullCompareData?.v2;

    const overviewFields = isComparing && fullCompareData ? [
        { label: "Make", val1: v1?.makerName || "-", val2: v2?.makerName || "-" },
        { label: "Model", val1: v1?.modelName || "-", val2: v2?.modelName || "-" },
        { label: "Variant", val1: v1?.variantName || "-", val2: v2?.variantName || "-" },
        { label: "Registration Year", val1: v1?.yearOfMfg || "-", val2: v2?.yearOfMfg || "-" },
        { label: "Price", val1: v1?.price ? `₹${v1.price.toLocaleString("en-IN")}` : "-", val2: v2?.price ? `₹${v2.price.toLocaleString("en-IN")}` : "-" },
        { label: "Colour", val1: v1?.colour || "-", val2: v2?.colour || "-" },
    ] : [];

    const specFields = isComparing && fullCompareData ? [
        { label: "Fuel Type", val1: v1?.fuelType || "-", val2: v2?.fuelType || "-" },
        { label: "Transmission", val1: v1?.transmissionType || "-", val2: v2?.transmissionType || "-" },
        { label: "Kilometers", val1: v1?.kmDriven ? `${v1.kmDriven.toLocaleString()} km` : "-", val2: v2?.kmDriven ? `${v2.kmDriven.toLocaleString()} km` : "-" },
        { label: "Ownership", val1: v1?.ownership ? `${v1.ownership} Owner` : "1st Owner", val2: v2?.ownership ? `${v2.ownership} Owner` : "1st Owner" },
        { label: "CNG Fitted", val1: v1?.isCngFitted ? "Yes" : "No", val2: v2?.isCngFitted ? "Yes" : "No" },
    ] : [];

    const formatInspectionRating = (v) => {
        if (!v) return "-";
        const isSelf = v.inspectionStatus === "SELF_INSPECTED";
        const isReecomm = v.inspectionStatus === "AVX_INSPECTED" || v.inspectionStatus === "REECOMM_INSPECTED" || v.inspectionStatus === "AI_INSPECTED";
        const typeStr = isSelf ? "Self Inspected" : isReecomm ? "Reecomm Inspected" : (v.inspectionStatus ? v.inspectionStatus.replace(/_/g, " ") : "Self Inspected");
        const rating = v.avxInspectionRating || v.rating;

        if (rating) {
            return `${rating} (${typeStr})`;
        }
        return typeStr;
    };

    const conditionFields = isComparing && fullCompareData ? [
        {
            label: "Inspection Type",
            val1: v1?.inspectionStatus === "SELF_INSPECTED" ? "Self Inspected" : (v1?.inspectionStatus === "AVX_INSPECTED" || v1?.avxInspectionRating) ? "Reecomm Inspected" : "Self Inspected",
            val2: v2?.inspectionStatus === "SELF_INSPECTED" ? "Self Inspected" : (v2?.inspectionStatus === "AVX_INSPECTED" || v2?.avxInspectionRating) ? "Reecomm Inspected" : "Self Inspected"
        },
        {
            label: "Inspection Rating",
            val1: formatInspectionRating(v1),
            val2: formatInspectionRating(v2)
        },
        { label: "Spare Key", val1: v1?.spareKey ? "Available" : "No", val2: v2?.spareKey ? "Available" : "No" },
        { label: "Spare Wheel", val1: v1?.spareWheel ? "Available" : "No", val2: v2?.spareWheel ? "Available" : "No" },
        { label: "Test Drive", val1: v1?.testDriveAvl ? "Available" : "Not Available", val2: v2?.testDriveAvl ? "Available" : "Not Available" },
    ] : [];

    const inspectFields = isComparing && fullCompareData ? [
        { label: "RTO Passing", val1: v1?.vehicleDocument?.rtoPassing || "-", val2: v2?.vehicleDocument?.rtoPassing || "-" },
        { label: "Insurance Status", val1: v1?.vehicleDocument?.insurance ? "Valid" : "Expired/NA", val2: v2?.vehicleDocument?.insurance ? "Valid" : "Expired/NA" },
        { label: "PUC Status", val1: v1?.vehicleDocument?.puc ? "Valid" : "Expired/NA", val2: v2?.vehicleDocument?.puc ? "Valid" : "Expired/NA" },
    ] : [];

    const modalContent = (
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 py-6 sm:p-4 sm:py-8 overflow-hidden"
            onClick={triggerClose}
            style={{ animation: isClosing ? 'modalBackdropOut 0.25s ease-in forwards' : 'modalBackdropIn 0.25s ease-out' }}
        >
            <div
                className={`w-full ${compareVehicles.length > 2 ? "max-w-[1200px]" : "max-w-[850px]"} max-h-full sm:max-h-[90vh] rounded-xl sm:rounded-2xl bg-secondary shadow-2xl relative flex flex-col overflow-hidden`}
                onClick={(e) => e.stopPropagation()}
                style={{ animation: isClosing ? 'modalCardOut 0.25s ease-in forwards' : 'modalCardIn 0.3s ease-out' }}
            >
                <div className="sticky top-0 bg-secondary px-4 py-3 flex items-center justify-between border-b border-primary/10 shadow-sm shrink-0 z-30">
                    <h2 className="text-lg sm:text-2xl font-semibold font-primary text-primary m-0">
                        Compare Vehicles
                    </h2>
                    <button
                        onClick={triggerClose}
                        className="bg-white cursor-pointer p-1.5 sm:p-1.5 rounded-full hover:opacity-80 text-black shadow-md transition-all shrink-0"
                        aria-label="Close modal"
                    >
                        <X size={17} className="text-black sm:w-4 sm:h-4" />
                    </button>
                </div>

                <div className="overflow-y-auto custom-scrollbar flex-1 p-3 sm:p-5 md:p-6 flex flex-col">
                    {compareVehicles.length >= 2 ? (
                        (() => {
                            const vehiclesToShow = detailedVehicles.length === compareVehicles.length ? detailedVehicles : compareVehicles;
                            const sections = [
                                {
                                    title: "Overview",
                                    Icon: CarFront,
                                    rows: [
                                        { label: "Make", Icon: Tag, getValue: (v) => v?.makerName || "-" },
                                        { label: "Model", Icon: CarFront, getValue: (v) => v?.modelName || "-" },
                                        { label: "Variant", Icon: Tag, getValue: (v) => v?.variantName || "-" },
                                        { label: "Vehicle Type", Icon: CarFront, getValue: (v) => v?.vehicleType ? String(v.vehicleType).replaceAll("_", " ") : "-" },
                                        { label: "Sub Type", Icon: CarFront, getValue: (v) => v?.vehicleSubType ? String(v.vehicleSubType).replaceAll("_", " ") : "-" },
                                        { label: "Registration Year", Icon: Calendar, getValue: (v) => v?.yearOfMfg || v?.registrationYear || "-" },
                                        { label: "Price", Icon: IndianRupee, getValue: (v) => v?.price != null ? `₹${Number(v.price).toLocaleString("en-IN")}` : "-" },
                                        { label: "Negotiable", Icon: CheckCircle2, getValue: (v) => v?.isNegotiable ? "Yes" : "No" },
                                        { label: "Colour", Icon: Tag, getValue: (v) => v?.vehicleDocument?.rcVehicleColor || v?.colour || "-" },
                                        { label: "Location", Icon: MapPin, getValue: (v) => [v?.vehicleAddress?.city || v?.address?.city || v?.city, v?.vehicleAddress?.state || v?.address?.state || v?.state].filter(Boolean).join(", ") || "-" },
                                    ],
                                },
                                {
                                    title: "Specifications",
                                    Icon: SlidersHorizontal,
                                    rows: [
                                        { label: "Fuel Type", Icon: Fuel, getValue: (v) => v?.fuelType ? String(v.fuelType).replaceAll("_PLUS_", " + ").replaceAll("_", " ") : "-" },
                                        { label: "Transmission", Icon: SlidersHorizontal, getValue: (v) => v?.transmissionType || v?.transmission || "-" },
                                        { label: "Kilometers", Icon: Gauge, getValue: (v) => v?.kmDriven != null ? `${Number(v.kmDriven).toLocaleString("en-IN")} km` : "-" },
                                        { label: "Ownership", Icon: CheckCircle2, getValue: (v) => v?.ownership ? `${v.ownership} Owner` : v?.owner || "1st Owner" },
                                        { label: "CNG Fitted", Icon: Fuel, getValue: (v) => v?.isCngFitted ? (v?.cngType || "Yes") : "No" },
                                        { label: "Spare Key", Icon: KeyRound, getValue: (v) => v?.spareKey ? "Yes" : "No" },
                                        { label: "Spare Wheel", Icon: CheckCircle2, getValue: (v) => v?.spareWheel ? "Yes" : "No" },
                                    ],
                                },
                                {
                                    title: "Condition",
                                    Icon: ShieldCheck,
                                    rows: [
                                        { label: "Inspection Rating", Icon: ShieldCheck, getValue: (v) => formatInspectionRating(v) },
                                        { label: "Challan Pending", Icon: FileCheck2, getValue: (v) => v?.hasChallan ? "Yes" : "No" },
                                        { label: "Test Drive", Icon: CarFront, getValue: (v) => v?.testDriveAvl ? "Available" : "Not Available" },
                                        { label: "Last Service Date", Icon: Calendar, getValue: (v) => v?.lastServiceDate ? new Date(v.lastServiceDate).toLocaleDateString("en-IN") : "-" },
                                    ],
                                },
                                {
                                    title: "Inspection & Documents",
                                    Icon: FileCheck2,
                                    rows: [
                                        { label: "Inspection Status", Icon: ShieldCheck, getValue: (v) => v?.inspectionStatus ? String(v.inspectionStatus).replaceAll("_", " ") : "-" },
                                        { label: "Insurance Status", Icon: FileCheck2, getValue: (v) => v?.vehicleDocument?.insurance ? "Valid" : "Expired/NA" },
                                        { label: "Insurance Type", Icon: FileCheck2, getValue: (v) => v?.vehicleDocument?.typeOfInsurance || "-" },
                                        { label: "PUC Status", Icon: CheckCircle2, getValue: (v) => v?.vehicleDocument?.puc ? "Valid" : "Expired/NA" },
                                        { label: "RTO Passing", Icon: MapPin, getValue: (v) => v?.vehicleDocument?.rtoPassing || "-" },
                                        { label: "Reg. State", Icon: MapPin, getValue: (v) => v?.vehicleDocument?.regState || "-" },
                                        { label: "Under Finance", Icon: IndianRupee, getValue: (v) => v?.vehicleDocument?.underFinance == null ? "-" : (v.vehicleDocument.underFinance ? "Yes" : "No") },
                                    ],
                                },
                            ];

                            return (
                                <div className="overflow-x-auto custom-scrollbar rounded-xl border border-primary/15">
                                    <table className="w-full min-w-[760px] text-left border-collapse text-xs sm:text-sm">
                                        <thead>
                                            <tr className="border-b border-primary/15 align-top">
                                                <th className="p-3 sm:p-4 md:sticky md:left-0 z-20 bg-secondary w-44 sm:w-52 border-r border-primary/10 font-normal">
                                                    <div className="flex flex-col justify-start">
                                                        <div>
                                                            <h3 className="text-sm sm:text-base font-bold font-primary text-primary">
                                                                Vehicle Overview
                                                            </h3>
                                                            <p className="text-[11px] sm:text-xs font-secondary text-third mt-1 leading-relaxed">
                                                                Compare features, specifications, condition, and inspection side-by-side.
                                                            </p>
                                                        </div>
                                                    </div>
                                                </th>
                                                {vehiclesToShow.map((v, idx) => {
                                                    const title = v.title || [v.makerName, v.modelName, v.variantName].filter(Boolean).join(" ") || "Vehicle";
                                                    const thumb = v.thumbnailUrl || v.image;
                                                    const vdpHref = v.id ? `/vehicle/details/${generateVehicleSlug(v)}/${v.id}` : "#";
                                                    return (
                                                        <th key={v.id || idx} className="p-3 min-w-[200px] sm:min-w-[220px] border-r border-primary/10 last:border-r-0 font-normal align-top">
                                                            <div className="relative flex flex-col gap-2">
                                                                <div className="w-full h-28 rounded-lg overflow-hidden bg-black/40">
                                                                    {thumb ? (
                                                                        <img src={thumb} alt={title} className="w-full h-full object-cover" />
                                                                    ) : (
                                                                        <div className="w-full h-full flex items-center justify-center text-xs text-third">No Image</div>
                                                                    )}
                                                                </div>
                                                                <p className="text-xs sm:text-sm font-bold font-primary text-primary line-clamp-2 leading-snug">{title}</p>
                                                                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] sm:text-[11px] text-third">
                                                                    {(v.yearOfMfg || v.registrationYear) && <span>{v.yearOfMfg || v.registrationYear}</span>}
                                                                    {v.kmDriven != null && <span>• {Number(v.kmDriven).toLocaleString("en-IN")} km</span>}
                                                                    {v.fuelType && <span>• {String(v.fuelType).replaceAll("_PLUS_", " + ").replaceAll("_", " ")}</span>}
                                                                </div>
                                                                <div className="flex items-center justify-between gap-2 pt-1">
                                                                    {v.price != null && (
                                                                        <span className="text-sm font-extrabold text-fourth">
                                                                            ₹{Number(v.price).toLocaleString("en-IN")}
                                                                        </span>
                                                                    )}
                                                                    <Link
                                                                        href={vdpHref}
                                                                        onClick={triggerClose}
                                                                        className="px-2.5 py-1 rounded-full bg-fourth text-white text-[10px] sm:text-[11px] font-semibold font-secondary hover:bg-fourth/90 transition-colors shrink-0"
                                                                    >
                                                                        View Details
                                                                    </Link>
                                                                </div>
                                                            </div>
                                                        </th>
                                                    );
                                                })}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {sections.map((section) => (
                                                <>
                                                    <tr key={`sec-${section.title}`} className="bg-fourth/10 border-y border-fourth/20">
                                                        <td colSpan={vehiclesToShow.length + 1} className="py-2.5 px-3 sm:px-4 font-bold font-primary text-fourth uppercase tracking-wider text-[11px] sm:text-xs">
                                                            <div className="flex items-center gap-2">
                                                                {section.Icon && <section.Icon size={14} className="text-fourth shrink-0" />}
                                                                <span>{section.title}</span>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                    {section.rows.map((row) => (
                                                        <tr key={`${section.title}-${row.label}`} className="border-b border-primary/10 last:border-b-0">
                                                            <td className="py-2.5 px-3 sm:px-4 md:sticky md:left-0 z-10 bg-secondary text-primary/90 font-semibold font-secondary whitespace-nowrap border-r border-primary/15">
                                                                <div className="flex items-center gap-2">
                                                                    {row.Icon && <row.Icon size={14} className="text-fourth shrink-0" />}
                                                                    <span>{row.label}</span>
                                                                </div>
                                                            </td>
                                                            {vehiclesToShow.map((v, idx) => (
                                                                <td key={v.id || idx} className="py-2.5 px-3 font-medium font-secondary text-primary border-r border-primary/10 last:border-r-0">
                                                                    {row.getValue(v)}
                                                                </td>
                                                            ))}
                                                        </tr>
                                                    ))}
                                                </>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            );
                        })()
                    ) : (
                        <>
                            <div className="grid grid-cols-2 gap-2 sm:gap-6 relative mb-4 sm:mb-6 shrink-0">
                                <div>
                                    {renderVehicleBox(leftVehicle, "left")}
                                </div>

                                <div className="absolute left-1/2 top-[40%] sm:top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 sm:w-10 sm:h-10 bg-primary text-secondary rounded-full flex items-center justify-center font-bold text-[8px] sm:text-sm shadow-md z-10 border-2 sm:border-[3px] border-secondary">
                                    VS
                                </div>

                                <div>
                                    {renderVehicleBox(rightVehicle, "right")}
                                </div>
                            </div>

                            {!isComparing && (
                                <div className="flex justify-end w-full mb-2">
                                    <Button
                                        variant="outlineSecondary"
                                        locked={!leftVehicle || !rightVehicle || isFetchingComparison}
                                        className="py-2 w-[160px] sm:w-[180px] text-sm flex items-center justify-center gap-2 transition-all"
                                        onClick={handleCompareNow}
                                    >
                                        {isFetchingComparison ? (
                                            <>
                                                <Loader2 className="animate-spin" size={16} />
                                                <span>Fetching...</span>
                                            </>
                                        ) : (
                                            "Compare Now"
                                        )}
                                    </Button>
                                </div>
                            )}

                            {isComparing && (
                                <div ref={compareSectionRef} className="mt-2 sm:mt-4 border-t border-primary/20 pt-6 animate-fade-in transition-all scroll-m-4">
                                    <h3 className="text-lg sm:text-xl font-bold text-primary mb-6 text-center">Detailed Comparison</h3>
                                    <div className="space-y-4">
                                        {[
                                            {
                                                title: "Overview",
                                                rows: [
                                                    { label: "Make", getValue: (v) => v?.makerName || "-" },
                                                    { label: "Model", getValue: (v) => v?.modelName || "-" },
                                                    { label: "Variant", getValue: (v) => v?.variantName || "-" },
                                                    { label: "Vehicle Type", getValue: (v) => v?.vehicleType ? String(v.vehicleType).replaceAll("_", " ") : "-" },
                                                    { label: "Sub Type", getValue: (v) => v?.vehicleSubType ? String(v.vehicleSubType).replaceAll("_", " ") : "-" },
                                                    { label: "Registration Year", getValue: (v) => v?.yearOfMfg || v?.registrationYear || "-" },
                                                    { label: "Price", getValue: (v) => v?.price != null ? `₹${Number(v.price).toLocaleString("en-IN")}` : "-" },
                                                    { label: "Negotiable", getValue: (v) => v?.isNegotiable ? "Yes" : "No" },
                                                    { label: "Colour", getValue: (v) => v?.vehicleDocument?.rcVehicleColor || v?.colour || "-" },
                                                    { label: "Location", getValue: (v) => [v?.vehicleAddress?.city || v?.address?.city || v?.city, v?.vehicleAddress?.state || v?.address?.state || v?.state].filter(Boolean).join(", ") || "-" },
                                                ],
                                            },
                                            {
                                                title: "Specifications",
                                                rows: [
                                                    { label: "Fuel Type", getValue: (v) => v?.fuelType ? String(v.fuelType).replaceAll("_PLUS_", " + ").replaceAll("_", " ") : "-" },
                                                    { label: "Transmission", getValue: (v) => v?.transmissionType || v?.transmission || "-" },
                                                    { label: "Kilometers", getValue: (v) => v?.kmDriven != null ? `${Number(v.kmDriven).toLocaleString("en-IN")} km` : "-" },
                                                    { label: "Ownership", getValue: (v) => v?.ownership ? `${v.ownership} Owner` : v?.owner || "1st Owner" },
                                                    { label: "CNG Fitted", getValue: (v) => v?.isCngFitted ? (v?.cngType || "Yes") : "No" },
                                                    { label: "Spare Key", getValue: (v) => v?.spareKey ? "Yes" : "No" },
                                                    { label: "Spare Wheel", getValue: (v) => v?.spareWheel ? "Yes" : "No" },
                                                ],
                                            },
                                            {
                                                title: "Condition",
                                                rows: [
                                                    { label: "Inspection Rating", getValue: (v) => formatInspectionRating(v) },
                                                    { label: "Challan Pending", getValue: (v) => v?.hasChallan ? "Yes" : "No" },
                                                    { label: "Test Drive", getValue: (v) => v?.testDriveAvl ? "Available" : "Not Available" },
                                                    { label: "Last Service Date", getValue: (v) => v?.lastServiceDate ? new Date(v.lastServiceDate).toLocaleDateString("en-IN") : "-" },
                                                ],
                                            },
                                            {
                                                title: "Inspection & Documents",
                                                rows: [
                                                    { label: "Inspection Status", getValue: (v) => v?.inspectionStatus ? String(v.inspectionStatus).replaceAll("_", " ") : "-" },
                                                    { label: "Insurance Status", getValue: (v) => v?.vehicleDocument?.insurance ? "Valid" : "Expired/NA" },
                                                    { label: "Insurance Type", getValue: (v) => v?.vehicleDocument?.typeOfInsurance || "-" },
                                                    { label: "PUC Status", getValue: (v) => v?.vehicleDocument?.puc ? "Valid" : "Expired/NA" },
                                                    { label: "RTO Passing", getValue: (v) => v?.vehicleDocument?.rtoPassing || "-" },
                                                    { label: "Reg. State", getValue: (v) => v?.vehicleDocument?.regState || "-" },
                                                    { label: "Under Finance", getValue: (v) => v?.vehicleDocument?.underFinance == null ? "-" : (v.vehicleDocument.underFinance ? "Yes" : "No") },
                                                ],
                                            },
                                        ].map((section) => (
                                            <div key={section.title} className="mb-4">
                                                <h4 className="font-semibold text-primary/90 bg-primary/5 py-2 px-3 rounded-lg mb-2.5 text-center uppercase tracking-wider text-xs sm:text-sm">
                                                    {section.title}
                                                </h4>
                                                <div className="overflow-x-auto custom-scrollbar">
                                                    <table className="w-full min-w-[640px] text-left border-collapse text-xs sm:text-sm">
                                                        <tbody>
                                                            {section.rows.map((row) => (
                                                                <tr key={row.label} className="border-b border-primary/10">
                                                                    <td className="py-2.5 px-3 md:sticky md:left-0 z-10 bg-secondary/95 text-primary/90 font-semibold whitespace-nowrap w-36 sm:w-44 border-r border-primary/10">
                                                                        {row.label}
                                                                    </td>
                                                                    {compareVehicles.map((v, idx) => (
                                                                        <td key={v.id || idx} className="py-2 px-3 font-medium text-primary">
                                                                            {row.getValue(v)}
                                                                        </td>
                                                                    ))}
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );

    if (!isOpen) return null;

    return typeof document !== "undefined"
        ? createPortal(modalContent, document.body)
        : null;
}