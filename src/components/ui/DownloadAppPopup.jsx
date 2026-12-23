"use client";

import dynamic from "next/dynamic";

const DownloadAppPopupModal = dynamic(() => import("./DownloadAppPopupModal"), {
  ssr: false,
});

export default function DownloadAppPopup({ isOpen, onClose }) {
  if (!isOpen) return null;
  return <DownloadAppPopupModal isOpen={isOpen} onClose={onClose} />;
}
