import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
const SnowfallWithPile = dynamic(() => import("./SnowfallWithPile"), { ssr: false });
const ChristmasCornerDecor = dynamic(() => import("./ChristmasCornerDecor"), { ssr: false });

/**
 * Master toggle for the Christmas festival UI.
 * Set to `false` to disable all Christmas effects and sections in one click.
 */
export const ENABLE_CHRISTMAS_THEME = true;

export function ChristmasGlobalEffects() {
  const [showEffects, setShowEffects] = useState(false);

  // Snow canvas runs a rAF loop and the corner decor loads images; reveal both
  // after load so they don't add to TBT/LCP
  useEffect(() => {
    if (!ENABLE_CHRISTMAS_THEME) return;
    let idleId;
    let timeoutId;
    const reveal = () => setShowEffects(true);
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
      if (idleId && "cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  if (!ENABLE_CHRISTMAS_THEME || !showEffects) return null;

  return (
    <>
      <SnowfallWithPile snowflakeCount={60} zIndex={50} />
      <ChristmasCornerDecor zIndex={49} />
    </>
  );
}

export { default as ChristmasCornerDecor } from "./ChristmasCornerDecor";
export { default as ChristmasDealsSection } from "./ChristmasDealsSection";
export { default as ChristmasVehicleCard } from "./ChristmasVehicleCard";
