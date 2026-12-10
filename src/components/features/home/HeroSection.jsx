"use client";
import { useState } from "react";
import StickyHeroNavbar from "./StickyHeroNavbar";
import VehicleFilterBar from "./VehicleFilterBar";
import { Car, ShieldCheck, CheckCircle2, Headphones } from "lucide-react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";

import "swiper/css";
import "swiper/css/effect-fade";

const slidesData = [
  {
    id: 1,
    isDark: false,
    line1: "Yahaan gaadiyaan",
    line2: "milti hain,",
    line3: "Verified wali!",
    highlightLine: 3,
    subtitle:
      "Every car listing and consultant is verified. Explore with confidence.",
  },
  {
    id: 2,
    isDark: false,
    line1: "Upar se chamakdaar,",
    line2: "andar se bhi",
    line3: "Damdaar?",
    highlightLine: 3,
    subtitle:
      "Get your chosen car professionally inspected before you buy.",
  },
  {
    id: 3,
    isDark: false,
    line1: "Pasand aa gayi?",
    line2: "Ab apni",
    line3: "keemat lagao!",
    highlightLine: 3,
    subtitle:
      "Make your own offer and tell the seller what you're willing to pay.",
  },
  {
    id: 4,
    isDark: false,
    line1: "Gaadi ki baat,",
    line2: "seedhe seller",
    line3: "ke saath!",
    highlightLine: 2,
    subtitle:
      "Connect directly with sellers. Discuss your deal and pay zero buyer-side commission.",
  },
];

export default function HeroSection() {
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState("vehicles");
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  return (
    <section className="relative min-h-screen w-full flex flex-col justify-between items-center overflow-x-clip overflow-y-visible bg-linear-to-b from-[#15161a] via-[#101114] to-[#0b0c0e]">
      {/* Top Banner Carousel - Full height below top bar with no mask or bottom black cutoff */}
      <div
        className="absolute inset-0 z-0 overflow-hidden pointer-events-none"
      >
        <Swiper
          modules={[Autoplay, EffectFade]}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          speed={1200}
          autoplay={{ delay: 7000, disableOnInteraction: false }}
          loop={true}
          allowTouchMove={false}
          className="w-full h-full"
          onSlideChange={(swiper) => setActiveSlideIndex(swiper.realIndex)}
        >
          {slidesData.map((slide, index) => (
            <SwiperSlide key={slide.id}>
              {/* Responsive Hero Banner Image: Mobile (< sm) uses new-mobile-*.webp, Desktop (>= sm) uses new*.webp */}
              <div className="block sm:hidden w-full h-full relative">
                <Image
                  src={`/new-mobile-${slide.id}.webp`}
                  fill
                  className="w-full h-full object-cover object-top transition-opacity duration-1000"
                  alt={`Hero mobile background ${slide.id}`}
                  priority={index === 0}
                />
              </div>
              <div className="hidden sm:block w-full h-full relative">
                <Image
                  src={`/new${slide.id}.webp`}
                  fill
                  className="w-full h-full object-cover object-left-top transition-opacity duration-1000"
                  alt={`Hero background ${slide.id}`}
                  priority={index === 0}
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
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
                className={`text-[26px] sm:text-3xl md:text-4xl lg:text-[52px] xl:text-[62px] sm:[@media(max-height:780px)]:text-[36px] lg:[@media(max-height:780px)]:text-[42px] font-bold tracking-tight leading-[1.1] sm:[@media(max-height:780px)]:leading-[1.06] font-primary max-w-sm sm:max-w-3xl ${isDark ? "text-white" : "text-[#0f172a]"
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
                className={`mt-4 sm:mt-5 lg:mt-6 sm:[@media(max-height:780px)]:mt-3 sm:pl-4 sm:border-l-2 sm:border-fourth text-xs md:text-sm lg:text-base xl:text-[17px] sm:[@media(max-height:780px)]:text-[13px] font-medium max-w-xs sm:max-w-lg leading-relaxed sm:[@media(max-height:780px)]:leading-snug ${isDark
                  ? "text-white/90"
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