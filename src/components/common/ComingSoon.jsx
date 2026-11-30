"use client";
import React from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import Navbar from "@/components/layout/Navbar";
import FooterLink from "@/components/layout/FooterLink";
import Footer from "@/components/layout/Footer";
import { Sparkles, Home, ArrowLeft, Search, Clock } from "lucide-react";

export default function ComingSoon({
  title = "Coming Soon",
  subtitle = "We're working hard to bring this feature to life. It is currently under active development and will be available soon.",
  badgeText = "Under Development",
  primaryBtnText = "Return Home",
  primaryBtnHref = "/",
  secondaryBtnText = "Explore Vehicles",
  secondaryBtnHref = "/search",
  showSecondaryBtn = true,
  icon: Icon = Clock,
}) {
  const router = useRouter();
  const displayTitle = router?.query?.title || router?.query?.feature || title;

  return (
    <>
      <Head>
        <title>{displayTitle} — Coming Soon | Reecomm</title>
        <meta
          name="description"
          content={`${displayTitle} is coming soon on Reecomm. Stay tuned for new updates and features.`}
        />
      </Head>

      <div className="fixed top-0 inset-x-0 z-50">
        <Navbar scrolled={true} />
      </div>

      <main className="min-h-[85vh] pt-36 sm:pt-44 pb-20 flex flex-col items-center justify-center relative overflow-hidden bg-transparent text-[#fffef7] font-secondary">
        {/* Ambient Glows */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[500px] h-[340px] sm:h-[500px] bg-fourth/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-1/4 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto px-4 flex flex-col items-center text-center z-10 max-w-xl">
          {/* Icon Container */}
          <div className="relative mb-6">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-white/[0.06] border border-white/15 backdrop-blur-xl flex items-center justify-center text-fourth shadow-2xl shadow-fourth/20">
              <Icon className="w-10 h-10 sm:w-12 sm:h-12" />
            </div>
            <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-fourth/20 border border-fourth/40 flex items-center justify-center text-fourth">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-fourth/15 border border-fourth/30 text-fourth text-xs font-bold uppercase tracking-wider mb-4">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-fourth opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-fourth" />
            </span>
            <span>{badgeText}</span>
          </div>

          {/* Heading */}
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-primary mb-3">
            {displayTitle}
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base text-white/70 max-w-md mx-auto mb-8 leading-relaxed">
            {subtitle}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-row items-center justify-center gap-3 sm:gap-4 w-full max-w-md mx-auto">
            <Link
              href={primaryBtnHref}
              className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-fourth hover:bg-fourth/90 text-white text-xs sm:text-sm font-bold shadow-lg shadow-fourth/25 transition-all duration-200 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>{primaryBtnText}</span>
            </Link>

            {showSecondaryBtn && (
              <Link
                href={secondaryBtnHref}
                className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-white/90 hover:text-white text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>{secondaryBtnText}</span>
              </Link>
            )}
          </div>
        </div>
      </main>

      <FooterLink />
      <Footer />
    </>
  );
}
