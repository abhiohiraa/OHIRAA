export type CollectionPageType = "main" | "subcategory" | "curated";

export type CollectionContentStatus = "draft" | "published";

export type CollectionSectionType =
  | "about"
  | "styles"
  | "buying_guide"
  | "care"
  | "custom";

export type CollectionStyleLink = {
  id: string;
  label: string;
  description: string;
  href: string;
};

export type CollectionContentSection = {
  id: string;
  type: CollectionSectionType;
  heading: string;
  bodyHtml: string;
  enabled: boolean;
  order: number;
  styles?: CollectionStyleLink[];
};

export type CollectionFaqItem = {
  id: string;
  question: string;
  answer: string;
  enabled: boolean;
  order: number;
};

export type KnownCollectionRef = {
  slug: string;
  routePath: string;
  title: string;
  pageType: CollectionPageType;
  parentCategory?: string;
  image: string;
  imageAlt: string;
  defaultSeoTitle: string;
  defaultMetaDescription: string;
};

export type CollectionSeoRecord = {
  id: string;
  slug: string;
  routePath: string;
  pageType: CollectionPageType;
  title: string;
  thumbnailUrl: string;
  shortDescription: string;
  seoContent: string;
  contentSections: CollectionContentSection[];
  faqItems: CollectionFaqItem[];
  relatedCollectionIds: string[];
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  ogImageUrl: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
  contentEnabled: boolean;
  contentStatus: CollectionContentStatus;
  readMoreEnabled: boolean;
  publishedAt: string | null;
  updatedAt: string | null;
  /** True when the row exists in Supabase `public.collections`. */
  persisted?: boolean;
};

export type PublicCollectionSeoPayload = {
  slug: string;
  routePath: string;
  pageType: CollectionPageType;
  title: string;
  thumbnailUrl: string;
  shortDescription: string;
  seoContent: string;
  contentSections: CollectionContentSection[];
  faqItems: CollectionFaqItem[];
  relatedCollections: Array<{
    slug: string;
    title: string;
    href: string;
    image: string;
    imageAlt: string;
  }>;
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  ogImageUrl: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
  readMoreEnabled: boolean;
  publishedAt: string | null;
  updatedAt: string | null;
};

export type WordCountRange = {
  min: number;
  max: number;
};

export const WORD_COUNT_TARGETS: Record<CollectionPageType, WordCountRange> = {
  main: { min: 500, max: 700 },
  subcategory: { min: 300, max: 450 },
  curated: { min: 250, max: 400 },
};

export const INTRO_WORD_TARGET: WordCountRange = { min: 40, max: 60 };
export const FAQ_WORD_TARGET: WordCountRange = { min: 120, max: 200 };

export const SECTION_WORD_TARGETS: Record<CollectionSectionType, WordCountRange> = {
  about: { min: 100, max: 150 },
  styles: { min: 100, max: 150 },
  buying_guide: { min: 80, max: 120 },
  care: { min: 50, max: 80 },
  custom: { min: 60, max: 150 },
};

export const SECTION_TYPE_LABELS: Record<CollectionSectionType, string> = {
  about: "About the collection",
  styles: "Explore different styles",
  buying_guide: "How to choose",
  care: "Craftsmanship and care",
  custom: "Custom section",
};

export type ContentCompletionItem = {
  key: string;
  label: string;
  done: boolean;
};

export type ContentCompletionSummary = {
  totalWords: number;
  introWords: number;
  faqWords: number;
  target: WordCountRange;
  status: "short" | "optimal" | "long";
  percent: number;
  checklist: ContentCompletionItem[];
};
