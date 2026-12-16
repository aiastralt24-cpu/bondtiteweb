"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductGalleryImage } from "@/lib/types";

export function ProductGallery({ images, name }: { images: ProductGalleryImage[]; name: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = images[activeIndex];

  return <div className="product-gallery">
    <div className="product-gallery__main">
      <Image key={active.src} src={active.src} alt={active.alt} fill priority unoptimized={active.src.startsWith("http")} sizes="(max-width: 700px) 90vw, 40vw" />
      <span className="product-gallery__caption">{name} · {active.label}</span>
    </div>
    <div className="product-gallery__thumbs" role="group" aria-label={`${name} product images`}>
      {images.map((image, index) => <button key={image.src} type="button" aria-label={`Show ${image.label}`} aria-pressed={index === activeIndex} onClick={() => setActiveIndex(index)}>
        <Image src={image.src} alt="" fill unoptimized={image.src.startsWith("http")} sizes="(max-width: 700px) 28vw, 12vw" />
      </button>)}
    </div>
  </div>;
}
