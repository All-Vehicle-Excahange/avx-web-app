import React from "react";
import Head from "next/head";
import StartLandingPage from "@/components/features/start/StartLandingPage";

function StartPage() {
  return (
    <>
      <Head>
        <title>Buy &amp; Sell Used Cars or Become a Dealer | Reecomm</title>
        <meta
          name="description"
          content="Start on Reecomm: buy verified used cars and bikes, sell your car directly, or launch your used car dealer storefront in 10 minutes."
        />
        <meta
          name="keywords"
          content="Reecomm, buy used cars, sell used cars, used bikes India, used car dealer storefront"
        />
        <link rel="canonical" href="https://www.reecomm.com/start" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.reecomm.com/start" />
        <meta
          property="og:title"
          content="Buy & Sell Used Cars or Become a Dealer | Reecomm"
        />
        <meta
          property="og:description"
          content="Start on Reecomm: buy verified used cars and bikes, sell your car directly, or launch your used car dealer storefront in 10 minutes."
        />
        <meta property="og:image" content="https://www.reecomm.com/logo/logo1.webp" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="Buy & Sell Used Cars or Become a Dealer | Reecomm"
        />
        <meta
          name="twitter:description"
          content="Start on Reecomm: buy verified used cars and bikes, sell your car directly, or launch your used car dealer storefront in 10 minutes."
        />
      </Head>
      <StartLandingPage />
    </>
  );
}

StartPage.fullWidth = true;

export default StartPage;
