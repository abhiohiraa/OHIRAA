export type LookbookSlug = "bloom" | "amore" | "grace";

export type LookbookHeroFrame = { src: string; alt: string };

export const lookbookHeroFrames: Record<LookbookSlug, LookbookHeroFrame[]> = {
  bloom: [
    { src: "/assets/lookbook/bloom/image-9.png", alt: "Model wearing floral diamond earrings" },
    { src: "/assets/lookbook/bloom/image-3.png", alt: "Floral diamond bracelet and earrings" },
    { src: "/assets/lookbook/bloom/image-10.png", alt: "Model wearing BLOOM floral diamond suite" },
    { src: "/assets/lookbook/bloom/image-2.png", alt: "Diamond floral earrings in a soft portrait" },
  ],
  amore: [
    { src: "/assets/lookbook/collection/image-3.png", alt: "Two models wearing OHIRAA AMORE gold medallion necklaces and hoops" },
    { src: "/assets/products/image03-gold-ring-and-hoop-portrait.png", alt: "Portrait featuring sculpted gold ring and hoop earrings" },
    { src: "/assets/megamenu/necklaces-statement.jpg", alt: "18K gold botanical statement collar necklace" },
    { src: "/assets/megamenu/rings-toi-et-moi.jpg", alt: "18K gold Toi et Moi emerald and pear diamond ring" },
  ],
  grace: [
    { src: "/assets/lookbook/collection/image-2.png", alt: "Model in navy blazer wearing OHIRAA GRACE pear-cut diamond jewellery" },
    { src: "/assets/products/image01-gold-bracelets.png", alt: "Gold tennis and link bracelets styled on a wrist" },
    { src: "/assets/megamenu/bracelets-cuff.jpg", alt: "Sculptural twisted 18K yellow gold open cuff bangle" },
    { src: "/assets/megamenu/rings-eternity.jpg", alt: "Full-circle diamond eternity band ring" },
  ],
};

export function isLookbookSlug(value: string): value is LookbookSlug {
  return value === "bloom" || value === "amore" || value === "grace";
}

export type LookbookCollectionCopy = {
  slug: LookbookSlug;
  title: string;
  edition: string;
  tagline: string;
  heroExcerpt: string;
  showcaseDescription: string;
  storyHeading: string;
  stanzas: string[][];
  mosaicNoteOne: string[];
  mosaicNoteTwo: string[];
  href: string;
};

/**
 * Verbatim editorial copy sourced directly from `e:\OHIRA others\look book.docx`.
 * The first paragraph of each collection populates the homepage Look Book carousel;
 * the remaining paragraphs populate each collection's detailed Look Book page.
 */
