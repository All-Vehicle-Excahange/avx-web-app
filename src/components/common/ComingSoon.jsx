"use client";
import React from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Navbar from "@/components/layout/Navbar";
import FooterLink from "@/components/layout/FooterLink";
import Footer from "@/components/layout/Footer";
import Button from "@/components/ui/button";
import { Home, Search } from "lucide-react";

export default function ComingSoon({
  title = "Coming Soon",
  subtitle = "We're working hard to bring this feature to life. It is currently under active development and will be available soon.",
  primaryBtnText = "Return Home",
  primaryBtnHref = "/",
  secondaryBtnText = "Explore Vehicles",
  secondaryBtnHref = "/search",
  showSecondaryBtn = true,
}) {
  const router = useRouter();
  const queryTitle = router?.query?.title || router?.query?.feature;
  const displayTitle = queryTitle || title;
  const hasCustomFeature =
    displayTitle && displayTitle.toLowerCase() !== "coming soon";

  return (
    <>
      <Head>
        <title>{displayTitle} — Coming Soon | Reecomm</title>
        <meta
          name="description"
          content={`${displayTitle} is coming soon on Reecomm. Stay tuned for new updates and features.`}
        />
        <meta name="robots" content="noindex, follow" />
      </Head>

      <div className="fixed top-0 inset-x-0 z-50">
        <Navbar scrolled={true} />
      </div>

      <main className="min-h-[100dvh] pt-20 sm:pt-24 pb-10 px-4 flex flex-col items-center justify-center relative overflow-hidden bg-transparent text-primary font-secondary">
        {/* One-Fold Centered Stage */}
        <div className="relative w-full max-w-3xl mx-auto flex flex-col items-center justify-center">
          {/* Eclipse Sphere + Backlight */}
          <div className="relative flex items-center justify-center w-[220px] h-[220px] sm:w-[270px] sm:h-[270px] md:w-[300px] md:h-[300px]">
            {/* Top Eclipse Backlight Glow (Theme color: fourth #007AFF) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-7 sm:-top-9 left-1/2 -translate-x-1/2 w-[210px] h-[140px] sm:w-[260px] sm:h-[170px] md:w-[290px] md:h-[190px] rounded-full blur-2xl sm:blur-3xl opacity-95"
              style={{
                background:
                  "radial-gradient(circle at 50% 60%, rgba(0, 122, 255, 0.95) 0%, rgba(0, 122, 255, 0.42) 42%, transparent 74%)",
              }}
            />

            {/* Soft Rim Crescent Halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 sm:-top-3 left-1/2 -translate-x-1/2 w-[224px] h-[224px] sm:w-[274px] sm:h-[274px] md:w-[306px] md:h-[306px] rounded-full blur-md opacity-85"
              style={{
                background:
                  "radial-gradient(circle at 50% 10%, rgba(0, 122, 255, 0.65) 0%, rgba(0, 122, 255, 0.14) 38%, transparent 65%)",
              }}
            />

            {/* Foreground Dark Eclipse Sphere (sharp top arc, seamless bottom fade) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1] w-full h-full rounded-full shadow-[0_-10px_32px_-6px_rgba(0,122,255,0.5)]"
              style={{
                background:
                  "linear-gradient(180deg, #161d2e 0%, #0d111a 48%, #090b10 100%)",
                WebkitMaskImage:
                  "linear-gradient(180deg, #000 0%, #000 34%, transparent 86%)",
                maskImage:
                  "linear-gradient(180deg, #000 0%, #000 34%, transparent 86%)",
              }}
            />

            {/* Centered Wide-Spaced COMING SOON Text Across the Sphere */}
            <h1 className="relative z-10 mt-3 sm:mt-4 flex items-center justify-center gap-5 sm:gap-8 md:gap-10 font-primary text-sm sm:text-lg md:text-xl font-medium uppercase text-primary select-none whitespace-nowrap">
              <span className="tracking-[0.45em] sm:tracking-[0.6em] md:tracking-[0.7em] pl-[0.45em] sm:pl-[0.6em] md:pl-[0.7em]">
                COMING
              </span>
              <span className="tracking-[0.45em] sm:tracking-[0.6em] md:tracking-[0.7em] pl-[0.45em] sm:pl-[0.6em] md:pl-[0.7em]">
                SOON
              </span>
            </h1>
          </div>

          {/* Content & Action Buttons Fitting Cleanly Within One Fold */}
          <div className="relative z-10 -mt-10 sm:-mt-12 flex flex-col items-center text-center w-full max-w-md mx-auto">
            {hasCustomFeature && (
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-fourth mb-2">
                {displayTitle}
              </span>
            )}

            <p className="text-xs sm:text-sm text-third mb-5 leading-relaxed">
              {subtitle}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
              <Button
                href={primaryBtnHref}
                variant="ghost"
                size="sm"
                className="w-full sm:w-auto text-xs sm:text-sm px-5 py-2.5"
              >
                <Home className="w-4 h-4 shrink-0" />
                <span>{primaryBtnText}</span>
              </Button>

              {showSecondaryBtn && (
                <Button
                  href={secondaryBtnHref}
                  variant="outline"
                  size="sm"
                  className="w-full sm:w-auto text-xs sm:text-sm px-5 py-2.5"
                >
                  <Search className="w-4 h-4 shrink-0" />
                  <span>{secondaryBtnText}</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </main>

      <FooterLink />
      <Footer />
    </>
  );
}
