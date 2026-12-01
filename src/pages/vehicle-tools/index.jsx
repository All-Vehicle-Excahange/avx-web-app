import Link from "next/link";
import Head from "next/head";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FooterLink from "@/components/layout/FooterLink";
import { VEHICLE_TOOLS_NAV } from "@/components/features/vehicleTools/VehicleToolLayout";
import { ChevronRight } from "lucide-react";

/**
 * Vehicle tools hub — SEO entry + breadcrumb target.
 * Reuses existing nav items; no change to individual tool UIs.
 */
export default function VehicleToolsHubPage() {
  const tools = VEHICLE_TOOLS_NAV.filter((t) => t.href !== "/coming-soon");

  return (
    <>
      <Head>
        <title>Vehicle Tools — RC Check, Online Challan, Insurance & More | Reecomm</title>
        <meta
          name="description"
          content="Free vehicle tools on Reecomm: check RC online, online challan for car and bike, finance hypothecation, insurance validity, and PUC fitness status."
        />
        <link
          rel="canonical"
          href="https://www.reecomm.com/vehicle-tools"
        />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content="Vehicle Tools — RC Check & Online Challan | Reecomm"
        />
        <meta
          property="og:url"
          content="https://www.reecomm.com/vehicle-tools"
        />
        <meta
          property="og:image"
          content="https://www.reecomm.com/logo/logo1.webp"
        />
      </Head>

      <div className="min-h-screen bg-transparent text-[#fffef7] flex flex-col font-secondary">
        <Navbar scrolled={true} />
        <main className="flex-1 container mx-auto px-4 pt-24 pb-16">
          <nav className="flex items-center gap-2 text-xs text-white/50 mb-6 font-medium">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-white font-semibold">Vehicle Tools</span>
          </nav>

          <h1 className="text-3xl sm:text-4xl font-semibold text-white font-primary tracking-tight mb-3">
            Vehicle Tools
          </h1>
          <p className="text-sm sm:text-base text-white/70 max-w-2xl mb-10 leading-relaxed">
            Check RC online, online challan for car and bike, finance status,
            insurance validity, and PUC fitness — free utilities for buyers and
            owners on Reecomm.
          </p>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <li key={tool.id}>
                  <Link
                    href={tool.href}
                    className="flex items-start gap-3 p-4 rounded-2xl bg-white/[0.07] border border-white/15 hover:border-white/30 hover:bg-white/10 transition-colors h-full"
                  >
                    <span className="mt-0.5 w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-white/90" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-white mb-1">
                        {tool.title}
                      </span>
                      <span className="block text-xs text-white/60 leading-relaxed">
                        {tool.desc}
                      </span>
                    </span>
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
