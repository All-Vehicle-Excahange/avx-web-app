import Link from "next/link";
import Head from "next/head";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FooterLink from "@/components/layout/FooterLink";
import { VEHICLE_TOOLS_NAV } from "@/components/features/vehicleTools/VehicleToolLayout";
import {
  ChevronRight,
  ArrowUpRight,
  Wrench,
  ReceiptText,
  CreditCard,
  Landmark,
  ShieldCheck,
  Leaf,
  TrendingUp,
  Sparkles,
} from "lucide-react";

const TOOL_META = {
  "e-challan": { icon: ReceiptText, tag: "Traffic & Fines" },
  "rc-check": { icon: CreditCard, tag: "Registration" },
  "finance-check": { icon: Landmark, tag: "Hypothecation" },
  "insurance-check": { icon: ShieldCheck, tag: "Policy Status" },
  "puc-fitness": { icon: Leaf, tag: "Emission & Fitness" },
  valuation: { icon: TrendingUp, tag: "Market Price" },
};

/**
 * Vehicle tools hub — SEO entry + breadcrumb target.
 * Reuses existing nav items; no change to individual tool UIs.
 */
export default function VehicleToolsHubPage() {
  const tools = VEHICLE_TOOLS_NAV;

  return (
    <>
      <Head>
        <title>Free Vehicle Tools — RC, Challan &amp; Valuation | Reecomm</title>
        <meta
          name="description"
          content="Free vehicle tools on Reecomm: check RC online, e-challan for car and bike, used car valuation, finance hypothecation, insurance, and PUC status."
        />
        <link
          rel="canonical"
          href="https://www.reecomm.com/vehicle-tools"
        />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Reecomm" />
        <meta
          property="og:title"
          content="Free Vehicle Tools — RC, Challan & Valuation | Reecomm"
        />
        <meta
          property="og:description"
          content="Free vehicle tools on Reecomm: check RC online, e-challan for car and bike, used car valuation, finance hypothecation, insurance, and PUC status."
        />
        <meta
          property="og:url"
          content="https://www.reecomm.com/vehicle-tools"
        />
        <meta
          property="og:image"
          content="https://www.reecomm.com/logo/logo1.webp"
        />
        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="Free Vehicle Tools — RC, Challan & Valuation | Reecomm"
        />
        <meta
          name="twitter:description"
          content="Free vehicle tools on Reecomm: check RC online, e-challan for car and bike, used car valuation, finance hypothecation, insurance, and PUC status."
        />
      </Head>

      <div className="min-h-screen bg-transparent text-primary flex flex-col font-secondary">
        <Navbar scrolled={true} />
        <main className="flex-1 container mx-auto px-4 pt-24 max-w-6xl">
          <nav className="flex items-center gap-2 text-xs text-third mb-6 font-medium">
            <Link prefetch={false} href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-primary font-semibold">Vehicle Tools</span>
          </nav>

          <div className="mb-10 space-y-3">

            <h1 className="text-3xl sm:text-4xl font-bold text-primary font-primary tracking-tight">
              Vehicle Tools
            </h1>
            <p className="text-sm sm:text-base text-third max-w-2xl leading-relaxed">
              Check RC online, online challan for car and bike, finance status,
              insurance validity, and PUC fitness — free utilities for buyers and
              owners on Reecomm.
            </p>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {tools.map((tool) => {
              const meta = TOOL_META[tool.id] || {};
              const Icon = meta.icon || tool.icon;
              return (
                <li key={tool.id}>
                  <Link
                    href={tool.href}
                    className="group relative flex flex-col justify-between p-6 rounded-2xl bg-primary/[0.03] border border-third/20 hover:border-fourth/60 hover:bg-primary/[0.06] transition-all duration-200 h-full"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="w-12 h-12 rounded-2xl bg-fourth/15 border border-fourth/25 text-fourth flex items-center justify-center shrink-0 group-hover:bg-fourth group-hover:text-white transition-all duration-200">
                          <Icon className="w-5 h-5" />
                        </span>
                        {meta.tag && (
                          <span className="px-2.5 py-1 rounded-full bg-primary/5 border border-third/20 text-[11px] font-medium text-third">
                            {meta.tag}
                          </span>
                        )}
                      </div>
                      <div className="mt-5">
                        <span className="block text-lg font-semibold text-primary group-hover:text-fourth transition-colors mb-1.5">
                          {tool.title}
                        </span>
                        <span className="block text-xs text-third leading-relaxed">
                          {tool.desc}
                        </span>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-third/15 flex items-center justify-between text-xs font-semibold text-third group-hover:text-fourth transition-colors">
                      <span>Check Now</span>
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>


        </main>
        <FooterLink />
        <Footer />
      </div>
    </>
  );
}

VehicleToolsHubPage.fullWidth = true;
