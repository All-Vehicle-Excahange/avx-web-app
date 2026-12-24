import dynamic from "next/dynamic";
import LazyMount from "@/components/ui/LazyMount";
import AboutSection from "@/components/features/home/AboutSection";
import ConsultBanner from "@/components/features/home/ConsultBanner";
import DownloadAppSection from "@/components/features/home/DownloadAppSection";
import HeroSection from "@/components/features/home/HeroSection";
import { ChristmasDealsSection } from "@/components/festivals/christmas";
import SayHello from "@/components/features/home/SayHello";
// import RecentlyVisitedSection from "@/components/features/home/RecentlyVisitedSection";
import SellVehicleBanner from "@/components/features/home/SellVehicleBanner";
import ShowcaseSection from "@/components/features/home/ShowcaseSection";
import StatsSection from "@/components/features/home/StateSection";
import StorySection from "@/components/features/home/StorySection";
import FooterLink from "@/components/layout/FooterLink";
import Footer from "@/components/layout/Footer";
import Layout from "@/components/layout/Layout";
import BecameBanner from "@/components/features/home/BecameBanner";
import Head from "next/head";
import ReecommInventory from "@/components/features/home/ReecommInventory";
import HomePopularSearches from "@/components/features/home/HomePopularSearches";
import AdSenseAd from "@/components/common/AdSenseAd";

// Client-data rails below the fold: mount (and fetch) shortly before they scroll into view.
const HOME_LAZY_MARGIN = "800px";
const AutoConsultPicsSection = dynamic(() => import("@/components/features/home/AutoConsultPicsSection"));
const AvxInspected = dynamic(() => import("@/components/features/home/AvxInspected"));
const CategoriesSections = dynamic(() => import("@/components/features/home/CategoriesSections"));
const RecentrlySold = dynamic(() => import("@/components/features/home/RecentrlySold"));
const TopPicsSection = dynamic(() => import("@/components/features/home/TopPicsSection"));
const TwoWheelerSection = dynamic(() => import("@/components/features/home/TwoWheelerSection"));
const ReecommSponcerSection = dynamic(() => import("@/components/features/home/ReecommSponcerSection"));

