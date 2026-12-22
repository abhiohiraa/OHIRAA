import type { CollectionSlug } from "./collection-catalogs";

export const subcategoryRouteOverrides: Partial<Record<CollectionSlug, Record<string, string>>> = {
  rings: { "cocktail-rings": "Cocktail Rings" },
  bracelets: { "cuff-bracelet-bangles": "Cuff Bracelet / Bangles" },
  earrings: {
    "hoops-huggies-earrings": "Hoops & Huggies Earrings",
    "cocktail-statement-earrings": "Cocktail & Statement Earrings",
  },
};

export const subcategoryCatalogCategories: Record<CollectionSlug, Record<string, string>> = {
  rings: {
    "solitaire-rings": "Solitaire Rings",
    "eternity-bands": "Eternity Bands",
    "fashion-rings": "Fashion Rings",
    "toi-et-moi-rings": "Toi Et Moi Rings",
    "cocktail-rings": "Cocktail Rings",
  },
  necklaces: {
    "tennis-necklaces": "Tennis Necklaces",
    "layered-necklaces": "Layered Necklaces",
    "solitaire-pendant-necklaces": "Solitaire Pendant Necklaces",
    "initial-pendant-necklaces": "Initial Pendant Necklaces",
    "statement-necklaces": "Statement Necklaces",
    "choker-and-collar-necklaces": "Choker & Collar Necklaces",
    "pearl-necklaces": "Pearl Necklaces",
    mangalsutra: "Mangalsutra",
  },
  bracelets: {
    "tennis-bracelets": "Tennis Bracelets",
    "cuff-bracelet-bangles": "Cuff Bracelet / Bangles",
    "chain-bracelets": "Chain Bracelets",
    "charm-bracelets": "Charm Bracelets",
  },
  earrings: {
    "stud-earrings": "Stud Earrings",
    "hoops-huggies-earrings": "Hoops & Huggies Earrings",
    "drop-dangle-earrings": "Drop & Dangle Earrings",
    "cocktail-statement-earrings": "Cocktail & Statement Earrings",
  },
  "for-him": {
    rings: "Rings",
    "chains-pendants": "Chains & Pendants",
    bracelets: "Bracelets",
    watches: "Watches",
    brooches: "Brooches",
    cufflinks: "Cufflinks",
    "shirt-studs-pins": "Shirt Studs & Pins",
  },
};
