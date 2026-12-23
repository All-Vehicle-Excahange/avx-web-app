import FooterLink from "@/components/layout/FooterLink";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import CareersComponent from "@/components/features/careers/CareersComponent";
import Head from "next/head";
import React from "react";
import Layout from "@/components/layout/Layout";

function index() {
  return (
    <>
      <Head>
        <title>Careers at Reecomm — Used Vehicle Marketplace Jobs</title>
        <meta
          name="description"
          content="Join Reecomm and build India's trusted used car and bike marketplace. Explore open engineering, product, and operations roles across India."
        />
        <link
          key="canonical"
          rel="canonical"
          href="https://www.reecomm.com/careers"
        />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Reecomm" />
        <meta property="og:url" content="https://www.reecomm.com/careers" />
        <meta property="og:title" content="Careers at Reecomm — Used Vehicle Marketplace Jobs" />
        <meta
          property="og:description"
          content="Join Reecomm and build India's trusted used car and bike marketplace. Explore open engineering, product, and operations roles across India."
        />
        <meta property="og:image" content="https://www.reecomm.com/logo/logo1.webp" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Careers at Reecomm — Used Vehicle Marketplace Jobs" />
        <meta
          name="twitter:description"
          content="Join Reecomm and build India's trusted used car and bike marketplace. Explore open engineering, product, and operations roles across India."
        />
      </Head>
      <Navbar scrolled={true} />

      <Layout>
        <CareersComponent />
      </Layout>

      <FooterLink />
      <Footer />
    </>
  );
}
index.fullWidth = true;
export default index;