export const lookbookCopy: Record<LookbookSlug, LookbookCollectionCopy> = {
  bloom: {
    slug: "bloom",
    title: "BLOOM",
    edition: "*FLORAL PAVÉ DIAMONDS",
    tagline: "Where every petal tells a story.",
    heroExcerpt:
      "Bloom is a collection which captures the essence of each individual flower petal.",
    showcaseDescription:
      "Bloom is a collection which captures the essence of each individual flower petal. It starts off with an idea of petals and light dancing in harmony and the beauty of nature in its simplicity. The jewelry collection takes inspiration from graceful flowers as well as elements which are timeless.",
    storyHeading: "THE FLORAL STORY",
    stanzas: [
      [
        "The gentle curves and sparkling diamonds in necklaces and rings have a connection with the essence of what nature seems to try to achieve in its designs and growth process. I feel the floral design elements capture that essence in some way although it may not be evident all the time.",
      ],
      [
        "It could be interpreted differently by different people. Nature creates the beauty and art makes it eternal. The gems retain the look of the flowers that bloom in their own time.",
      ],
    ],
    mosaicNoteOne: ["Nature creates", "the beauty and art", "makes it eternal."],
    mosaicNoteTwo: ["Petals and light", "dancing in", "harmony."],
    href: "/lookbook/bloom",
  },
  amore: {
    slug: "amore",
    title: "AMORE",
    edition: "*INSPIRED BY AFFECTION",
    tagline: "Where every jewel holds a little love.",
    heroExcerpt:
      "It is like jewelry takes on something special when there is love involved.",
    showcaseDescription:
      "It is like jewelry takes on something special when there is love involved. Every stone is caressed gently. A kiss or a hug is kind of contained within that one instance full of emotions.",
    storyHeading: "A STORY OF LOVE",
    stanzas: [
      [
        "Hearts unite, and the diamonds glitter. Every single glint has a story of its own, which sounds very traditional and significant. It is crafted out of true love so the emotions could stay with it forever.",
      ],
      [
        "From gentle forms to twists and turns, everything in it is about love. I believe that these memories are captured in the jewels through the experiences with the loved ones.",
      ],
      [
        "Through the art and the gleam of the jewelry, love finds the only language which it can use when talking to a heart. This part of jewelry is quite complicated to describe since love cannot be measured in words.",
      ],
    ],
    mosaicNoteOne: ["Hearts unite,", "and the diamonds", "glitter."],
    mosaicNoteTwo: ["Crafted out of", "true love,", "forever."],
    href: "/lookbook/amore",
  },
  grace: {
    slug: "grace",
    title: "GRACE",
    edition: "*TIMELESS ELEGANCE",
    tagline: "Where timeless beauty meets effortless elegance.",
    heroExcerpt:
      "Here lies incomparable grace and elegance.",
    showcaseDescription:
      "Here lies incomparable grace and elegance. The pieces of jewelry look elegant due to their simple appearance and feel light in your hands. They are elegant both visually and physically. There must be a story behind each of these pieces of jewelry. Such grace can never have any price tag.",
    storyHeading: "A STUDY IN GRACE",
    stanzas: [
      [
        "Being inspired by beauty and artistry, these pieces of jewelry seek to reach your heart. Delicate lines and brilliant diamonds help to understand what elegance is. Elegance is like beautiful memories, which are always popping up into our minds.",
      ],
      [
        "Being inspired by delicate lines and divine brilliance, GRACE helps to reveal elegance that was formed by time. Grace cannot be uttered by anyone. Grace is in elegance of these graceful items. Sometimes it is hard to recognize it.",
      ],
    ],
    mosaicNoteOne: ["Such grace can", "never have any", "price tag."],
    mosaicNoteTwo: ["Delicate lines", "and brilliant", "diamonds."],
    href: "/lookbook/grace",
  },
};

export const lookbookProductSlugs: Record<LookbookSlug, readonly string[]> = {
  bloom: [
    "marquise-petal-diamond-ring",
    "bloom-cluster-diamond-ring",
    "petal-crown-cocktail-ring",
    "celeste-marquise-trio-ring",
    "bloom-floral-diamond-necklace",
    "marquise-petal-diamond-pendant",
    "fleur-layered-diamond-necklace",
    "bloom-floral-tennis-bracelet",
    "bloom-floral-diamond-studs",
    "diamond-floral-stud-earrings",
    "marquise-cascade-drop-earrings",
    "pear-halo-drop-earrings",
    "bow-drop-earrings",
    "diamond-huggie-earrings",
  ],
  amore: [
    "toi-et-moi-duo-ring",
    "emerald-ribbed-statement-ring",
    "verve-botanical-statement-necklace",
    "lumiere-lattice-diamond-collar",
    "solstice-triple-layered-necklace",
    "noor-halo-diamond-mangalsutra",
    "gold-huggie-hoop-earrings",
    "knot-statement-earrings",
    "twisted-sculptural-gold-hoops",
  ],
  grace: [
    "eternal-solis-ring",
    "celeste-diamond-eternity-band",
    "sapphire-deco-cocktail-ring",
    "aria-diamond-tennis-necklace",
    "celeste-solitaire-pendant-necklace",
    "eternal-round-diamond-tennis-bracelet",
    "serene-twisted-gold-cuff",
    "sculpted-gold-stack-bangles",
    "solis-layered-gold-bracelet-trio",
    "teardrop-drop-earrings",
    "pearl-halo-stud-earrings",
  ],
};

export function getProductLookbookCollections(productSlug: string): string[] {
  const matches: string[] = [];
  for (const slug of ["bloom", "grace", "amore"] as const) {
    if (lookbookProductSlugs[slug].includes(productSlug)) {
      matches.push(slug.toUpperCase());
    }
  }
  return matches;
}