function Home() {
  return (
    <>
      <Head>
        <title>Buy Used Cars &amp; Bikes in India | Reecomm</title>
        <meta
          name="description"
          content="Buy & sell used cars and used bikes in India on Reecomm. Compare verified dealer listings with photos, prices, and 200-point inspections."
        />
        <meta
          name="keywords"
          content="Reecomm, used cars India, used bikes India, buy used cars, sell used cars, verified auto consultants"
        />
        <link rel="canonical" href="https://www.reecomm.com/" />

        {/* Open Graph Meta Tags for Social Sharing (WhatsApp, Facebook, etc.) */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.reecomm.com/" />
        <meta
          property="og:title"
          content="Buy Used Cars & Bikes in India | Reecomm"
        />
        <meta
          property="og:description"
          content="Buy & sell used cars and used bikes in India on Reecomm. Compare verified dealer listings with photos, prices, and 200-point inspections."
        />
        <meta property="og:image" content="https://www.reecomm.com/logo/logo1.webp" />
        <meta property="og:image:type" content="image/webp" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="Buy Used Cars & Bikes in India | Reecomm"
        />
        <meta
          name="twitter:description"
          content="Buy & sell used cars and used bikes in India on Reecomm. Compare verified dealer listings with photos, prices, and 200-point inspections."
        />
        <meta name="twitter:image" content="https://www.reecomm.com/logo/logo1.webp" />

        {/* Organization Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Reecomm",
              url: "https://www.reecomm.com",
              logo: "https://www.reecomm.com/logo/logo1.webp",
              description:
                "Reecomm is India's trusted used vehicle marketplace. Sell your car faster, buy verified cars and bikes, or become an auto consultant — compare prices, photos, and inspections.",
              telephone: "+91-84601-60697",
              address: {
                "@type": "PostalAddress",
                streetAddress:
                  "First Floor, Loriya Complex, Part B/D, Survey No 268/2, Chhapi, Palanpur Ahmedabad Highway",
                addressLocality: "Palanpur",
                addressRegion: "Gujarat",
                postalCode: "385210",
                addressCountry: "IN",
              },
              areaServed: [
                { "@type": "Country", name: "India" },
                { "@type": "State", name: "Gujarat" },
              ],
              sameAs: [
                "https://www.facebook.com/reecomm",
                "https://twitter.com/reecomm",
                "https://www.instagram.com/reecomm",
              ],
            }),
          }}
        />

        {/* WebSite Schema for Sitelinks Searchbox */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Reecomm",
              url: "https://www.reecomm.com",
              potentialAction: {
                "@type": "SearchAction",
                target:
                  "https://www.reecomm.com/search?q={search_term_string}",
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />

        {/* SiteNavigationElement — brand sitelink candidates (inventory money hubs) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ItemList",
              itemListElement: [
                {
                  "@type": "SiteNavigationElement",
                  position: 1,
                  name: "Buy Used Cars",
                  url: "https://www.reecomm.com/search/buy-used-cars",
                },
                {
                  "@type": "SiteNavigationElement",
                  position: 2,
                  name: "Buy Used Bikes",
                  url: "https://www.reecomm.com/search/buy-used-two-wheelers",
                },
                {
                  "@type": "SiteNavigationElement",
                  position: 3,
                  name: "Used Cars in Ahmedabad",
                  url: "https://www.reecomm.com/search/buy-used-cars-ahmedabad",
                },
                {
                  "@type": "SiteNavigationElement",
                  position: 4,
                  name: "Used Toyota Cars",
                  url: "https://www.reecomm.com/search/buy-used-toyota-cars",
                },
                {
                  "@type": "SiteNavigationElement",
                  position: 5,
                  name: "Sell Your Vehicle",
                  url: "https://www.reecomm.com/become-seller",
                },
              ],
            }),
          }}
        />
      </Head>
      <HeroSection fullWidth />
      <ChristmasDealsSection />
      {/* <RecentlyVisitedSection /> */}

      <Layout>
        <AdSenseAd
          slot={process.env.NEXT_PUBLIC_ADSENSE_HOME_BANNER_SLOT}
          format="horizontal"
          className="w-full max-w-[970px] mx-auto pt-6 pb-8 md:pt-8 md:pb-10"
        />
        <ShowcaseSection />
      </Layout>

      <Layout>
        <ReecommInventory />
      </Layout>

      <LazyMount rootMargin={HOME_LAZY_MARGIN}>
        <CategoriesSections />
      </LazyMount>
      <LazyMount rootMargin={HOME_LAZY_MARGIN}>
        <AvxInspected />
      </LazyMount>

      <Layout>
        {/* right now added dummy data We need to update data with real apis */}
        <LazyMount rootMargin={HOME_LAZY_MARGIN}>
          <ReecommSponcerSection />
        </LazyMount>
      </Layout>

      <div className="block md:hidden">
        <SellVehicleBanner fullWidth />
      </div>

      <Layout>
        <LazyMount rootMargin={HOME_LAZY_MARGIN}>
          <TwoWheelerSection />
        </LazyMount>
      </Layout>

      <Layout>
        <LazyMount rootMargin={HOME_LAZY_MARGIN}>
          <AdSenseAd
            slot={process.env.NEXT_PUBLIC_ADSENSE_HOME_TOPPICKS_SLOT}
            format="horizontal"
            className="w-full max-w-[970px] mx-auto pt-6 pb-8 md:pt-8 md:pb-10"
          />
          <TopPicsSection />
        </LazyMount>
      </Layout>

      {/* </Layout> */}

      <Layout>
        <LazyMount rootMargin={HOME_LAZY_MARGIN}>
          <AutoConsultPicsSection limit={8} />
        </LazyMount>
      </Layout>

      {/* <Layout>
        <BecameBanner />
      </Layout> */}

      <div className="hidden md:block">
        <BecameBanner />
      </div>
      <div className="block md:hidden">
        <ConsultBanner />
      </div>

      <Layout>
        <LazyMount rootMargin={HOME_LAZY_MARGIN}>
          <RecentrlySold />
        </LazyMount>
      </Layout>
      <StorySection fullWidth />

      <SayHello />
      <Layout>
        {/* <StatsSection /> */}
        <AboutSection />
      </Layout>
      <DownloadAppSection />
      <HomePopularSearches />
      <FooterLink />
      <Footer />
    </>
  );
}

Home.fullWidth = true;

export default Home;
