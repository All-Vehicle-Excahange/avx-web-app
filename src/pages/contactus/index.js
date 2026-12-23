import Contactus from "@/components/features/contact/Contactus";
import Footer from "@/components/layout/Footer";
import FooterLink from "@/components/layout/FooterLink";
import Layout from "@/components/layout/Layout";
import Navbar from "@/components/layout/Navbar";
import Head from "next/head";

function index() {
  return (
    <>
      <Head>
        <title>Contact Reecomm — Support &amp; Dealer Inquiries</title>
        <meta
          name="description"
          content="Contact Reecomm for used car and bike buyer support, vehicle inspection queries, or auto consultant dealer onboarding across India."
        />
        <link rel="canonical" href="https://www.reecomm.com/contactus" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Reecomm" />
        <meta property="og:url" content="https://www.reecomm.com/contactus" />
        <meta property="og:title" content="Contact Reecomm — Support & Dealer Inquiries" />
        <meta
          property="og:description"
          content="Contact Reecomm for used car and bike buyer support, vehicle inspection queries, or auto consultant dealer onboarding across India."
        />
        <meta property="og:image" content="https://www.reecomm.com/logo/logo1.webp" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Contact Reecomm — Support & Dealer Inquiries" />
        <meta
          name="twitter:description"
          content="Contact Reecomm for used car and bike buyer support, vehicle inspection queries, or auto consultant dealer onboarding across India."
        />
      </Head>
      <Navbar scrolled={true} />
      <Contactus />
      <FooterLink />
      <Footer />
    </>
  );
}

export default index;
