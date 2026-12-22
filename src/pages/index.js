import AboutSection from "@/components/features/home/AboutSection";
import AutoConsultPicsSection from "@/components/features/home/AutoConsultPicsSection";
import AvxInspected from "@/components/features/home/AvxInspected";
import CategoriesSections from "@/components/features/home/CategoriesSections";
import ConsultBanner from "@/components/features/home/ConsultBanner";
import DownloadAppSection from "@/components/features/home/DownloadAppSection";
import HeroSection from "@/components/features/home/HeroSection";
import { ChristmasDealsSection } from "@/components/festivals/christmas";
import RecentrlySold from "@/components/features/home/RecentrlySold";
import SayHello from "@/components/features/home/SayHello";
// import RecentlyVisitedSection from "@/components/features/home/RecentlyVisitedSection";
import SellVehicleBanner from "@/components/features/home/SellVehicleBanner";
import ShowcaseSection from "@/components/features/home/ShowcaseSection";
import StatsSection from "@/components/features/home/StateSection";
import StorySection from "@/components/features/home/StorySection";
import TopPicsSection from "@/components/features/home/TopPicsSection";
import TwoWheelerSection from "@/components/features/home/TwoWheelerSection";
import FooterLink from "@/components/layout/FooterLink";
import Footer from "@/components/layout/Footer";
import Layout from "@/components/layout/Layout";
import BecameBanner from "@/components/features/home/BecameBanner";
import Head from "next/head";
import ReecommInventory from "@/components/features/home/ReecommInventory";
import ReecommSponcerSection from "@/components/features/home/ReecommSponcerSection";
import HomePopularSearches from "@/components/features/home/HomePopularSearches";
import AdSenseAd from "@/components/common/AdSenseAd";

function Home() {
  return (
    <>
      <Head>
        <title>Reecomm — Used Cars & Bikes in Gujarat | Buy & Sell</title>
        <meta
          name="description"
          content="Buy and sell used cars and bikes in Gujarat on Reecomm. Compare verified consultant listings in Ahmedabad, Palanpur, Surat and more — with photos, prices, and optional 200-point inspections."
        />
        <meta
          name="keywords"
          content="Reecomm, used cars Gujarat, used bikes Ahmedabad, second hand cars Ahmedabad, used cars Palanpur, sell used cars, auto consultant, buy used cars Gujarat"
        />
        <link rel="canonical" href="https://www.reecomm.com/" />

        {/* Open Graph Meta Tags for Social Sharing (WhatsApp, Facebook, etc.) */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.reecomm.com/" />
        <meta
          property="og:title"
          content="Reecomm — Used Cars & Bikes in Gujarat | Buy & Sell"
        />
        <meta
          property="og:description"
          content="Buy and sell used cars and bikes in Gujarat on Reecomm. Compare verified consultant listings with photos, prices, and optional 200-point inspections."
        />
        <meta property="og:image" content="https://www.reecomm.com/logo/logo1.webp" />
        <meta property="og:image:type" content="image/webp" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="Reecomm — Used Cars & Bikes in Gujarat | Buy & Sell"
        />
        <meta
          name="twitter:description"
          content="Buy and sell used cars and bikes in Gujarat on Reecomm. Compare verified consultant listings with photos, prices, and optional 200-point inspections."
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
        <ShowcaseSection />
      </Layout>

      <Layout>
        <ReecommInventory />
      </Layout>

      <CategoriesSections />
      <AvxInspected />

      <Layout>
        {/* right now added dummy data We need to update data with real apis */}
        <ReecommSponcerSection />
      </Layout>

      <div className="block md:hidden">
        <SellVehicleBanner fullWidth />
      </div>

      <Layout>
        <TwoWheelerSection />
      </Layout>

      <Layout>
        <TopPicsSection />
        <AdSenseAd
          slot={process.env.NEXT_PUBLIC_ADSENSE_HOME_BANNER_SLOT}
          className="py-4 md:py-6"
        />
      </Layout>

      {/* </Layout> */}

      <Layout>
        <AutoConsultPicsSection limit={8} />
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
        <RecentrlySold />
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
