import CommunicationAccountability from "@/components/features/safetyAndtransparency/CommunicationAccountability";
import ConsultantPerformance from "@/components/features/safetyAndtransparency/ConsultantPerformance";
import DataPrivacy from "@/components/features/safetyAndtransparency/DataPrivacy";
import DisputeReporting from "@/components/features/safetyAndtransparency/DisputeReporting";
import FraudPrevention from "@/components/features/safetyAndtransparency/FraudPrevention";
import InspectionTransparency from "@/components/features/safetyAndtransparency/Inspection";
import MarketplaceModel from "@/components/features/safetyAndtransparency/MarketplaceModal";
import SafetyCta from "@/components/features/safetyAndtransparency/SafetyCta";
import SafetyHero from "@/components/features/safetyAndtransparency/SafetyHero";
import SellerVerification from "@/components/features/safetyAndtransparency/SellerVarification";
import UserResponsibility from "@/components/features/safetyAndtransparency/UserResponsibility";
import Footer from "@/components/layout/Footer";
import FooterLink from "@/components/layout/FooterLink";
import Layout from "@/components/layout/Layout";
import Navbar from "@/components/layout/Navbar";
import Head from "next/head";
import React from "react";

function index() {
  return (
    <>
      <Head>
        <title>Safe Used Car Buying — Verified Sellers | Reecomm</title>
        <meta
          name="description"
          content="How Reecomm keeps used car and bike buying safe: seller verification, inspection reports, fraud prevention, dispute reporting, and data privacy."
        />
        <meta property="og:url" content="https://www.reecomm.com/safety-transparency" />
        <meta property="og:title" content="Safe Used Car Buying — Verified Sellers | Reecomm" />
        <meta
          property="og:description"
          content="Seller verification, inspection reports, fraud prevention, and dispute reporting that make buying used cars and bikes on Reecomm safer."
        />
        <meta name="twitter:title" content="Safe Used Car Buying — Verified Sellers | Reecomm" />
        <meta
          name="twitter:description"
          content="Seller verification, inspection reports, fraud prevention, and dispute reporting that make buying used cars and bikes on Reecomm safer."
        />
      </Head>
      <Navbar />

      <SafetyHero />

      <Layout>
        <MarketplaceModel />
        <SellerVerification />
        <InspectionTransparency />
        <ConsultantPerformance />
        <CommunicationAccountability />
        <FraudPrevention />
        <DisputeReporting />
        <UserResponsibility />
        <DataPrivacy />
        <SafetyCta />
      </Layout>
      <FooterLink />
      <Footer />
    </>
  );
}

index.fullWidth = true;

export default index;
