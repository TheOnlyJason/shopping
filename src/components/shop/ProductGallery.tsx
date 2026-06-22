"use client";

import Image from "next/image";
import { useState } from "react";

export function ProductGallery({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const gallery = images.length ? images : [];
  const [active, setActive] = useState(0);

  if (gallery.length === 0) {
    return <div className="aspect-4/5 w-full bg-canvas" />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-4/5 w-full overflow-hidden bg-canvas">
        <Image
          key={gallery[active]}
          src={gallery[active]}
          alt={title}
          fill
          priority
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="animate-fade-up object-cover"
        />
      </div>
      {gallery.length > 1 && (
        <div className="grid grid-cols-5 gap-3">
          {gallery.map((src, i) => (
            <button
              key={src}
              onClick={() => setActive(i)}
              className={`relative aspect-square overflow-hidden bg-canvas transition-opacity ${
                i === active ? "ring-1 ring-ink" : "opacity-60 hover:opacity-100"
              }`}
              aria-label={`View image ${i + 1}`}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="120px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
