"use client";

import React, { useMemo } from "react";
import Image, { getImageProps } from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { useQuery } from "@tanstack/react-query";
import { getDisplayImageQuery } from "@/queries/user.queries";

import "swiper/css";
import "swiper/css/pagination";

function BannerImage({
  desktopSrc,
  tabletSrc,
  mobileSrc,
  alt = "Search promo banner",
  redirectUrl,
  priority = false,
}) {
  const finalDesktop = desktopSrc || tabletSrc || mobileSrc;
  const finalTablet = tabletSrc || finalDesktop;
  const finalMobile = mobileSrc || finalTablet || finalDesktop;

  if (!finalDesktop) return null;

  const hasSeparateImages =
    finalTablet !== finalDesktop || finalMobile !== finalDesktop;

  let content;
  if (hasSeparateImages) {
    // <picture> so the browser downloads only the variant for the current breakpoint
    const common = { alt, fill: true, sizes: "100vw", priority };
    const desktop = getImageProps({ ...common, src: finalDesktop }).props;
    const tablet = getImageProps({ ...common, src: finalTablet }).props;
    const { srcSet: mobileSrcSet, ...mobile } = getImageProps({
      ...common,
      src: finalMobile,
    }).props;

    content = (
      <div className="relative w-full h-full">
        <picture>
          <source media="(min-width: 1024px)" srcSet={desktop.srcSet || desktop.src} sizes="100vw" />
          <source media="(min-width: 640px)" srcSet={tablet.srcSet || tablet.src} sizes="100vw" />
          <img
            {...mobile}
            srcSet={mobileSrcSet}
            fetchPriority={priority ? "high" : undefined}
            loading={priority ? "eager" : "lazy"}
            className="w-full h-full object-cover object-center"
          />
        </picture>
      </div>
    );
  } else {
    content = (
      <div className="relative w-full h-full">
        <Image
          src={finalDesktop}
          alt={alt}
          fill
          sizes="100vw"
          className="w-full h-full object-cover object-center"
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? "eager" : "lazy"}
        />
      </div>
    );
  }

  if (redirectUrl) {
    return (
      <a
        href={redirectUrl}
        target={redirectUrl.startsWith("http") ? "_blank" : "_self"}
        rel="noopener noreferrer"
        className="block w-full h-full cursor-pointer"
      >
        {content}
      </a>
    );
  }

  return content;
}

function PromoBanners({ initialBanners = [] }) {
  // Fetch dynamic display images for SEARCH_PAGE on WEB platform
  // Seeded with SSR initialData when provided so the LCP banner starts downloading immediately.
  const { data: displayImages = [], isLoading } = useQuery({
    ...getDisplayImageQuery({ placement: "SEARCH_PAGE", platform: "WEB" }),
    ...(Array.isArray(initialBanners) && initialBanners.length > 0
      ? { initialData: initialBanners }
      : {}),
  });

  const slidesData = useMemo(() => {
    if (Array.isArray(displayImages) && displayImages.length > 0) {
      // 1. Filter active banners specifically for WEB platform with valid web image URLs
      const webBanners = displayImages.filter((item) => {
        const isActive = !item.status || item.status === "ACTIVE";
        const isWebPlatform = item.platform === "WEB" || item.platform === "BOTH";
        const hasWebImage = Boolean(
          item.webDesktopImageUrl || item.webTabletImageUrl || item.webMobileImageUrl
        );
        return isActive && isWebPlatform && hasWebImage;
      });

      // 2. Sort by displayOrder
      const sorted = [...webBanners].sort(
        (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
      );

      // 3. Map into slide objects with dedicated web keys:
      // Desktop: webDesktopImageUrl
      // Tablet: webTabletImageUrl (if provided, otherwise fallback to webDesktopImageUrl)
      // Mobile: webMobileImageUrl (if provided, otherwise fallback to webTabletImageUrl or webDesktopImageUrl)
      const slides = sorted
        .map((item, idx) => {
          const desktopImage = item.webDesktopImageUrl;
          const tabletImage = item.webTabletImageUrl || desktopImage;
          const mobileImage =
            item.webMobileImageUrl || tabletImage || desktopImage;

          if (!desktopImage && !tabletImage && !mobileImage) {
            return null;
          }

          return {
            id: item.id || `promo-${item.displayOrder ?? idx}`,
            desktopImage,
            tabletImage,
            mobileImage,
            alt: item.title || `Search promo banner ${item.displayOrder ?? idx + 1}`,
            redirectUrl: item.redirectUrl || null,
          };
        })
        .filter(Boolean);

      return slides;
    }

    return [];
  }, [displayImages]);

  if (isLoading) {
    return (
      <div className="relative w-full h-[140px] sm:h-[200px] md:h-[240px] lg:h-[280px] rounded-xl sm:rounded-2xl overflow-hidden bg-secondary/80 border border-third/20 animate-pulse" />
    );
  }

  if (slidesData.length === 0) {
    return (
      <div className="relative w-full h-[140px] sm:h-[200px] md:h-[240px] lg:h-[280px] rounded-xl sm:rounded-2xl overflow-hidden bg-secondary border border-third/20 flex items-center justify-center">
        <p className="text-xl sm:text-2xl md:text-3xl text-third font-semibold">No banner</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[140px] sm:h-[200px] md:h-[240px] lg:h-[280px] rounded-xl sm:rounded-2xl overflow-hidden shadow-md bg-transparent">
      <Swiper
        key={slidesData.map((s) => s.id).join("-")}
        modules={[Autoplay, Pagination]}
        autoplay={
          slidesData.length > 1
            ? { delay: 3500, disableOnInteraction: false }
            : false
        }
        pagination={
          slidesData.length > 1
            ? {
              clickable: true,
              dynamicBullets: false,
            }
            : false
        }
        loop={slidesData.length > 1}
        className="w-full h-full promo-swiper"
      >
        {slidesData.map((slide, index) => (
          <SwiperSlide key={slide.id} className="w-full h-full relative">
            <BannerImage
              desktopSrc={slide.desktopImage}
              tabletSrc={slide.tabletImage}
              mobileSrc={slide.mobileImage}
              alt={slide.alt}
              redirectUrl={slide.redirectUrl}
              priority={index === 0}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

export default function PromoBanner({ initialBanners = [] } = {}) {
  return <PromoBanners initialBanners={initialBanners} />;
}
