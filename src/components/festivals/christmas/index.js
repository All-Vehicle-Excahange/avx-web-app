import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import { getOfferVehicles } from "@/services/vehicle.service";

const SnowfallWithPile = dynamic(() => import("./SnowfallWithPile"), { ssr: false });
const ChristmasCornerDecor = dynamic(() => import("./ChristmasCornerDecor"), { ssr: false });

/**
 * Master toggle for the Christmas festival UI.
 * Set to `false` to disable all Christmas effects and sections in one click.
 */
export const ENABLE_CHRISTMAS_THEME = true;

const INTERACTION_EVENTS = ["scroll", "touchstart", "pointerdown", "keydown"];

export function ChristmasGlobalEffects() {
  const [showEffects, setShowEffects] = useState(false);
  const [showSnow, setShowSnow] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const { data: offerData } = useQuery({
    queryKey: ["offer-vehicles", { pageNo: 1, size: 4 }],
    queryFn: () => getOfferVehicles({ pageNo: 1, size: 4 }),
    staleTime: 1000 * 60 * 5,
    enabled: ENABLE_CHRISTMAS_THEME,
  });

  const payload = offerData?.data ?? offerData;
  const isLive = payload?.isLive === true;

  // Snow canvas runs a rAF loop and the corner decor loads images; reveal both
  // after load so they don't add to TBT/LCP. On phones/tablets the snow only
  // starts after the first interaction, to keep mobile CPU free during load.
  useEffect(() => {
    if (!ENABLE_CHRISTMAS_THEME) return;
    const mobile = window.matchMedia("(max-width: 1023px), (pointer: coarse)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let idleId;
    let timeoutId;
    const startSnow = () => {
      INTERACTION_EVENTS.forEach((e) => window.removeEventListener(e, startSnow));
      if (!reducedMotion) setShowSnow(true);
    };
    const reveal = () => {
      setIsMobile(mobile);
      setShowEffects(true);
      if (!mobile) {
        startSnow();
      } else {
        INTERACTION_EVENTS.forEach((e) =>
          window.addEventListener(e, startSnow, { once: true, passive: true }),
        );
      }
    };
    const schedule = () => {
      if ("requestIdleCallback" in window) {
        idleId = window.requestIdleCallback(reveal, { timeout: 2000 });
      } else {
        timeoutId = setTimeout(reveal, 200);
      }
    };
    if (document.readyState === "complete") {
      schedule();
    } else {
      window.addEventListener("load", schedule, { once: true });
    }
    return () => {
      window.removeEventListener("load", schedule);
      INTERACTION_EVENTS.forEach((e) => window.removeEventListener(e, startSnow));
      if (idleId && "cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  if (!ENABLE_CHRISTMAS_THEME || !isLive || !showEffects) return null;

  return (
    <>
      {showSnow && (
        <SnowfallWithPile
          snowflakeCount={isMobile ? 20 : 60}
          maxFps={isMobile ? 30 : 0}
          zIndex={50}
        />
      )}
      <ChristmasCornerDecor zIndex={49} />
    </>
  );
}

export { default as ChristmasCornerDecor } from "./ChristmasCornerDecor";
export { default as ChristmasDealsSection } from "./ChristmasDealsSection";
export { default as ChristmasVehicleCard } from "./ChristmasVehicleCard";
