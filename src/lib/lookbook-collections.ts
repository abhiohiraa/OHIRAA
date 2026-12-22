export type LookbookSlug = "bloom" | "amore" | "grace";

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
  closingCouplet: [string, string];
  href: string;
};

/**
 * Verbatim editorial copy sourced directly from `e:\OHIRA others\look book.pdf`.
 */
export const lookbookCopy: Record<LookbookSlug, LookbookCollectionCopy> = {
  bloom: {
    slug: "bloom",
    title: "BLOOM",
    edition: "*FLORAL PAVÉ DIAMONDS",
    tagline: "Where every petal tells a story.",
    heroExcerpt:
      "A whisper of petals, a dance of light, Nature's beauty, captured in brilliance bright.",
    showcaseDescription:
      "Where every petal tells a story. A whisper of petals, a dance of light, Nature's beauty, captured in brilliance bright. Turning fleeting beauty into timeless adornments.",
    storyHeading: "THE FLORAL STORY",
    stanzas: [
      [
        "A whisper of petals, a dance of light,",
        "Nature's beauty, captured in brilliance bright.",
        "Inspired by flowers that gracefully unfold,",
        "And little wonders that never grow old.",
      ],
      [
        "In delicate curves and diamonds that gleam,",
        "Each creation reflects nature's dream.",
        "From floral rings to necklaces that shine,",
        "Every detail holds a beauty divine.",
      ],
      [
        "With petal-inspired forms and intricate art,",
        "Each design carries nature's heart.",
        "A celebration of beauty, timeless and true,",
        "Of graceful beginnings and dreams anew.",
      ],
      [
        "Like flowers that blossom in their own way,",
        "Each jewel captures a beauty that stays.",
        "For nature creates, and artistry transforms,",
        "Turning fleeting beauty into timeless adornments.",
      ],
    ],
    mosaicNoteOne: ["A celebration of", "beauty, timeless", "and true."],
    mosaicNoteTwo: ["Each design", "carries", "nature's heart."],
    closingCouplet: [
      "For nature creates, and artistry transforms,",
      "Turning fleeting beauty into timeless adornments.",
    ],
    href: "/lookbook/bloom",
  },
  amore: {
    slug: "amore",
    title: "AMORE",
    edition: "*INSPIRED BY AFFECTION",
    tagline: "Where every jewel holds a little love.",
    heroExcerpt:
      "A whisper of love, a tender embrace, A thousand emotions in one delicate trace.",
    showcaseDescription:
      "Where every jewel holds a little love. A whisper of love, a tender embrace, A thousand emotions in one delicate trace. Where two hearts intertwine and diamonds shine.",
    storyHeading: "A STORY OF LOVE",
    stanzas: [
      [
        "A whisper of love, a tender embrace,",
        "A thousand emotions in one delicate trace.",
        "Where two hearts intertwine and diamonds shine,",
        "Each sparkle tells a story, timeless and divine.",
      ],
      [
        "Inspired by affection, created to adore,",
        "Each piece holds a feeling, forever and more.",
        "From graceful hearts to curves that entwine,",
        "Every detail reflects a love so fine.",
      ],
      [
        "Like memories cherished and moments held dear,",
        "Each creation keeps the ones we love near.",
        "Through delicate artistry and brilliance that glow,",
        "A beautiful language only the heart can know.",
      ],
    ],
    mosaicNoteOne: ["Where two hearts", "intertwine and", "diamonds shine."],
    mosaicNoteTwo: ["Created", "to adore,", "forever and more."],
    closingCouplet: [
      "For love is not measured by words we express,",
      "But by the little things that mean the most.",
    ],
    href: "/lookbook/amore",
  },
  grace: {
    slug: "grace",
    title: "GRACE",
    edition: "*TIMELESS ELEGANCE",
    tagline: "Where timeless beauty meets effortless elegance.",
    heroExcerpt:
      "A whisper of elegance, a touch of light, A beauty that shines beyond time and sight.",
    showcaseDescription:
      "Where timeless beauty meets effortless elegance. A whisper of elegance, a touch of light, A beauty that shines beyond time and sight. Subtle and refined in every detail.",
    storyHeading: "A STUDY IN GRACE",
    stanzas: [
      [
        "A whisper of elegance, a touch of light,",
        "A beauty that shines beyond time and sight.",
        "In every detail, a story unfolds,",
        "A timeless charm more precious than gold.",
      ],
      [
        "Inspired by beauty, refined by art,",
        "Each creation is crafted to capture the heart.",
        "From graceful silhouettes to diamonds that gleam,",
        "Every design reflects an elegant dream.",
      ],
      [
        "Like moments that linger and memories that stay,",
        "True elegance never fades away.",
        "In delicate forms and brilliance divine,",
        "GRACE celebrates beauty through the passage of time.",
      ],
    ],
    mosaicNoteOne: ["A timeless charm", "more precious", "than gold."],
    mosaicNoteTwo: ["True elegance", "never fades", "away."],
    closingCouplet: [
      "For true grace is never loud or defined,",
      "It lives in the details, subtle and refined.",
    ],
    href: "/lookbook/grace",
  },
};
