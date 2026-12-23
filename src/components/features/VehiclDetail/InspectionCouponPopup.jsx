"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, Copy, Check, Calendar } from "lucide-react";
import toast from "react-hot-toast";

// coupon comes from your backend: { code, discountAmount, expiryDate }
export default function InspectionCouponPopup({ isOpen, onClose, coupon }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Close the box again for every new popup or new code
  useEffect(() => {
    setOpen(false);
    setCopied(false);
  }, [isOpen, coupon?.code]);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  if (!isOpen || !coupon?.code || typeof document === "undefined") return null;

  const expiry = coupon.expiryDate
    ? new Date(coupon.expiryDate).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    : null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      toast.success("Coupon code copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy code");
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/85 backdrop-blur-md overflow-hidden p-4"
    >
      {/* Full Christmas gift background (mobile & desktop) */}
      <img
        src="/images/christmas/christmas-assets/gift-bg-mobile.webp"
        alt=""
        className="pointer-events-none fixed inset-0 w-full h-full object-cover sm:hidden"
      />
      <img
        src="/images/christmas/christmas-assets/gift-bg.webp"
        alt=""
        className="pointer-events-none fixed inset-0 hidden w-full h-full object-fill sm:block"
      />

      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        className="fixed top-5 right-5 z-20 p-2 rounded-full bg-white text-black shadow-lg hover:scale-105 transition-transform cursor-pointer"
        aria-label="Close"
      >
        <X size={20} />
      </button>

      <div
        className="relative z-10 w-full max-w-md flex flex-col items-center text-center text-white space-y-2 sm:space-y-4 mt-28 sm:mt-24"
        onClick={(e) => e.stopPropagation()}
      >
        {open && (
          <h3 className="text-xl sm:text-3xl font-extrabold text-amber-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
            Inspection discount unlocked!
          </h3>
        )}

        <div className="relative mx-auto h-80 w-72 max-w-full scale-[0.82] sm:scale-100 origin-center -my-4 sm:my-0">
          {open && <div className="gc-rays" />}

          {/* dark inside of the box */}
          <div className="absolute bottom-32 left-8 right-8 h-5 rounded-[50%] bg-[#450a0a]" />

          {/* ticket: hidden inside, rises on open */}
          <div className={`gc-ticket ${open ? "gc-up" : ""}`} aria-hidden={!open}>
            <div className="text-3xl font-extrabold text-red-700">
              ₹{Number(coupon.discountAmount || 0).toLocaleString("en-IN")} OFF
            </div>
            <div className="my-2 border-t-2 border-dashed border-amber-500" />
            <div className="font-mono text-base font-bold tracking-wider text-black break-all">
              {coupon.code}
            </div>
            <button type="button" onClick={handleCopy} disabled={!open}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-1.5 text-xs font-semibold text-white cursor-pointer">
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          {/* box front covers the bottom of the ticket */}
          <button type="button" onClick={() => setOpen(true)} disabled={open}
            aria-label="Open gift box"
            className={`absolute bottom-0 left-8 right-8 z-10 h-[8.5rem] cursor-pointer ${open ? "" : "gc-shake"}`}>
            <span className="gc-box" />
            <span className="gc-ribbon" />
            <span className={`gc-lid ${open ? "gc-fly" : ""}`}>
              <span className="gc-ribbon" />
              <span className="gc-bow ml-[calc(50%-2.75rem)] -rotate-[20deg]" />
              <span className="gc-bow ml-[50%] rotate-[20deg]" />
            </span>
          </button>
        </div>

        {open && (
          <p className="text-sm font-medium text-white/95 bg-black/50 backdrop-blur-sm px-4 py-1.5 rounded-full">
            {expiry ? `Valid until ${expiry}` : "Use this code when booking."}
          </p>
        )}
        {open && (
          <button
            type="button"
            onClick={() => {
              onClose?.();
              window.dispatchEvent(
                new CustomEvent("open-inspection-modal", {
                  detail: {
                    code: coupon?.code || "",
                    discountAmount: Number(coupon?.discountAmount || 0),
                  },
                })
              );
            }}
            className="w-full rounded-xl bg-fourth hover:bg-fourth/90 text-white py-3 text-sm font-bold cursor-pointer transition-colors"
          >
            Get This Offer
          </button>
        )}
      </div>
      <style>{`
        .gc-box, .gc-lid, .gc-ribbon, .gc-bow { position: absolute; display: block; }
        .gc-box { inset: 0; border-radius: 0 0 18px 18px; background: radial-gradient(#fbbf24 2.5px, transparent 3px) 0 0 / 28px 28px, linear-gradient(#dc2626, #7f1d1d); }
        .gc-ribbon { top: 0; bottom: 0; left: calc(50% - 14px); width: 28px; background: linear-gradient(90deg, #b45309, #fde68a, #b45309); }
        .gc-lid { top: -22px; left: -12px; right: -12px; height: 34px; border-radius: 10px; background: linear-gradient(#ef4444, #b91c1c); box-shadow: 0 6px 10px rgba(0,0,0,.4); transition: transform .7s cubic-bezier(.3,1.4,.5,1), opacity .5s .3s; }
        .gc-bow { top: -26px; width: 44px; height: 28px; border: 7px solid #fbbf24; border-radius: 50%; }
        .gc-fly { transform: translate(90px, -210px) rotate(40deg); opacity: 0; }
        .gc-ticket { position: absolute; left: 3rem; right: 3rem; bottom: .75rem; padding: 14px 10px; border-radius: 16px; background: #fff7e6; visibility: hidden; transition: transform .8s cubic-bezier(.3,1.3,.5,1) .35s, visibility 0s .35s; }
        .gc-up { visibility: visible; transform: translateY(-8.25rem); }
        .gc-rays { position: absolute; inset: 0; border-radius: 50%; background: repeating-conic-gradient(rgba(251,191,36,.22) 0 10deg, transparent 10deg 25deg); -webkit-mask: radial-gradient(#000, transparent 70%); mask: radial-gradient(#000, transparent 70%); animation: gcSpin 14s linear infinite; }
        .gc-shake { animation: gcShake 1.8s ease-in-out infinite; }
        @keyframes gcSpin { to { transform: rotate(360deg); } }
        @keyframes gcShake { 0%, 60%, 100% { transform: rotate(0); } 70%, 90% { transform: rotate(-4deg); } 80% { transform: rotate(4deg); } }
        @media (prefers-reduced-motion: reduce) { .gc-rays, .gc-shake { animation: none; } .gc-lid, .gc-ticket { transition: none; } }
      `}</style>
    </div>,
    document.body
  );
}
