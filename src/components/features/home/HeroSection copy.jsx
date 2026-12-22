"use client";
import { useState, useMemo } from "react";
import StickyHeroNavbar from "./StickyHeroNavbar";
import VehicleFilterBar from "./VehicleFilterBar";
import { Car, ShieldCheck, CheckCircle2, Headphones } from "lucide-react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";
import { useQuery } from "@tanstack/react-query";
import { getDisplayImageQuery } from "@/queries/user.queries";

import "swiper/css";
import "swiper/css/effect-fade";

const slidesData = [
  {
    id: 1,
    isDark: true,
    line1: "WISH EK GAADI KI.",
    line2: "CHOICES DHER",
    line3: "SAARI!",
    highlightLine: 3,
    subtitle:
      "Is Christmas, explore karo apni next pre-owned car. Hatchbacks, Sedans aur SUVs – find the one that feels right.",
  },
  {
    id: 2,
    isDark: true,
    line1: "YOUR FAVOURITE RIDE.",
    line2: "AB AUR BHI",
    line3: "BETTER DEAL!",
    highlightLine: 3,
    subtitle:
      "Selected pre-owned vehicles par paao up to 5–15% savings. Your year-end deal is waiting!",
  },
  {
    id: 3,
    isDark: true,
    line1: "MAKE AN OFFER",
    line2: "& GET YOUR",
    line3: "GIFT!",
    highlightLine: 3,
    subtitle:
      "A little something extra is waiting for you this festive season.",
  },
  {
    id: 4,
    isDark: true,
    line1: "DEAL DHOONDO.",
    line2: "APNI NEXT RIDE",
    line3: "SHORTLIST KARO!",
    highlightLine: 3,
    subtitle:
      "Compare options, check prices aur shortlist karo apni favourite gaadi.",
  },
];

