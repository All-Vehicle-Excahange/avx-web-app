import Link from "next/link";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import {
  FaXTwitter,
  FaLinkedinIn,
  FaInstagram,
  FaYoutube,
  FaFacebookF,
} from "react-icons/fa6";
import Image from "next/image";

const DEFAULT_BUY_LINKS = [
  { label: "Buy Used Cars", href: "/search/buy-used-cars" },
  { label: "Buy Used Bikes", href: "/search/buy-used-two-wheelers" },
  { label: "Used Cars in Ahmedabad", href: "/search/buy-used-cars-ahmedabad" },
  { label: "Used Bikes in Ahmedabad", href: "/search/buy-used-two-wheelers-ahmedabad" },
  { label: "Used Toyota Cars", href: "/search/buy-used-toyota-cars" },
  { label: "Used Hyundai Cars", href: "/search/buy-used-hyundai-cars" },
  { label: "Become a seller", href: "/become-seller" },
  { label: "Become a consultant", href: "/become-consultant" },
  {
    label: "Used car buying guide",
    href: "/blog/how-to-buy-used-car-safely-india",
  },
];

const footerLinks = {
  buy: DEFAULT_BUY_LINKS,
  sell: [
    { label: "Become a seller", href: "/become-seller" },
    { label: "Sell your car on Reecomm", href: "/become-seller" },
    { label: "Explore vehicles", href: "/start" },
    { label: "List your two-wheeler", href: "/become-seller" },
    { label: "Request an inspection", href: "/inspection-process" },
    {
      label: "RC transfer service",
      href: "/blog/rc-transfer-process-used-car-india-2026",
    },
    { label: "Doorstep inspection", href: "/inspection-process" },
  ],
  consultants: [
    { label: "Become a consultant", href: "/become-consultant" },
    { label: "Auto consultants on Reecomm", href: "/consult/discovery" },
    { label: "Consultant pricing", href: "/consult/pricing" },
    { label: "Manage my inventory", href: "/consult/subscription" },
    {
      label: "Consultant success guide",
      href: "/blog/consultant-success-guide",
    },
  ],
  company: [
    { label: "Explore vehicles", href: "/start" },
    { label: "Download the Reecomm app", href: "/download" },
    { label: "About us", href: "/aboutus" },
    { label: "How Reecomm works", href: "/reecomm-works" },
    { label: "Introducing Reecomm", href: "/introducing-reecomm" },
    { label: "Press & Media", href: "/press-media" },
    { label: "Inspection process", href: "/inspection-process" },
    { label: "Vehicle tools", href: "/vehicle-tools" },
    { label: "RC check", href: "/vehicle-tools/rc-check" },
    { label: "Online challan check", href: "/vehicle-tools/e-challan-check" },
    { label: "Careers", href: "/careers" },
    { label: "Blog", href: "/blog" },
    { label: "Contact us", href: "/contactus" },
    { label: "Help & FAQ", href: "/help" },
  ],
  legal: [
    { label: "Terms of Use", href: "/terms-and-conditions" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Privacy Choices", href: "/privacy-choices" },
  ],
};

const Footer = () => {
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);
  const [buyLinks, setBuyLinks] = useState(DEFAULT_BUY_LINKS);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => {
      window.removeEventListener("resize", checkScreenSize);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/seo_popular_links.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !Array.isArray(data) || data.length < 3) return;
        const geo = data
          .filter((item) => item?.href && item?.label)
          .slice(0, 6);
        if (!geo.length) return;
        const merged = [];
        const seen = new Set();
        const push = (item) => {
          if (!item?.href || seen.has(item.href)) return;
          seen.add(item.href);
          merged.push(item);
        };
        push({ label: "Buy Used Cars", href: "/search/buy-used-cars" });
        push({ label: "Buy Used Bikes", href: "/search/buy-used-two-wheelers" });
        push({
          label: "Used Cars in Ahmedabad",
          href: "/search/buy-used-cars-ahmedabad",
        });
        push({
          label: "Used Toyota Cars",
          href: "/search/buy-used-toyota-cars",
        });
        push({ label: "Become a seller", href: "/become-seller" });
        push({ label: "Become a consultant", href: "/become-consultant" });
        geo.forEach(push);
        push({
          label: "Used car buying guide",
          href: "/blog/how-to-buy-used-car-safely-india",
        });
        setBuyLinks(merged.slice(0, 10));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePlayStoreClick = (e) => {
    e.preventDefault();
    if (isMobile) {
      window.open(
        "https://play.google.com/store/apps/details?id=com.reecomm.vehicle.marketplace&pcampaignid=web_share",
        "_blank"
      );
    } else {
      router.push("/download");
    }
  };

  const handleAppStoreClick = (e) => {
    e.preventDefault();
    if (isMobile) {
      window.open("https://apps.apple.com/in/app/reecomm/id6789502528", "_blank");
    } else {
      router.push("/download");
    }
  };

  return (
    <footer className=" text-white font-secondary">
      <div className="container mx-auto ">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-8 justify-between mb-16">
          {/* Brand & Description Column */}
          <div className="lg:w-[25%] flex flex-col gap-6">
            <div>
              <Link prefetch={false} href="/" className="flex items-center gap-2">
                <div className="pb-2">
                  <Image
                    src="/logo/logo.webp"
                    alt="Reecomm Logo"
                    width={130}
                    height={32}
                    className="h-6 md:h-8 w-auto object-contain block"
                  />
                </div>
              </Link>

              <p className="text-white/90 font-medium text-[15px]">
                Buy smart. Sell fair. Move forward.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <p className="text-primary/60 text-[12px] leading-relaxed lg:pr-4">
                India&apos;s trusted marketplace for used cars and two-wheelers.
                Verified listings, transparent prices, and real auto consultants —
                all in one place.
              </p>
              <p className="text-primary/60 text-[12px] leading-relaxed lg:pr-4">
                First Floor, Loriya Complex, Part B/D, Survey No 268/2, Chhapi,
                Palanpur Ahmedabad Highway, Banas Kantha, Pin 385210
              </p>
            </div>

            <div className="flex flex-row items-center gap-2.5 sm:gap-3 mt-2 flex-wrap">
              {/* Google Play */}
              <Link prefetch={false}
                href="#"
                onClick={handlePlayStoreClick}
                className="flex items-center gap-2 px-3.5 py-2 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors rounded-lg w-fit min-w-[130px] h-10 justify-center"
              >
                <svg viewBox="30 336.7 120.9 129.2" width="16">
                  <path
                    fill="#FFD400"
                    d="M119.2,421.2c15.3-8.4,27-14.8,28-15.3c3.2-1.7,6.5-6.2,0-9.7  c-2.1-1.1-13.4-7.3-28-15.3l-20.1,20.2L119.2,421.2z"
                  ></path>
                  <path
                    fill="#FF3333"
                    d="M99.1,401.1l-64.2,64.7c1.5,0.2,3.2-0.2,5.2-1.3  c4.2-2.3,48.8-26.7,79.1-43.3L99.1,401.1L99.1,401.1z"
                  ></path>
                  <path
                    fill="#48FF48"
                    d="M99.1,401.1l20.1-20.2c0,0-74.6-40.7-79.1-43.1  c-1.7-1-3.6-1.3-5.3-1L99.1,401.1z"
                  ></path>
                  <path
                    fill="#3BCCFF"
                    d="M99.1,401.1l-64.3-64.3c-2.6,0.6-4.8,2.9-4.8,7.6  c0,7.5,0,107.5,0,113.8c0,4.3,1.7,7.4,4.9,7.7L99.1,401.1z"
                  ></path>
                </svg>
                <div className="text-left">
                  <div className="text-[7px] font-bold leading-none uppercase">
                    Get it on
                  </div>
                  <div className="text-[11px] font-semibold leading-none">
                    Google Play
                  </div>
                </div>
              </Link>

              {/* App Store */}
              <Link prefetch={false}
                href="#"
                onClick={handleAppStoreClick}
                className="flex items-center gap-2 px-3.5 py-2 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors rounded-lg w-fit min-w-[130px] h-10 justify-center"
              >
                <svg viewBox="0 0 384 512" width="14" fill="currentColor">
                  <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"></path>
                </svg>
                <div className="text-left">
                  <div className="text-[7px] font-bold leading-none uppercase">
                    Download on the
                  </div>
                  <div className="text-[11px] font-semibold leading-none">
                    App Store
                  </div>
                </div>
              </Link>
            </div>
          </div>

          {/* Links Columns */}
          <div className="lg:w-[70%] grid grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {/* Column 1 */}
            <div className="flex flex-col gap-4">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white">
                {" "}
                Buy
              </h2>
              <div className="flex flex-col gap-2">
                {buyLinks.map((item) => (
                  <Link prefetch={false}
                    key={item.href + item.label}
                    href={item.href}
                    className="text-[12px] text-white/60 hover:text-white transition-all"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Column 2 */}
            <div className="flex flex-col gap-4 relative lg:pr-4">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white">
                {" "}
                Sell
              </h2>
              <div className="flex flex-col gap-2">
                {footerLinks.sell.map((item) => (
                  <Link prefetch={false}
                    key={item.label}
                    href={item.href}
                    className="text-[12px] text-white/60 hover:text-white transition-all"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              {/* Vertical line separator for desktop */}
              <div className="hidden lg:block absolute -right-4 top-0 bottom-0 w-px bg-[#ffffff20]"></div>
            </div>

            {/* Column 3 */}
            <div className="flex flex-col gap-4 lg:pl-4">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white">
                {" "}
                Consultants
              </h2>
              <div className="flex flex-col gap-2">
                {footerLinks.consultants.map((item) => (
                  <Link prefetch={false}
                    key={item.label}
                    href={item.href}
                    className="text-[12px] text-white/60 hover:text-white transition-all"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Column 4 */}
            <div className="flex flex-col gap-4">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white">
                {" "}
                Company
              </h2>
              <div className="flex flex-col gap-2">
                {footerLinks.company.map((item) => (
                  <Link prefetch={false}
                    key={item.label}
                    href={item.href}
                    className="text-[12px] text-white/60 hover:text-white transition-all"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-[#ffffff20] text-[13px] text-primary/60">
          <div className="flex-1 flex gap-6 mb-4 md:mb-0 justify-center md:justify-start">
            {footerLinks.legal.map((item) => (
              <Link prefetch={false}
                key={item.label}
                href={item.href}
                className="hover:text-white transition-colors hover:underline"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="text-center text-[12px] text-primary/40 flex flex-col gap-1 mb-6 md:mb-0 shrink-0 mx-4">
            <p> Reecomm &copy; {new Date().getFullYear()} All Rights Reserved.</p>
            <p>
              Reecomm is a product owned and operated by{" "}
              <Link prefetch={false}
                href="https://www.qubainfotech.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors hover:underline"
              >
                Quba Infotech
              </Link>
              .
            </p>
          </div>

          <div className="flex-1 flex items-center gap-6 justify-center md:justify-end">
            <div className="flex gap-4">
              <Link prefetch={false}
                href="https://www.linkedin.com/company/reecomm"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary/60 hover:text-white transition-colors flex items-center justify-center"
              >
                <FaLinkedinIn size={18} />
              </Link>
              <Link prefetch={false}
                href="https://www.instagram.com/reecommindia"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary/60 hover:text-white transition-colors"
              >
                <FaInstagram size={18} />
              </Link>
              <Link prefetch={false}
                href="https://www.facebook.com/reecommindia"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary/60 hover:text-white transition-colors"
              >
                <FaFacebookF size={18} />
              </Link>
              <Link prefetch={false}
                href="https://www.x.com/Reecommindia"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary/60 hover:text-white transition-colors"
              >
                {/* <X size={18} /> */}
                <FaXTwitter size={18} />
              </Link>
              <Link prefetch={false}
                href="#"
                className="text-primary/60 hover:text-white transition-colors"
              >
                <FaYoutube size={18} />
              </Link>
            </div>
            {/* <button
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                            className="w-10 h-10 cursor-pointer rounded-full border border-gray-600 flex items-center justify-center hover:border-white hover:text-white transition-colors"
                            aria-label="Scroll to top"
                        >
                            <ArrowUp size={18} />
                        </button> */}
          </div>
        </div>


      </div>
    </footer>
  );
};

export default Footer;
