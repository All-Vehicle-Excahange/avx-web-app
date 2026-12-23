import PrivacyAndPolicy from "@/components/features/privacy-policy/PrivacyAndPolicy"
import Footer from "@/components/layout/Footer"
import FooterLink from "@/components/layout/FooterLink"
import Layout from "@/components/layout/Layout"
import Navbar from "@/components/layout/Navbar"
import Head from "next/head"

function index() {
    return (
        <>
            <Head>
                <title>Privacy Policy — How Reecomm Protects Your Data</title>
                <meta
                    name="description"
                    content="Read the Reecomm privacy policy: what data our used car and bike marketplace collects, how we use and share it, cookies, retention, and your rights."
                />
                <meta property="og:url" content="https://www.reecomm.com/privacy-policy" />
                <meta property="og:title" content="Privacy Policy — How Reecomm Protects Your Data" />
                <meta
                    property="og:description"
                    content="What data Reecomm collects, how we use and share it, cookies, data retention, and your privacy rights."
                />
            </Head>
            <Navbar />
            <Layout>
                <PrivacyAndPolicy />
            </Layout>
            <FooterLink />
            <Footer />
        </>
    )
}

export default index
