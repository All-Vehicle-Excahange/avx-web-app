/**
 * Classify a vehicle as "two-wheelers" or "cars" for SEO URL building.
 *
 * The live SEO feed (homefeed/vehicles/seo) returns `vehicleSubType`
 * (SCOOTER, SPORTS_BIKE, COMMUTER_BIKE, CRUISER_AND_RETRO, ...) and does not
 * return `vehicleType`, so both fields are checked.
 */
const TWO_WHEELER_SUBTYPES = new Set([
  "SCOOTER",
  "SPORTS_BIKE",
  "COMMUTER_BIKE",
  "CRUISER_AND_RETRO",
  "BIKE",
  "TWO_WHEELER",
]);

export function isTwoWheelerVehicle(vehicle) {
  const type = String(vehicle?.vehicleType || "").toUpperCase();
  const sub = String(vehicle?.vehicleSubType || "").toUpperCase();
  if (type.includes("TWO") || type === "BIKE") return true;
  return TWO_WHEELER_SUBTYPES.has(sub) || sub.includes("BIKE") || sub.includes("SCOOTER");
}

export function vehicleKindOf(vehicle) {
  return isTwoWheelerVehicle(vehicle) ? "two-wheelers" : "cars";
}
