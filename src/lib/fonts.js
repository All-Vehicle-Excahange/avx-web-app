import { Montserrat, Poppins, Geist } from "next/font/google";

export const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

export const poppins = Poppins({
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
});

// Registers italic faces under the same "Poppins" family so italic text keeps real italic glyphs; not preloaded because italics are rare
export const poppinsItalic = Poppins({
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  style: "italic",
  subsets: ["latin"],
  variable: "--font-poppins-italic",
  display: "swap",
  preload: false,
});

export const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});
