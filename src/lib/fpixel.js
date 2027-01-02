export const FB_PIXEL_ID = process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID || "1430641762256469";

const ALLOWED_PIXEL_HOSTS = new Set(["reecomm.com", "www.reecomm.com"]);

export const isAllowedPixelDomain = () => {
  if (typeof window === "undefined") return false;
  return ALLOWED_PIXEL_HOSTS.has(window.location.hostname.toLowerCase());
};

export const pageview = () => {
  if (isAllowedPixelDomain() && window.fbq) {
    window.fbq("track", "PageView");
  }
};

// https://developers.facebook.com/docs/facebook-pixel/advanced/
export const event = (name, options = {}) => {
  if (isAllowedPixelDomain() && window.fbq) {
    window.fbq("track", name, options);
  }
};

export const customEvent = (name, options = {}) => {
  if (isAllowedPixelDomain() && window.fbq) {
    window.fbq("trackCustom", name, options);
  }
};