export default function HeroSection() {
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState("vehicles");
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  const { data: displayImages = [], isLoading } = useQuery(
    getDisplayImageQuery({ placement: "HOME_PAGE", platform: "WEB" })
  );

  const dynamicBanners = useMemo(() => {
    if (!Array.isArray(displayImages) || displayImages.length === 0) return [];
    const webBanners = displayImages.filter((item) => {
      const isActive = !item.status || item.status === "ACTIVE";
      const isWebPlatform = item.platform === "WEB" || item.platform === "BOTH";
      const hasWebImage = Boolean(
        item.webDesktopImageUrl || item.webTabletImageUrl || item.webMobileImageUrl
      );
      return isActive && isWebPlatform && hasWebImage;
    });
    return [...webBanners]
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
      .map((item, idx) => {
        const desktopImage = item.webDesktopImageUrl || item.webTabletImageUrl || item.webMobileImageUrl;
        const mobileImage = item.webMobileImageUrl || item.webTabletImageUrl || desktopImage;
        return {
          id: item.id || `hero-${item.displayOrder ?? idx}`,
          desktopImage,
          mobileImage,
          alt: item.title || `Hero banner ${idx + 1}`,
        };
      });
  }, [displayImages]);

  return (
    <section className="relative min-h-screen w-full flex flex-col justify-between items-center overflow-x-clip overflow-y-visible bg-linear-to-b from-[#15161a] via-[#101114] to-[#0b0c0e]">
      {/* Top Banner Carousel - Full height below top bar with no mask or bottom black cutoff */}
      <div
        className="absolute inset-0 z-0 overflow-hidden pointer-events-none"
      >
        {isLoading ? (
          <div className="w-full h-full bg-secondary/80 animate-pulse" />
        ) : dynamicBanners.length === 0 ? (
          <div className="w-full h-full bg-secondary flex items-center justify-center">
            <p className="text-lg sm:text-xl md:text-2xl text-third font-semibold">
              No banner
            </p>
          </div>
        ) : (
          <Swiper
            key={dynamicBanners.map((b) => b.id).join("-")}
            modules={[Autoplay, EffectFade]}
            effect="fade"
            fadeEffect={{ crossFade: true }}
            speed={1200}
            autoplay={
              dynamicBanners.length > 1
                ? { delay: 7000, disableOnInteraction: false }
                : false
            }
            loop={dynamicBanners.length > 1}
            allowTouchMove={false}
            className="w-full h-full"
            onSlideChange={(swiper) => setActiveSlideIndex(swiper.realIndex)}
          >
            {dynamicBanners.map((banner, index) => (
              <SwiperSlide key={banner.id}>
                <div className="block sm:hidden w-full h-full relative">
                  <Image
                    src={banner.mobileImage}
                    fill
                    className="w-full h-full object-cover object-top transition-opacity duration-1000"
                    alt={`${banner.alt} mobile`}
                    priority={index === 0}
                  />
                </div>
                <div className="hidden sm:block w-full h-full relative">
                  <Image
                    src={banner.desktopImage}
                    fill
                    className="w-full h-full object-cover object-left-top transition-opacity duration-1000"
                    alt={banner.alt}
                    priority={index === 0}
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        )}
        <div className="absolute inset-0 bg-black/25 pointer-events-none z-[1]" />
      </div>

      {/* Navbar */}
      <StickyHeroNavbar onScrollChange={setCollapsed} />

      {/* Hero Content Fold - Centered on mobile in upper blank area, left-aligned on desktop */}
      <div className="relative z-10 w-full min-h-[100dvh] sm:min-h-screen flex flex-col justify-between items-center pt-24 sm:pt-28 lg:pt-32 sm:[@media(max-height:780px)]:pt-28 pb-3 sm:pb-8 lg:pb-10 sm:[@media(max-height:780px)]:pb-4 px-3 sm:px-6 lg:px-4 max-w-[1440px] mx-auto overflow-visible">
        {/* Banner Text Content (centered on mobile, left-aligned on desktop) */}
        {(() => {
          const currentSlide = slidesData[activeSlideIndex] || slidesData[0];
          const isDark = currentSlide.isDark;
          return (
            <div
              key={currentSlide.id}
              className="flex flex-col items-center text-center sm:items-start sm:text-left w-full max-w-[1400px] mx-auto px-2 sm:px-0 lg:px-4 mt-7 sm:mt-auto mb-auto py-4 lg:py-6 sm:[@media(max-height:780px)]:py-1.5 select-none animate-fade-in"
            >
              <h1
                className={`italic text-[26px] sm:text-3xl md:text-4xl lg:text-[52px] xl:text-[62px] sm:[@media(max-height:780px)]:text-[36px] lg:[@media(max-height:780px)]:text-[42px] font-bold tracking-tight leading-[1.1] sm:[@media(max-height:780px)]:leading-[1.06] font-primary max-w-sm sm:max-w-3xl ${isDark ? "text-[#FCF0DC]" : "text-[#0f172a]"
                  }`}
              >
                <span className={`sm:whitespace-nowrap ${currentSlide.highlightLine === 1 ? "text-fourth" : ""}`}>
                  {currentSlide.line1}
                </span>
                <br />
                <span className={`sm:whitespace-nowrap ${currentSlide.highlightLine === 2 ? "text-fourth" : ""}`}>
                  {currentSlide.line2}
                </span>
                <br />
                <span className={`sm:whitespace-nowrap ${currentSlide.highlightLine === 3 ? "text-fourth" : ""}`}>
                  {currentSlide.line3}
                </span>
              </h1>

              <p
                className={`italic mt-4 sm:mt-5 lg:mt-6 sm:[@media(max-height:780px)]:mt-3 sm:pl-4 sm:border-l-2 sm:border-fourth text-xs md:text-sm lg:text-base xl:text-[17px] sm:[@media(max-height:780px)]:text-[13px] font-medium max-w-xs sm:max-w-lg leading-relaxed sm:[@media(max-height:780px)]:leading-snug ${isDark
                  ? "text-[#FCF0DC]/90"
                  : "text-slate-800"
                  }`}
              >
                {currentSlide.subtitle}
              </p>
            </div>
          );
        })()}

        <div className="w-full max-w-[1400px] mt-auto mb-2 sm:mb-6 lg:mb-8 sm:[@media(max-height:780px)]:mb-1">
          <VehicleFilterBar isDarkBanner={slidesData[activeSlideIndex]?.isDark ?? false} />
        </div>
      </div>
    </section>
  );
}