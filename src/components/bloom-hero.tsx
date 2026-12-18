"use client";

import Image from "next/image";
import { useState } from "react";

const frames = [
  { image: 9, alt: "Model wearing floral diamond earrings" },
  { image: 3, alt: "Floral diamond bracelet and earrings" },
  { image: 9, alt: "Floral diamond earrings and rings" },
  { image: 2, alt: "Diamond floral earrings in a soft portrait" },
];

export function BloomHero() {
  const [active, setActive] = useState(0);
  const move = (amount: number) => setActive((current) => (current + amount + frames.length) % frames.length);
  const frame = frames[active];

  return <section className="bloom-hero" aria-labelledby="bloom-title">
    <div className="bloom-hero-copy" data-enter>
      <p className="bloom-kicker">LOOKBOOK</p>
      <h1 id="bloom-title">BLOOM</h1>
      <h2>Elegance in Every Moment</h2>
      <p className="bloom-hero-description">A curated visual journey through our latest collection, where timeless beauty meets modern grace.</p>
      <span className="bloom-hero-rule" aria-hidden="true" />
      <div className="bloom-hero-controls">
        <span>{String(active + 1).padStart(2, "0")} <i>/</i> {String(frames.length).padStart(2, "0")}</span>
        <div>
          <button type="button" onClick={() => move(-1)} aria-label="Previous Bloom photograph">‹</button>
          <button type="button" onClick={() => move(1)} aria-label="Next Bloom photograph">›</button>
        </div>
      </div>
    </div>
    <div className="bloom-hero-image" key={frame.image}>
      <Image src={`/assets/lookbook/bloom/image-${frame.image}.png`} alt={frame.alt} fill priority sizes="(max-width: 700px) 100vw, 66vw" />
    </div>
  </section>;
}
