import { useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
import Head from "next/head";
import Script from "next/script";

import Layout from "@/components/layout/Layout";
import "@/styles/globals.css";
import NProgress from "nprogress";
import "nprogress/nprogress.css";

NProgress.configure({
  showSpinner: false,
  minimum: 0.6,
  trickleSpeed: 50,
  speed: 200
});

import { useAuthStore } from "@/stores/useAuthStore";
import useGuestSetup from "@/hooks/useGuestSetup";
import useMagicTokenVerification from "@/hooks/useMagicTokenVerification";
import useSplash from "@/hooks/useSplash";
import dynamic from "next/dynamic";

const LoginPopup = dynamic(() => import("@/components/auth/LoginPopup"), { ssr: false });
const CompleteProfilePopup = dynamic(() => import("@/components/auth/CompleteProfilePopup"), { ssr: false });
import GlobalLoader from "@/components/ui/GlobalLoader";
import SplashScreen from "@/components/ui/SplashScreen";
import { useCompareStore } from "@/stores/useCompareStore";
import { ChristmasGlobalEffects } from "@/components/festivals/christmas";

const GlobalCompareButton = dynamic(() => import("@/components/ui/GlobalCompareButton"), { ssr: false });

import * as gtag from "@/lib/gtag";
import { isAdSenseLoaderPath } from "@/lib/adsenseEligibility";
import {
  initAmplitude,
  markPageEntered,
  trackHomepageViewed,
  trackPageLeft,
  trackSessionStarted,
} from "@/lib/amplitude";
import { sendDeviceInfo } from "@/lib/device.util";

import { montserrat, poppins, poppinsItalic, geist } from "@/lib/fonts";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { checkIsMetaExist } from "@/services/user.service";
import { queryClient } from "@/lib/queryClient";

/** Paths that set their own <link rel="canonical"> — skip _app default. */
function pathHasPageCanonical(asPath = "") {
  const path = String(asPath).split("?")[0] || "/";
  if (path === "/") return true;
  return (
    path.startsWith("/search") ||
    path.startsWith("/vehicle/") ||
    path.startsWith("/auto-consultant/") ||
    path.startsWith("/blog") ||
    path.startsWith("/help") ||
    path.startsWith("/download") ||
    path.startsWith("/reecomm-works") ||
    path.startsWith("/press-media") ||
    path.startsWith("/careers") ||
    path.startsWith("/seo-dashboard")
  );
}

/** Vehicle detail pages set their own og/twitter images — avoid logo competing. */
function pathHasPageOgImage(asPath = "") {
  const path = String(asPath).split("?")[0] || "/";
  return path.startsWith("/vehicle/details");
}

export default function App({ Component, pageProps }) {
  const router = useRouter();
  // Server renders must not share a cache across requests, or `initialData`
  // seeded by one request would stick for every later one.
  const [activeQueryClient] = useState(() =>
    typeof window === "undefined" ? new QueryClient() : queryClient,
  );

  // Play Christmas bells once on first visit (with fallback to first user interaction if autoplay is blocked)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("christmasBellsPlayed")) return;

    let cancelled = false;
    let audio = null;

    const markPlayed = () => {
      if (!cancelled) {
        sessionStorage.setItem("christmasBellsPlayed", "true");
      }
    };

    const playOnInteraction = () => {
      if (cancelled || !audio) return;
      audio
        .play()
        .then(markPlayed)
        .catch(() => {});
      window.removeEventListener("pointerdown", playOnInteraction);
      window.removeEventListener("keydown", playOnInteraction);
    };

    // The mp3 is ~700 KB; fetch it after the page load so it doesn't compete with LCP
    const start = () => {
      if (cancelled) return;
      audio = new Audio("/christmas-bells.mp3");
      audio.volume = 0.5;
      audio
        .play()
        .then(markPlayed)
        .catch(() => {
          if (!cancelled) {
            window.addEventListener("pointerdown", playOnInteraction, { once: true });
            window.addEventListener("keydown", playOnInteraction, { once: true });
          }
        });
    };

    if (document.readyState === "complete") {
      start();
    } else {
      window.addEventListener("load", start, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", start);
      window.removeEventListener("pointerdown", playOnInteraction);
      window.removeEventListener("keydown", playOnInteraction);
    };
  }, []);
  const hasFullWidth = Component.fullWidth;

  // Global Auth & Popup Store Actions
  const initializeAuth = useAuthStore((state) => state.initializeAuth);
  const isLoginPopupOpen = useAuthStore((state) => state.isLoginPopupOpen);
  const closeLoginPopup = useAuthStore((state) => state.closeLoginPopup);
  const openLoginPopup = useAuthStore((state) => state.openLoginPopup);
  const authPopupDefaultTab = useAuthStore((state) => state.authPopupDefaultTab);



  const isCompleteProfilePopupOpen = useAuthStore(
    (state) => state.isCompleteProfilePopupOpen,
  );
  const openCompleteProfilePopup = useAuthStore(
    (state) => state.openCompleteProfilePopup,
  );
  const closeCompleteProfilePopup = useAuthStore(
    (state) => state.closeCompleteProfilePopup,
  );

  const hasCompareActivity = useCompareStore(
    (state) => state.isOpen || state.compareVehicles.length > 0,
  );

  // Global Loader State
  const [loading, setLoading] = useState(false);

  // Custom Hooks for Modularized Functionality
  const { showSplash, handleSplashComplete } = useSplash();
  const { verifyingMagicToken } = useMagicTokenVerification();
  useGuestSetup();

  // INITIAL SETUP: Initialize Auth & Send Device Info
  useEffect(() => {
    initializeAuth();
    sendDeviceInfo();
  }, [initializeAuth]);

  // AMPLITUDE: init once + session start (client only)
  useEffect(() => {
    if (!initAmplitude()) return;
    trackSessionStarted({
      path: router.asPath,
      pathname: router.pathname,
    });
    markPageEntered({
      path: router.asPath,
      pathname: router.pathname,
    });
    if (router.pathname === "/") {
      trackHomepageViewed();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount for first paint
  }, []);

  // ROUTE LOADER + GOOGLE ANALYTICS + AMPLITUDE PAGE VIEWS / TIME
  useEffect(() => {
    const handleStart = () => {
      trackPageLeft({ reason: "route_change" });
      setLoading(true);
      NProgress.start();
    };
    const handleStop = (url) => {
      setLoading(false);
      NProgress.done();
      gtag.pageview(url);
      const pathOnly = typeof url === "string" ? url.split("?")[0] : "";
      markPageEntered({
        path: url,
        pathname:
          pathOnly ||
          (typeof window !== "undefined" ? window.location.pathname : ""),
      });
      if (pathOnly === "/") {
        trackHomepageViewed();
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        trackPageLeft({ reason: "visibility_hidden" });
      } else if (document.visibilityState === "visible" && typeof window !== "undefined") {
        markPageEntered({
          path: window.location.pathname + window.location.search,
          pathname: window.location.pathname,
        });
      }
    };

    const handleUnload = () => {
      trackPageLeft({ reason: "beforeunload" });
    };

    Router.events.on("routeChangeStart", handleStart);
    Router.events.on("routeChangeComplete", handleStop);
    Router.events.on("routeChangeError", handleStop);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("beforeunload", handleUnload);

    return () => {
      Router.events.off("routeChangeStart", handleStart);
      Router.events.off("routeChangeComplete", handleStop);
      Router.events.off("routeChangeError", handleStop);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("beforeunload", handleUnload);
    };
  }, []);

  // CROSS-PAGE LOGIN POPUP TRIGGER
  useEffect(() => {
    // Reset login popup default tab to 'personal' (buyer) on route changes
    useAuthStore.setState({ authPopupDefaultTab: "personal" });

    if (typeof window !== "undefined") {
      const hasTokenInUrl =
        window.location.search?.includes("magicToken=") ||
        window.location.search?.includes("token=") ||
        new URLSearchParams(window.location.search).has("magicToken") ||
        new URLSearchParams(window.location.search).has("token");

      const trigger = sessionStorage.getItem("triggerLoginPopup");
      if (trigger === "true") {
        sessionStorage.removeItem("triggerLoginPopup");
        if (!hasTokenInUrl) {
          setTimeout(() => {
            openLoginPopup({
              entry_context: "direct",
              trigger_action: "login_click",
              user_role_intent: "buyer",
            });
          }, 150);
        }
      }
    }
  }, [router.asPath, openLoginPopup]);

  return (
    <>
      <QueryClientProvider client={activeQueryClient}>
        <div
          className={`${montserrat.variable} ${poppins.variable} ${poppinsItalic.variable} ${geist.variable} font-secondary`}
        >
          <Head>
            {/*
              Canonical: page-level Head wins for SEO routes.
              Global fallback only for paths without their own canonical
              (avoids dual tags / “alternate with proper canonical” noise).
            */}
            {!pathHasPageCanonical(router.asPath) && (
              <link
                key="canonical"
                rel="canonical"
                href={`https://www.reecomm.com${router.asPath.split("?")[0]}`}
              />
            )}

            {/* Global Open Graph Defaults (skipped on vehicle details — page sets product images) */}
            <meta key="og:type" property="og:type" content="website" />
            {!pathHasPageOgImage(router.asPath) && (
              <>
                <meta
                  key="og:image"
                  property="og:image"
                  content="https://www.reecomm.com/logo/logo1.webp"
                />
                <meta
                  key="og:image:width"
                  property="og:image:width"
                  content="1200"
                />
                <meta
                  key="og:image:height"
                  property="og:image:height"
                  content="630"
                />
                <meta
                  key="twitter:image"
                  name="twitter:image"
                  content="https://www.reecomm.com/logo/logo1.webp"
                />
              </>
            )}
            <meta key="twitter:card" name="twitter:card" content="summary_large_image" />

            <meta
              key="google-adsense-account"
              name="google-adsense-account"
              content={
                process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID ||
                "ca-pub-1185685643057405"
              }
            />

            {/* Google Tag (gtag.js) */}
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.__reecommDeferScript=window.__reecommDeferScript||function(src){
                    var go=function(){var t=document.createElement("script");t.async=true;t.src=src;document.head.appendChild(t);};
                    var idle=function(){"requestIdleCallback" in window?window.requestIdleCallback(go,{timeout:4000}):setTimeout(go,1);};
                    document.readyState==="complete"?idle():window.addEventListener("load",idle,{once:true});
                  };
                  window.__reecommDeferScript("https://www.googletagmanager.com/gtag/js?id=${gtag.GA_TRACKING_ID || "G-F3BG6WGRJK"}");
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${gtag.GA_TRACKING_ID || "G-F3BG6WGRJK"}', {
                    page_path: window.location.pathname,
                  });
                `,
              }}
            />

            {/* Microsoft Clarity — sitewide heatmaps & session replay */}
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.__reecommDeferScript=window.__reecommDeferScript||function(src){
                    var go=function(){var t=document.createElement("script");t.async=true;t.src=src;document.head.appendChild(t);};
                    var idle=function(){"requestIdleCallback" in window?window.requestIdleCallback(go,{timeout:4000}):setTimeout(go,1);};
                    document.readyState==="complete"?idle():window.addEventListener("load",idle,{once:true});
                  };
                  (function(c,a,i){
                    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                    c.__reecommDeferScript("https://www.clarity.ms/tag/"+i);
                  })(window, "clarity", "${process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || "ykqzu4vpam"}");
                `,
              }}
            />

            <script
              dangerouslySetInnerHTML={{
                __html: `
              try {
                const hasSeen = localStorage.getItem('splashSeen');
                const sessionSeen = sessionStorage.getItem('splashSession');

                if (hasSeen || sessionSeen) {
                  document.documentElement.style.setProperty('--splash-display', 'none');
                }
              } catch (e) {}
            `,
              }}
            />
          </Head>

          {/* AdSense JS only on monetizable route prefixes (not auth/tools/thin pages) */}
          {isAdSenseLoaderPath(router.pathname) && (
            <Script
              id="adsense-loader"
              async
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID ||
                "ca-pub-1185685643057405"
                }`}
              crossOrigin="anonymous"
              strategy="afterInteractive"
            />
          )}

          {/* MERRY CHRISTMAS SNOWFALL */}
          <ChristmasGlobalEffects />

          {/* GLOBAL LOADER */}
          {(loading || verifyingMagicToken) && <GlobalLoader />}

          {/* PAGE RENDER */}
          {!verifyingMagicToken && (
            hasFullWidth ? (
              <Component {...pageProps} />
            ) : (
              <Layout>
                <Component {...pageProps} />
              </Layout>
            )
          )}

          {/* LOGIN POPUP */}
          <LoginPopup
            isOpen={isLoginPopupOpen && !showSplash}
            onClose={closeLoginPopup}
            initialAccountType={authPopupDefaultTab}
            onSuccess={async (params = {}) => {
              try {
                // Strictly only show for basic buyers.
                const role = params.userRole || useAuthStore.getState().user?.role || "USER";
                const accType = params.accountType || "personal";

                if (accType === "consultant" || role.includes("CONSULTANT") || role.includes("SELLER")) {
                  return; // Never show profile popup for them
                }

                if (params?.isSignup) {
                  openCompleteProfilePopup();
                  return;
                }
                const res = await checkIsMetaExist();
                const exists = res?.data?.exists === true || res?.data === true;
                if (!exists) {
                  openCompleteProfilePopup();
                }
              } catch (err) {
                console.error(
                  "Error checking meta (assuming profile incomplete):",
                  err,
                );
              }
            }}
          />


          {/* COMPLETE PROFILE POPUP */}
          <CompleteProfilePopup
            isOpen={isCompleteProfilePopupOpen && !showSplash}
            onClose={closeCompleteProfilePopup}
            onSuccess={closeCompleteProfilePopup}
          />

          {/* SPLASH SCREEN */}
          {showSplash && (
            <div style={{ display: "var(--splash-display, contents)" }}>
              <SplashScreen onComplete={handleSplashComplete} />
            </div>
          )}

          {/* GLOBAL COMPARE BUTTON */}
          {!showSplash &&
            hasCompareActivity &&
            !router.asPath.includes("link-expired") &&
            !router.asPath.startsWith("/consult/dashboard/") &&
            !router.asPath.startsWith("/consult/kyc") && (
              <GlobalCompareButton />
            )}
        </div>
        {/* <ReactQueryDevtools initialIsOpen={false} /> */}
      </QueryClientProvider>
    </>
  );
}