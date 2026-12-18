"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

const products = [
  { name: "LAB GROWN DIAMOND PEAR CLUSTER FLORAL RING", metal: "White Gold", price: "$1,760", image: 4 },
  { name: "LAB GROWN DIAMOND PEAR CLUSTER STUD EARRINGS", metal: "White Gold", price: "$1,760", image: 13 },
  { name: "LAB GROWN DIAMOND PEAR CLUSTER FLORAL NECKLACE", metal: "White Gold", price: "$1,680", image: 6 },
  { name: "LAB GROWN DIAMOND PEAR FLORAL RING", metal: "White Gold", price: "$1,760", image: 14 },
];

export function BloomProductCarousel() {
  const track = useRef<HTMLDivElement>(null);
  const move = (direction: number) => track.current?.scrollBy({ left: direction * 260, behavior: "smooth" });

  return <section className="bloom-products" aria-labelledby="bloom-products-title">
    <div className="bloom-products-heading"><span /><h2 id="bloom-products-title">THE BLOOM COLLECTION</h2><span /></div>
    <div className="bloom-product-track-wrap"><button className="bloom-product-arrow is-previous" type="button" aria-label="Previous products" onClick={() => move(-1)}>‹</button><div className="bloom-product-track" ref={track}>{products.map((product) => <article className="bloom-product-card" key={product.name}>
      <Link href="/collections/rings" className="bloom-product-image" aria-label={`View ${product.name}`}><Image src={`/assets/lookbook/bloom/image-${product.image}.png`} alt={product.name.toLowerCase()} fill sizes="(max-width: 640px) 60vw, 20vw" /></Link>
      <h3>{product.name}</h3><p>{product.metal} <span>│</span> {product.price}</p><div className="bloom-product-dots" aria-hidden="true"><i /><i /><i /></div>
    </article>)}</div><button className="bloom-product-arrow is-next" type="button" aria-label="Next products" onClick={() => move(1)}>›</button></div>
    <Link className="bloom-shop-button" href="/collections/rings">Explore the collection <span aria-hidden="true">→</span></Link>
  </section>;
}
