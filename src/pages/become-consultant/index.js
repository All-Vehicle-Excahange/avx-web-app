import AccountabilityTrust from "@/components/features/consult/landing/AccountabilityTrust";
import ConsultantHeroSection from "@/components/features/consult/landing/ConsultantHero";
import GrowthTools from "@/components/features/consult/landing/GrowthTools";
import OnboardingProcess from "@/components/features/consult/landing/OnBoardingProcess";
import PerformanceDashboard from "@/components/features/consult/landing/PerformanceDashboard";
import TierStructure from "@/components/features/consult/landing/TierStructure";
import WhatYouGetSpotlight from "@/components/features/consult/landing/WhatYouGet";
import WhoItsFor from "@/components/features/consult/landing/WhoItsFor";
import LeaderboardPreview from "@/components/features/consult/landing/LeaderboardPreview";
import InspectionAdvantage from "@/components/features/why-choose-us/InspectionAdvantage";
import FooterLink from "@/components/layout/FooterLink";
import Footer from "@/components/layout/Footer";
import Layout from "@/components/layout/Layout";
import Navbar from "@/components/layout/Navbar";
import Head from "next/head";
import React, { useEffect } from "react";
import BecameBanner from "@/components/features/home/BecameBanner";
import ConsultBanner from "@/components/features/home/ConsultBanner";
import MetaPixelTracker from "@/components/analytics/MetaPixelTracker";
import { trackBecomeConsultantPageViewed } from "@/lib/amplitude";

const CONSULT_PAGE_VIEW_PARAMS = {
  content_name: "Become a Consultant",
  content_category: "consultant",
};

function BecomeConsultantPage() {
  useEffect(() => {
    trackBecomeConsultantPageViewed({
      content_name: "Become a Consultant",
    });
  }, []);
  return (
    <>
      <Head>
        <title>Become an Auto Consultant — Dealer Storefront | Reecomm</title>
        <meta
          name="description"
          content="Become a verified auto consultant on Reecomm. Launch your used car dealer storefront in 10 minutes, list inventory, and get direct buyer inquiries."
        />
        <meta
          name="keywords"
          content="become auto consultant India, used car dealer storefront, automotive consultant platform, grow used car dealership online, Reecomm consultant program"
        />
        <link rel="canonical" href="https://www.reecomm.com/become-consultant" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.reecomm.com/become-consultant" />
        <meta property="og:title" content="Become an Auto Consultant — Dealer Storefront | Reecomm" />
        <meta
          property="og:description"
          content="Launch your used car dealer storefront in 10 minutes, list verified inventory, and get direct buyer inquiries on Reecomm."
        />
        <meta property="og:image" content="https://www.reecomm.com/logo/logo1.webp" />
        <meta
          property="og:image:alt"
          content="Reecomm — India's trusted used vehicle marketplace become a consultant guide"
        />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@reecomm" />
        <meta name="twitter:title" content="Become an Auto Consultant — Dealer Storefront | Reecomm" />
        <meta
          name="twitter:description"
          content="Launch your used car dealer storefront in 10 minutes, list verified inventory, and get direct buyer inquiries on Reecomm."
        />
        <meta name="twitter:image" content="https://www.reecomm.com/logo/logo1.webp" />
        <meta name="twitter:image:alt" content="Reecomm — India's trusted used vehicle marketplace" />
      </Head>
      <MetaPixelTracker
        eventName="ConsultPageView"
        params={CONSULT_PAGE_VIEW_PARAMS}
      />
      <Navbar />

      <ConsultantHeroSection />
      <Layout>
        <WhoItsFor />
        <LeaderboardPreview />
        <WhatYouGetSpotlight />
      </Layout>
      <PerformanceDashboard />
      <Layout>
        <InspectionAdvantage />
        <GrowthTools />
        <TierStructure />
        <OnboardingProcess />
        <AccountabilityTrust />
      </Layout>

      <div className="hidden md:block">
        <BecameBanner />
      </div>
      <div className="block md:hidden">
        <ConsultBanner />
      </div>

      <FooterLink />
      <Footer />
    </>
  );
}
BecomeConsultantPage.fullWidth = true;
export default BecomeConsultantPage;
