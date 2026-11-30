"use client";
import React from "react";
import AppDownloadButtons from "@/components/ui/AppDownloadButtons";
import { Check } from "lucide-react";

export default function VehicleServiceAppBanner({ className = "" }) {
  return (
    <section className={`w-full bg-fourth text-white py-6 sm:py-7 ${className}`}>
      <div className="container mx-auto px-4 lg:px-0">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          {/* Left: Headline & Information */}
          <div className="max-w-2xl">
            <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-tight font-primary leading-snug">
              Track Vehicle Records, Challans &amp; Expiries on the App
            </h3>

            <p className="text-xs sm:text-sm md:text-base text-white/95 mt-1 font-normal leading-relaxed max-w-xl">
              Get real-time traffic challan notifications, digital RC &amp; insurance document vault, and instant validity renewal alerts on your phone.
            </p>

            {/* Feature Checkmarks */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-3 text-xs sm:text-sm text-white font-medium">
              <span className="flex items-center gap-1.5">
                <Check className="w-4 h-4 stroke-[3] text-white shrink-0" />
                <span>Live Challan Alerts</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-4 h-4 stroke-[3] text-white shrink-0" />
                <span>Digital RC &amp; Insurance Vault</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-4 h-4 stroke-[3] text-white shrink-0" />
                <span>Free for iOS &amp; Android</span>
              </span>
            </div>
          </div>

          {/* Right: Common AppDownloadButtons Component */}
          <div className="shrink-0 w-full sm:w-auto">
            <AppDownloadButtons
              variant="dark"
              direction="row"
              disableRedirect={true}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
