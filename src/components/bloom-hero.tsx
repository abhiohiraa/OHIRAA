"use client";

import Image from "next/image";
import { useState } from "react";
import { lookbookCopy } from "@/lib/lookbook-collections";
import { CarouselArrow } from "@/components/carousel-arrow";

export type LookbookHeroFrame = { src: string; alt: string };

const defaultBloomFrames: LookbookHeroFrame[] = [
  { src: "/assets/lookbook/bloom/image-9.png", alt: "Model wearing floral diamond earrings" },
  { src: "/assets/lookbook/bloom/image-3.png", alt: "Floral diamond bracelet and earrings" },
  { src: "/assets/lookbook/bloom/image-10.png", alt: "Model wearing BLOOM floral diamond suite" },
  { src: "/assets/lookbook/bloom/image-2.png", alt: "Diamond floral earrings in a soft portrait" },
];

export function BloomHero({
  title = lookbookCopy.bloom.title,
  tagline = lookbookCopy.bloom.tagline,
  description = lookbookCopy.bloom.heroExcerpt,
  frames = defaultBloomFrames,
}: {
  title?: string;
  tagline?: string;
  description?: string;
  frames?: LookbookHeroFrame[];
}) {
  const [active, setActive] = useState(0);
  const move = (amount: number) => setActive((current) => (current + amount + frames.length) % frames.length);
  const frame = frames[active];
  const headingId = `${title.toLowerCase()}-title`;

  return (
    <section className="bloom-hero" aria-labelledby={headingId}>
      <div className="bloom-hero-copy" data-enter>
        <h1 id={headingId}>{title}</h1>
        <h2>{tagline}</h2>
        <p className="bloom-hero-description">{description}</p>
        <span className="bloom-hero-rule" aria-hidden="true" />
        <div className="bloom-hero-controls">
          <span>
            {String(active + 1).padStart(2, "0")} <i>/</i> {String(frames.length).padStart(2, "0")}
          </span>
          <div>
            <CarouselArrow direction="previous" onClick={() => move(-1)} aria-label={`Previous ${title} photograph`} />
            <CarouselArrow direction="next" onClick={() => move(1)} aria-label={`Next ${title} photograph`} />
          </div>
        </div>
      </div>
      <div className="bloom-hero-image" key={`${frame.src}-${active}`}>
        <Image src={frame.src} alt={frame.alt} fill priority sizes="(max-width: 700px) 100vw, 66vw" />
      </div>
    </section>
  );
}
