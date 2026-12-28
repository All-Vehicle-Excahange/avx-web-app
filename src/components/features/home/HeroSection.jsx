"use client";
import { useEffect, useState } from "react";
import StickyHeroNavbar from "./StickyHeroNavbar";
import VehicleFilterBar from "./VehicleFilterBar";
import { Car, ShieldCheck, CheckCircle2, Headphones } from "lucide-react";
import { getImageProps } from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";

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
];

function HeroBannerPicture({ slide, isFirst }) {
  // <picture> so each breakpoint downloads only its own banner
  const common = {
    alt: `Hero background ${slide.id}`,
    fill: true,
    sizes: "100vw",
    priority: isFirst,
    loading: isFirst ? "eager" : "lazy",
  };
  const desktop = getImageProps({ ...common, src: `/images/christmas/banner${slide.id}.webp` }).props;
  const { srcSet: mobileSrcSet, ...mobile } = getImageProps({
    ...common,
    src: `/images/christmas/banner-mobile${slide.id}.webp`,
  }).props;

  return (
    <div className="w-full h-full relative">
      <picture>
        <source media="(min-width: 640px)" srcSet={desktop.srcSet || desktop.src} sizes="100vw" />
        <img
          {...mobile}
          srcSet={mobileSrcSet}
          className="w-full h-full object-cover object-top sm:object-left-top"
        />
      </picture>
    </div>
  );
}

export default function HeroSection() {
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState("vehicles");
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [otherSlidesReady, setOtherSlidesReady] = useState(false);

  // Slides 2–3 are hidden until autoplay, so keep their banners off the LCP critical path
  useEffect(() => {
    const ready = () => setOtherSlidesReady(true);
    if (document.readyState === "complete") {
      ready();
      return;
    }
    window.addEventListener("load", ready, { once: true });
    return () => window.removeEventListener("load", ready);
  }, []);

  return (
    <section className="relative z-30 min-h-screen w-full flex flex-col justify-between items-center overflow-x-clip overflow-y-visible bg-linear-to-b from-[#15161a] via-[#101114] to-[#0b0c0e]">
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
          onSlideChange={(swiper) => {
            setActiveSlideIndex(swiper.realIndex);
            setOtherSlidesReady(true);
          }}
        >
          {slidesData.map((slide, index) => (
            <SwiperSlide key={slide.id}>
              {/* Responsive Hero Banner Image: Mobile (< sm) uses banner-mobile*.webp, Desktop (>= sm) uses banner*.webp */}
              {(index === 0 || otherSlidesReady) && (
                <HeroBannerPicture slide={slide} isFirst={index === 0} />
              )}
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
                className={`text-xs sm:text-sm tracking-[0.25em] uppercase font-semibold mb-2 sm:mb-3 ${
                  isDark ? "text-[#FFCE89]" : "text-slate-700"
                }`}
              >
                Buy Used Cars &amp; Used Bikes in India
              </h1>

              <p
                className={`italic text-[26px] sm:text-3xl md:text-4xl lg:text-[52px] xl:text-[62px] sm:[@media(max-height:780px)]:text-[36px] lg:[@media(max-height:780px)]:text-[42px] font-bold tracking-tight leading-[1.1] sm:[@media(max-height:780px)]:leading-[1.06] font-primary max-w-sm sm:max-w-3xl ${isDark ? "text-[#FCF0DC]" : "text-[#0f172a]"
                  }`}
              >
                <span className={`sm:whitespace-nowrap ${currentSlide.highlightLine === 1 ? "bg-[linear-gradient(90deg,#E08B14_0%,#FFCE89_47%,#E08B14_93%)] bg-clip-text text-transparent" : ""}`}>
                  {currentSlide.line1}
                </span>
                <br />
                <span className={`sm:whitespace-nowrap ${currentSlide.highlightLine === 2 ? "bg-[linear-gradient(90deg,#E08B14_0%,#FFCE89_47%,#E08B14_93%)] bg-clip-text text-transparent" : ""}`}>
                  {currentSlide.line2}
                </span>
                <br />
                <span className={`sm:whitespace-nowrap ${currentSlide.highlightLine === 3 ? "bg-[linear-gradient(90deg,#E08B14_0%,#FFCE89_47%,#E08B14_93%)] bg-clip-text text-transparent" : ""}`}>
                  {currentSlide.line3}
                </span>
              </p>

              <p
                className={`italic mt-4 sm:mt-5 lg:mt-6 sm:[@media(max-height:780px)]:mt-3 sm:pl-4 sm:border-l-2 sm:border-[#E08B14] text-xs md:text-sm lg:text-base xl:text-[17px] sm:[@media(max-height:780px)]:text-[13px] font-medium max-w-xs sm:max-w-lg leading-relaxed sm:[@media(max-height:780px)]:leading-snug ${isDark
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