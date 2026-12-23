import { useState, Suspense } from "react";
import Head from "next/head";
import { useSearchParams } from "next/navigation";
import FilterWithCard from "@/components/features/consult/search/FilterWithCard";
import SearchWithHeader from "@/components/features/consult/search/SearchWithHeader";
import DownloadAppSection from "@/components/features/home/DownloadAppSection";
import SellVehicleBanner from "@/components/features/home/SellVehicleBanner";
import AvxProcess from "@/components/features/VehiclDetail/AvxProcess";
import Layout from "@/components/layout/Layout";
import React from "react";
import ScrollDownArrow from "@/components/ui/ScrollDownArrow";
import FooterLink from "@/components/layout/FooterLink";
import Footer from "@/components/layout/Footer";

function Index() {
  const [activeFilters, setActiveFilters] = useState([]);
  const [pageResponse, setPageResponse] = useState({
    totalElements: 0,
    totalPages: 0,
    currentPage: 1,
  });

  return (
    <Suspense fallback={null}>
      <SearchContent
        activeFilters={activeFilters}
        setActiveFilters={setActiveFilters}
        pageResponse={pageResponse}
        setPageResponse={setPageResponse}
      />
    </Suspense>
  );
}

function SearchContent({
  activeFilters,
  setActiveFilters,
  pageResponse,
  setPageResponse,
}) {
  const searchParams = useSearchParams();
  const location = searchParams.get("location");
  const serviceParam = searchParams.get("service");
  const [removeFilterHandler, setRemoveFilterHandler] = useState(null);
  const [clearAllHandler, setClearAllHandler] = useState(null);

  const getDynamicTitle = () => {
    let serviceText = "";
    if (serviceParam) {
      serviceText =
        serviceParam
          .split("_")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(" ") + " ";
    }

    if (!serviceParam && !location) {
      return "Verified Auto Consultants & Used Car Dealers | Reecomm";
    }

    let title = `${serviceText}Expert Car Consultants`;
    if (location) {
      title += ` in ${location}`;
    }
    return `${title} | Reecomm`;
  };

  const dynamicTitle = getDynamicTitle();
  const dynamicDescription =
    !serviceParam && !location
      ? "Find verified auto consultants and used car dealers in India on Reecomm. Browse digital storefronts, inspected used cars and bikes, and inquire directly."
      : `Find the best ${serviceParam || "expert car consultants"}${location ? ` in ${location}` : ""} on Reecomm. Personalized and expert assistance with verified listings.`;

  return (
    <>
      <Head>
        <title>{dynamicTitle}</title>
        <meta name="description" content={dynamicDescription} />
        <link
          rel="canonical"
          href="https://www.reecomm.com/consult/discovery"
        />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Reecomm" />
        <meta property="og:url" content="https://www.reecomm.com/consult/discovery" />
        <meta property="og:title" content={dynamicTitle} />
        <meta property="og:description" content={dynamicDescription} />
        <meta property="og:image" content="https://www.reecomm.com/logo/logo1.webp" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={dynamicTitle} />
        <meta name="twitter:description" content={dynamicDescription} />
      </Head>
      <SearchWithHeader
        activeFilters={activeFilters}
        pageResponse={pageResponse}
        onRemoveFilter={removeFilterHandler}
        onClearAll={clearAllHandler}
      />

      <Layout>
        <FilterWithCard
          onFilterChange={setActiveFilters}
          onPageResponseChange={setPageResponse}
          onRemoveFilterHandlerChange={setRemoveFilterHandler}
          onClearAllHandlerChange={setClearAllHandler}
        />
      </Layout>

      <SellVehicleBanner fullWidth />
      <Layout>
        <AvxProcess />
      </Layout>
      <DownloadAppSection />

      <FooterLink />
      <Footer />

      <ScrollDownArrow />
    </>
  );
}

Index.fullWidth = true;

export default Index;
