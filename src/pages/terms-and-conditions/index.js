import TermsAndConditions from "@/components/features/terms-and-conditions/TermsAndConditions"
import Footer from "@/components/layout/Footer"
import FooterLink from "@/components/layout/FooterLink"
import Layout from "@/components/layout/Layout"
import Navbar from "@/components/layout/Navbar"
import Head from "next/head"

function index() {
    return (
        <>
            <Head>
                <title>Terms & Conditions | Reecomm Used Vehicle Marketplace</title>
                <meta
                    name="description"
                    content="Terms for buying, selling, and listing used cars and bikes on Reecomm: account eligibility, listings, payments, subscriptions, and prohibited activity."
                />
                <meta property="og:url" content="https://www.reecomm.com/terms-and-conditions" />
                <meta property="og:title" content="Terms & Conditions | Reecomm Used Vehicle Marketplace" />
                <meta
                    property="og:description"
                    content="The rules for buying, selling, and listing used cars and bikes on Reecomm, including payments, subscriptions, and account terms."
                />
            </Head>
            <Navbar />
            <Layout>
                <TermsAndConditions />
            </Layout>
            <FooterLink />
            <Footer />
        </>
    )
}

export default index
