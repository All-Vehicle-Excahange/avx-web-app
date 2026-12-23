import Cta from "@/components/features/about/Cta";
import AVXComparison from "@/components/features/why-choose-us/AVXComparison";
import PerspectiveSwitcher from "@/components/features/why-choose-us/BuyersConsultantsSplit";
import ConsultantAccountability from "@/components/features/why-choose-us/ConsultantAccountability";
import CoreDifferentiatorsMatrix from "@/components/features/why-choose-us/CoreDifferentiators";
import AvxHero from "@/components/features/why-choose-us/Hero";
import InspectionAdvantage from "@/components/features/why-choose-us/InspectionAdvantage";
import RankingDiagram from "@/components/features/why-choose-us/PerformanceRanking";
import TrustVerification from "@/components/features/why-choose-us/TrustVerification";
import Footer from "@/components/layout/Footer";
import FooterLink from "@/components/layout/FooterLink";
import Navbar from "@/components/layout/Navbar";
import Head from "next/head";
import React from "react";

function index() {
  return (
    <>
      <Head>
        <title>Why Choose Reecomm — Verified Used Car Dealers</title>
        <meta
          name="description"
          content="Why buyers choose Reecomm: verified auto consultants, structured used car and bike listings, optional inspections, and transparent dealer rankings."
        />
        <meta property="og:url" content="https://www.reecomm.com/why-chose-us" />
        <meta property="og:title" content="Why Choose Reecomm — Verified Used Car Dealers" />
        <meta
          property="og:description"
          content="Verified auto consultants, structured used car and bike listings, optional inspections, and transparent dealer rankings on Reecomm."
        />
        <meta name="twitter:title" content="Why Choose Reecomm — Verified Used Car Dealers" />
        <meta
          name="twitter:description"
          content="Verified auto consultants, structured used car and bike listings, optional inspections, and transparent dealer rankings on Reecomm."
        />
      </Head>
      <Navbar />
      <AvxHero />
      <CoreDifferentiatorsMatrix />
      <TrustVerification />
      <InspectionAdvantage />
      <RankingDiagram />
      <ConsultantAccountability />
      <AVXComparison />
      <PerspectiveSwitcher />
      <Cta />
      <FooterLink />
      <Footer />
    </>
  );
}

export default index;
