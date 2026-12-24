"use client";

import { useEffect, useRef, useState } from "react";

const ADSENSE_CLIENT =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "ca-pub-1185685643057405";

/**
 * Google AdSense unit.
 *
 * mode="collapse" — nothing visible when slot missing or ad unfilled (no empty gap).
 * mode="fallback" — shows `fallback` until an ad fills, then swaps to the ad.
 *   Ad is measured over the fallback box so Google can fill.
 *
 * enabled=false — do not request an ad (policy gate). collapse → null; fallback → fallback UI only.
 */
export default function AdSenseAd({
  slot,
  format = "auto",
  layout,
  fullWidthResponsive = true,
  className = "",
  style,
  mode = "collapse",
  onStatusChange,
  fallback = null,
  enabled = true,
  "aria-label": ariaLabel = "Advertisement",
}) {
  const insRef = useRef(null);
  const pushedRef = useRef(false);
  const onStatusChangeRef = useRef(onStatusChange);
  const [status, setStatus] = useState(() =>
    !enabled || !slot ? "unfilled" : "pending"
  );

  useEffect(() => {
    onStatusChangeRef.current = onStatusChange;
  }, [onStatusChange]);

  useEffect(() => {
    const notify = (next) => {
      setStatus((prev) => (prev === next ? prev : next));
      onStatusChangeRef.current?.(next);
    };

    if (!enabled || !slot) {
      notify("unfilled");
      return undefined;
    }

    let observer;
    let timeoutId;
    let cancelled = false;

    const startId = window.setTimeout(() => {
      if (cancelled) return;
      const ins = insRef.current;
      if (!ins) {
        notify("unfilled");
        return;
      }

      const checkFilledState = () => {
        const adStatus = ins.getAttribute("data-ad-status");
        if (adStatus === "filled") {
          const hasIframe = ins.querySelector("iframe");
          const hasHeight = ins.clientHeight > 0 || ins.offsetHeight > 0;
          if (hasIframe || hasHeight) {
            notify("filled");
          } else {
            // Re-check after 300ms in case iframe render is asynchronous
            setTimeout(() => {
              const retryIframe = ins.querySelector("iframe");
              const retryHeight = ins.clientHeight > 0 || ins.offsetHeight > 0;
              if (retryIframe || retryHeight) {
                notify("filled");
              } else {
                notify("unfilled");
              }
            }, 300);
          }
        } else if (adStatus && adStatus.startsWith("unfill")) {
          notify("unfilled");
        }
      };

      const readStatus = () => {
        checkFilledState();
      };

      observer = new MutationObserver(readStatus);
      observer.observe(ins, {
        attributes: true,
        attributeFilter: ["data-ad-status"],
      });

      try {
        window.adsbygoogle = window.adsbygoogle || [];
        if (!pushedRef.current && !ins.getAttribute("data-adsbygoogle-status")) {
          window.adsbygoogle.push({});
          pushedRef.current = true;
        }
      } catch {
        notify("unfilled");
      }

      timeoutId = window.setTimeout(() => {
        checkFilledState();
      }, 4000);

      readStatus();
    }, 50);

    return () => {
      cancelled = true;
      window.clearTimeout(startId);
      if (timeoutId) window.clearTimeout(timeoutId);
      if (observer) observer.disconnect();
    };
  }, [slot, enabled]);

  if (!enabled || !slot) {
    return mode === "fallback" ? fallback : null;
  }

  if (mode === "collapse" && status === "unfilled") {
    return null;
  }

  const showAd = status === "filled";
  const showFallback = mode === "fallback" && !showAd;

  if (mode === "fallback") {
    return (
      <div
        className={`relative w-full max-w-full overflow-hidden z-0 ${className}`.trim()}
        style={style}
        aria-label={showAd ? ariaLabel : undefined}
      >
        {showFallback ? fallback : null}
        <div
          className={
            showAd
              ? "relative w-full"
              : "absolute inset-0 opacity-0 overflow-hidden pointer-events-none"
          }
          aria-hidden={!showAd}
        >
          <ins
            ref={insRef}
            className="adsbygoogle"
            style={{
              display: "block",
              width: "100%",
              height: "100%",
              minHeight: showAd ? undefined : "100%",
            }}
            data-ad-client={ADSENSE_CLIENT}
            data-ad-slot={slot}
            data-ad-format={format}
            data-full-width-responsive={
              fullWidthResponsive ? "true" : "false"
            }
          />
        </div>
      </div>
    );
  }

  const isPending = status === "pending";

  return (
    <div
      className={`relative overflow-hidden z-0 ${className || "w-full max-w-full"}`.trim()}
      style={style}
      aria-label={showAd ? ariaLabel : undefined}
    >
      <div
        className={`relative w-full rounded-lg overflow-hidden transition-colors flex flex-col items-center ${
          isPending
            ? "bg-white/[0.04] border border-white/10 min-h-[90px] justify-center"
            : ""
        }`}
      >
        {showAd && (
          <span className="pointer-events-none absolute top-1.5 left-1.5 z-10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/85 bg-black/60 backdrop-blur-sm border border-white/15 rounded">
            AD
          </span>
        )}
        {isPending && (
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            aria-hidden="true"
          >
            <div className="relative flex items-center justify-center w-9 h-9">
              <span className="absolute inset-0 rounded-full border-2 border-white/15 border-t-white/60 animate-spin" />
              <span className="text-[10px] font-bold tracking-wider text-white/60">
                AD
              </span>
            </div>
          </div>
        )}
        <ins
          ref={insRef}
          className="adsbygoogle"
          style={{
            display: "block",
            width: "100%",
            maxWidth: "100%",
            margin: "0 auto",
            textAlign: "center",
            overflow: "hidden",
            minHeight: showAd ? undefined : 90,
          }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slot}
          data-ad-format={format}
          {...(layout ? { "data-ad-layout": layout } : {})}
          data-full-width-responsive={fullWidthResponsive ? "true" : "false"}
        />
      </div>
    </div>
  );
}
