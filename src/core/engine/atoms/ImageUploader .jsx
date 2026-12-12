import React, { useState } from "react";
import NextImage from "next/image";
import { Image as LucideImage } from "lucide-react";import MediaPickerModal from "./MediaPickerModal";

const detectType = (key = "") => {
  const k = key.toLowerCase();

  if (k.includes("hero") || k.includes("header")) return "HERO";
  if (k.includes("mission")) return "MISSION";
  if (k.includes("vision")) return "VISION";

  return "HERO";
};

export const ImageUploader = ({
  label,
  src,
  onChange,
  fieldKey,
  sizeText = "Image",
  imageType,
  error = false,
  errorMsg = null,
}) => {
  const [open, setOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const blobUrl = URL.createObjectURL(file);
      onChange?.({ imageUrl: blobUrl, id: null, file });
    }
  };

  const type = imageType || detectType(fieldKey);
  return (
    <>
      <div className="flex flex-col gap-1 w-full h-full">
        {label && (
          <label className="text-xs font-bold uppercase text-third shrink-0">
            {label}
          </label>
        )}

        <div
          onClick={() => setOpen(true)}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`flex-1 min-h-32 border-2 border-dashed rounded-xl cursor-pointer transition relative overflow-hidden group ${
            isDragging
              ? "border-fourth bg-fourth/10"
              : "border-third/40 hover:border-primary"
          }`}
        >
          {src ? (
            <>
              <NextImage
                src={src}
                alt="Selected"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover group-hover:scale-105 transition"
              />

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                <span className="text-primary font-semibold text-sm">
                  Change Image
                </span>
              </div>
            </>
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center text-center p-4">
              <div className="mb-2 w-12 h-12 bg-primary text-secondary rounded-xl flex items-center justify-center">
                <LucideImage className="w-6 h-6" />
              </div>
              <p className="text-primary font-bold text-lg">{sizeText}</p>
              <p className="text-third text-xs">Click or drag &amp; drop image</p>
            </div>
          )}
        </div>

      </div>

      <MediaPickerModal
        open={open}
        type={type}
        onClose={() => setOpen(false)}
        onSelect={(img) => {
          // img can be a full object { imageUrl, id, ... } from library
          // or a blob URL string from upload
          if (typeof img === "string") {
            onChange({ imageUrl: img, id: null });
          } else {
            onChange({ imageUrl: img.imageUrl, id: img.id });
          }
          setOpen(false);
        }}
      />
    </>
  );
};
