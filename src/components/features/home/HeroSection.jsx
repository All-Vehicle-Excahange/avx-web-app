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
      {/* Top Banner Carousel - Clean normal image on mobile, dark gradient on desktop */}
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
        
        {/* Desktop-only black gradient fade effect at bottom of banner */}
        <div className="hidden sm:block absolute inset-x-0 bottom-0 sm:h-28 bg-linear-to-b from-transparent to-[#101114] z-1" />
      </div>

      {/* TOP GRADIENT SCRIM - provides clear contrast for navbar and heading */}
      <div className="absolute top-0 left-0 right-0 h-40 sm:h-32 z-1 bg-linear-to-b from-black/60 via-black/20 to-transparent pointer-events-none" />

      {/* Navbar */}
      <StickyHeroNavbar onScrollChange={setCollapsed} />

      {/* Hero Content Fold - Left-Aligned Content at Top, Filter Bar on Clean Gradient Below */}
      <div className="relative z-10 w-full flex-1 flex flex-col justify-between items-center pt-24 sm:pt-28 lg:pt-28 pb-8 sm:pb-12 lg:pb-12 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto overflow-visible">
        {/* Left-Aligned Hero Content (Headline, Subtitle, Trust Badges) - shifted down on mobile */}
        <div className="w-full flex flex-col items-start text-left select-none mt-14 sm:mt-14 lg:mt-20 xl:mt-24 mb-4 sm:mb-6 lg:mb-8">
          {/* Badge */}
          {/* <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-[11px] sm:text-xs font-semibold text-white/90 shadow-sm mb-3 sm:mb-4">
            <Car className="w-3.5 h-3.5 text-fourth" />
            <span>India&apos;s Used Vehicle Platform</span>
          </div> */}

          {/* Main Headline */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[56px] font-semibold text-white tracking-tight leading-[1.12] drop-shadow-2xl font-primary mb-3 sm:mb-4">
            Buy & Sell Vehicles <br />
            <span className="text-fourth">with Confidence .</span>
          </h1>

          {/* Marketplace Subtitle */}
          <p className="text-xs sm:text-sm md:text-base text-white/85 font-medium max-w-xl leading-relaxed drop-shadow-md mb-5 sm:mb-6">
            Explore verified used cars, bikes and trusted vehicle consultants. Compare vehicles, connect with sellers and get complete vehicle support all in one place.
          </p>

        </div>

        {/* Filter Bar & Vehicle Tools Section - Positioned on the dark gradient */}
        <div className="w-full max-w-[1400px] mt-auto mb-4 sm:mb-6 lg:mb-8">
          <VehicleFilterBar />
        </div>
      </div>
    </section>
  );
}
