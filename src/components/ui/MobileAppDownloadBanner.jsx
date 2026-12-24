import React, { useEffect, useState } from "react";
import { X, Download } from "lucide-react";

/**
 * Detects if the current session or page is running inside a Flutter App / WebView
 * or was opened via Flutter app links (query params like ?isApp=true, ?source=app, ?platform=flutter, etc.).
 */
export function checkIsFlutterApp() {
  if (typeof window === "undefined") return false;

  // 1. Check persistence in sessionStorage or localStorage
  try {
    if (
      sessionStorage.getItem("isFlutterApp") === "true" ||
      localStorage.getItem("isFlutterApp") === "true"
    ) {
      return true;
    }
  } catch (e) { }

  // 2. Check URL Query Parameters (e.g. ?isApp=true, ?app=true, ?source=app, ?platform=flutter)
  try {
    const params = new URLSearchParams(window.location.search);
    const appKeys = [
      "isApp",
      "is_app",
      "app",
      "source",
      "platform",
      "mode",
      "flutter",
      "webview",
    ];

    const isParamApp = appKeys.some((key) => {
      const val = params.get(key)?.toLowerCase();
      return (
        val === "true" ||
        val === "1" ||
        val === "app" ||
        val === "flutter" ||
        val === "webview" ||
        val === "flutter_app"
      );
    });

    if (isParamApp) {
      try {
        sessionStorage.setItem("isFlutterApp", "true");
        localStorage.setItem("isFlutterApp", "true");
      } catch (e) { }
      return true;
    }
  } catch (e) { }

  // 3. Check Window Objects (Flutter InAppWebView / Javascript channels)
  try {
    if (
      window.Flutter ||
      window.flutter_inappwebview ||
      window.isFlutterApp ||
      window.FlutterJavascriptChannel
    ) {
      try {
        sessionStorage.setItem("isFlutterApp", "true");
        localStorage.setItem("isFlutterApp", "true");
      } catch (e) { }
      return true;
    }
  } catch (e) { }

  // 4. Check User Agent
  try {
    const ua = navigator.userAgent || "";
    if (
      /Flutter|ReecommApp|ReecommFlutter|FlutterWebView|;\s*wv\b|Android.*Version\/.*Chrome\/.*Mobile/i.test(
        ua,
      )
    ) {
      try {
        sessionStorage.setItem("isFlutterApp", "true");
        localStorage.setItem("isFlutterApp", "true");
      } catch (e) { }
      return true;
    }
  } catch (e) { }

  return false;
}

const DISMISSED_KEY = "reecomm_app_banner_dismissed";
const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.reecomm.vehicle.marketplace&pcampaignid=web_share";
const APP_STORE_URL = "https://apps.apple.com/in/app/reecomm/id6789502528";

export default function MobileAppDownloadBanner({ onClose }) {
  const [visible, setVisible] = useState(false);
  const [isCollapsing, setIsCollapsing] = useState(false);

  useEffect(() => {
    if (checkIsFlutterApp()) return;
    try {
      if (localStorage.getItem(DISMISSED_KEY) === "true") return;
    } catch (e) { }
    setVisible(true);
  }, []);

  if (!visible) {
    return null;
  }

  const handleDismiss = () => {
    try {
      localStorage.setItem(DISMISSED_KEY, "true");
    } catch (e) { }
    setIsCollapsing(true);
    setTimeout(() => {
      setVisible(false);
      onClose?.();
    }, 200);
  };

  const handleGetApp = () => {
    if (typeof navigator === "undefined") return;
    const ua = navigator.userAgent || "";
    const isIOS =
      /iPad|iPhone|iPod/i.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    window.open(isIOS ? APP_STORE_URL : PLAY_STORE_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className={`md:hidden relative w-full overflow-hidden bg-gradient-to-r from-[#020b4a] via-[#04249c] to-[#0066ff] transition-all duration-200 ease-out ${isCollapsing ? "h-0 opacity-0" : "h-[72px] opacity-100"
        }`}
    >
      {/* Subtle curved accent lines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 72"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
      >
        <path
          d="M190 72 Q 250 10 400 8"
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1"
        />
        <path
          d="M215 72 Q 270 18 400 10"
          fill="none"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1"
        />
      </svg>

      <div className="relative z-10 flex h-[72px] w-full items-center justify-between gap-2.5 px-3">
        {/* Left: White App Icon Box + Title & Subtitle */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
            <img
              src="/logo/r-app-icon.png"
              alt="Reecomm App"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold leading-tight text-white">
              Reecomm App
            </p>
            <p className="truncate text-[11px] leading-tight text-white/85 mt-0.5">
              Buy &amp; sell used cars
            </p>
          </div>
        </div>

        {/* Right: White Pill Get App CTA + Close */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={handleGetApp}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#0066ff] shadow-sm transition-transform hover:bg-white/95 active:scale-95 cursor-pointer"
          >
            <Download size={13} strokeWidth={2.5} />
            <span>Get App</span>
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close app banner"
            className="p-1.5 text-white/80 transition-colors hover:text-white cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}