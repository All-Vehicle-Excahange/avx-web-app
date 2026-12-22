import SnowfallWithPile from "./SnowfallWithPile";
import ChristmasCornerDecor from "./ChristmasCornerDecor";

/**
 * Master toggle for the Christmas festival UI.
 * Set to `false` to disable all Christmas effects and sections in one click.
 */
export const ENABLE_CHRISTMAS_THEME = true;

export function ChristmasGlobalEffects() {
  if (!ENABLE_CHRISTMAS_THEME) return null;

  return (
    <>
      <SnowfallWithPile snowflakeCount={60} zIndex={50} />
      <ChristmasCornerDecor zIndex={49} />
    </>
  );
}

export { default as SnowfallWithPile } from "./SnowfallWithPile";
export { default as ChristmasCornerDecor } from "./ChristmasCornerDecor";
export { default as ChristmasDealsSection } from "./ChristmasDealsSection";
export { default as ChristmasVehicleCard } from "./ChristmasVehicleCard";
