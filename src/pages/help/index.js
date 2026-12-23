import CategoryPage from "@/components/features/help/CategoryPage";
import FAQSections from "@/components/features/help/FAQSection";
import HelpBanner from "@/components/features/help/HelpBanner";
import HelpHero from "@/components/features/help/HelpHero";
import PopularTopicsGrid from "@/components/features/help/PopularTopics";
import SupportBridge from "@/components/features/help/SupportBridge";
import FooterLink from "@/components/layout/FooterLink";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import React from "react";
import Head from "next/head";

function index() {
  return (
    <>
      <Head>
        <title>Reecomm Help Center — Used Car &amp; Dealer Support</title>
        <meta
          name="description"
          content="Get help with buying or selling used cars and bikes on Reecomm, 200-point vehicle inspections, dealer storefronts, and account support."
        />
        <link rel="canonical" href="https://www.reecomm.com/help" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Reecomm" />
        <meta property="og:url" content="https://www.reecomm.com/help" />
        <meta property="og:title" content="Reecomm Help Center — Used Car & Dealer Support" />
        <meta
          property="og:description"
          content="Get help with buying or selling used cars and bikes on Reecomm, 200-point vehicle inspections, dealer storefronts, and account support."
        />
        <meta property="og:image" content="https://www.reecomm.com/logo/logo1.webp" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Reecomm Help Center — Used Car & Dealer Support" />
        <meta
          name="twitter:description"
          content="Get help with buying or selling used cars and bikes on Reecomm, 200-point vehicle inspections, dealer storefronts, and account support."
        />
      </Head>
      <Navbar />
      <HelpHero />
      <PopularTopicsGrid />
      <CategoryPage />
      <HelpBanner />
      <FAQSections />
      <SupportBridge />
      <FooterLink />
      <Footer />
    </>
  );
}

index.fullWidth = true;

export default index;
