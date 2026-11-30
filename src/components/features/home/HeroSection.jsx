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
  { id: 1, prefix: "Seller", text: "Hand over the keys, not the headache." },
  { id: 2, prefix: "Buyer", text: "See the real condition, before you decide." },
  { id: 3, prefix: "Inspection", text: "Every vehicle, independently checked." },
  { id: 4, prefix: "Consultant", text: "Your business, your storefront, your growth." }
];

export default function HeroSection() {
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState("vehicles");
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  return (
    <section className="relative min-h-screen w-full flex flex-col justify-between items-center overflow-x-clip overflow-y-visible bg-linear-to-b from-[#15161a] via-[#101114] to-[#0b0c0e]">
      {/* Top Banner Carousel - Full height on mobile so car banner shows properly */}
      <div
        className="absolute top-0 inset-x-0 h-full sm:h-[75%] lg:h-[78%] z-0 overflow-hidden pointer-events-none [mask-image:none] sm:[mask-image:linear-gradient(to_bottom,#000_0%,#000_84%,rgba(0,0,0,0)_100%)] [webkit-mask-image:none] sm:[webkit-mask-image:linear-gradient(to_bottom,#000_0%,#000_84%,rgba(0,0,0,0)_100%)]"
      >
        <Swiper
          modules={[Autoplay, EffectFade]}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          speed={1200}
          autoplay={{ delay: 3500, disableOnInteraction: false }}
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
                  className="w-full h-full object-cover transition-opacity duration-1000 object-top"
                  alt={`Hero mobile background ${slide.id}`}
                  priority={index === 0}
                />
              </div>
              <div className="hidden sm:block w-full h-full relative">
                <Image
                  src={`/new${slide.id}.webp`}
                  fill
                  className="w-full h-full object-cover transition-opacity duration-1000"
                  alt={`Hero background ${slide.id}`}
                  priority={index === 0}
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Normal uniform dark overlay across whole image - ensures text contrast on mobile & desktop */}
        <div className="absolute inset-0 bg-black/35 z-1" />
        <div className="hidden md:block absolute inset-0 bg-linear-to-r from-black/85 via-black/40 to-transparent z-1" />

        {/* Dark gradient fade effect at bottom of banner - on mobile smoothly fades to solid #101114 from right above search bar down to vehicle tools */}
        <div className="absolute inset-x-0 bottom-0 h-[44%] sm:h-36 lg:h-28 bg-linear-to-b from-transparent via-[#101114]/90 to-[#101114] z-1 pointer-events-none" />
      </div>

      {/* TOP GRADIENT SCRIM - provides clear contrast for navbar and heading */}
      <div className="absolute top-0 left-0 right-0 h-28 sm:h-32 z-1 bg-linear-to-b from-black/70 via-black/30 to-transparent pointer-events-none" />

      {/* Navbar */}
      <StickyHeroNavbar onScrollChange={setCollapsed} />

      {/* Hero Content Fold - Left-Aligned on Desktop, Centered on Mobile */}
      <div className="relative z-10 w-full min-h-[100dvh] sm:min-h-screen flex flex-col justify-between items-center pt-20 sm:pt-28 lg:pt-28 pb-3 sm:pb-8 lg:pb-12 px-3 sm:px-6 lg:px-8 max-w-[1440px] mx-auto overflow-visible">
        {/* Hero Content (Headline, Subtitle) - moved down with proper breathing room below navbar */}
        <div className="w-full flex flex-col items-center text-center lg:items-start lg:text-left select-none mt-12 sm:mt-12 lg:mt-20 xl:mt-24 mb-2 sm:mb-6 lg:mb-8">
          {/* Main Headline */}
          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-[56px] font-semibold text-white tracking-tight leading-[1.15] drop-shadow-2xl font-primary mb-2 sm:mb-4">
            Buy & Sell Vehicles <br className="hidden sm:inline" />{" "}
            <span className="text-fourth">with Confidence .</span>
          </h1>

          {/* Marketplace Subtitle */}
          <p className="text-xs sm:text-sm md:text-base text-white/85 font-medium max-w-sm sm:max-w-xl leading-relaxed drop-shadow-md mb-2 sm:mb-6">
            Explore verified used cars, bikes and trusted vehicle consultants. Compare vehicles, connect with sellers and get complete vehicle support all in one place.
          </p>
        </div>

        {/* Filter Bar & Vehicle Tools Section - Positioned at bottom */}
        <div className="w-full max-w-[1400px] mt-auto mb-2 sm:mb-6 lg:mb-8">
          <VehicleFilterBar />
        </div>
      </div>
    </section>
  );
}
