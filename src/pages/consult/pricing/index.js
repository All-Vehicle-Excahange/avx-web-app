import FooterLink from "@/components/layout/FooterLink";
import Footer from "@/components/layout/Footer";
import Layout from "@/components/layout/Layout";
import Navbar from "@/components/layout/Navbar";
import Head from "next/head";
import React from "react";
import FullPricing from "@/components/features/consult/pricing/FullPricing";
import NoCommissionModel from "@/components/features/consult/pricing/NoCommissionModel";
import FAQ from "@/components/features/consult/pricing/Faq";
import TierCta from "@/components/features/consult/pricing/TierCta";
import PlanComplareTable from "@/components/features/consult/pricing/PlanComplareTable";
import MetaPixelTracker from "@/components/analytics/MetaPixelTracker";

const PRICING_PLAN_PARAMS = {
  content_name: "Consultant Pricing",
  content_category: "subscription",
};

function index() {
  return (
    <>
      <Head>
        <title>Auto Consultant Pricing Plans &amp; Storefront | Reecomm</title>
        <meta
          name="description"
          content="Explore Reecomm auto consultant pricing plans with zero commission. Launch your used car dealer storefront, list inventory, and get direct buyer leads."
        />
        <link rel="canonical" href="https://www.reecomm.com/consult/pricing" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Reecomm" />
        <meta property="og:url" content="https://www.reecomm.com/consult/pricing" />
        <meta property="og:title" content="Auto Consultant Pricing Plans & Storefront | Reecomm" />
        <meta
          property="og:description"
          content="Explore Reecomm auto consultant pricing plans with zero commission. Launch your used car dealer storefront, list inventory, and get direct buyer leads."
        />
        <meta property="og:image" content="https://www.reecomm.com/logo/logo1.webp" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Auto Consultant Pricing Plans & Storefront | Reecomm" />
        <meta
          name="twitter:description"
          content="Explore Reecomm auto consultant pricing plans with zero commission. Launch your used car dealer storefront, list inventory, and get direct buyer leads."
        />
      </Head>
      <MetaPixelTracker eventName="PricingPlan" params={PRICING_PLAN_PARAMS} />
      <Navbar />

      <FullPricing />
      <Layout>
        <PlanComplareTable />
        <NoCommissionModel />
        <FAQ />
        <TierCta />
        <FooterLink />
      </Layout>
      <Footer />
    </>
  );
}

index.fullWidth = true;

export default index;
