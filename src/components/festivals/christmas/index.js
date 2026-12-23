import { useEffect, useState } from "react";
import SnowfallWithPile from "./SnowfallWithPile";
import ChristmasCornerDecor from "./ChristmasCornerDecor";

/**
 * Master toggle for the Christmas festival UI.
 * Set to `false` to disable all Christmas effects and sections in one click.
 */
export const ENABLE_CHRISTMAS_THEME = true;

export function ChristmasGlobalEffects() {
  const [showSnow, setShowSnow] = useState(false);

  // The snow canvas runs a rAF loop; start it after load so it doesn't add to TBT/LCP
  useEffect(() => {
    if (!ENABLE_CHRISTMAS_THEME) return;
    let idleId;
    let timeoutId;
    const reveal = () => setShowSnow(true);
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

  if (!ENABLE_CHRISTMAS_THEME) return null;

  return (
    <>
      {showSnow && <SnowfallWithPile snowflakeCount={60} zIndex={50} />}
      <ChristmasCornerDecor zIndex={49} />
    </>
  );
}

export { default as SnowfallWithPile } from "./SnowfallWithPile";
export { default as ChristmasCornerDecor } from "./ChristmasCornerDecor";
export { default as ChristmasDealsSection } from "./ChristmasDealsSection";
export { default as ChristmasVehicleCard } from "./ChristmasVehicleCard";
