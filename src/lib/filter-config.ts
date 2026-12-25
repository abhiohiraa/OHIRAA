import type { CollectionProduct, CollectionSlug } from "./collection-catalogs";
import type { ProductAttributeKey } from "./product-attributes";

export type FilterDataType = "enum" | "price_range" | "weight_range";

export type FilterAttributeRecord = {
  key: string;
  label: string;
  dataType: FilterDataType;
  productSpecKey: ProductAttributeKey | "price" | null;
};

export type FilterOptionConfig = {
  value: string;
  label: string;
  displayOrder: number;
  min?: number;
  max?: number;
};

export type ScopedFilterAssignment = {
  attributeKey: string;
  displayOrder: number;
  options: FilterOptionConfig[];
};

export type ResolvedFilterGroup = {
  key: string;
  title: string;
  dataType: FilterDataType;
  productSpecKey: ProductAttributeKey | "price" | null;
  options: FilterOptionConfig[];
  isInherited: boolean;
  source: "category" | "subcategory";
  displayOrder: number;
};

export type CoreFilterCategorySlug = "rings" | "earrings" | "necklaces" | "bracelets";

/**
 * Master attribute registry extracted from "Filter Attribute.xlsx".
 * Mirrors the relational `filter_attributes` table.
 */
export const FILTER_ATTRIBUTES: Record<string, FilterAttributeRecord> = {
  "metalColor": {
    "key": "metalColor",
    "label": "Metal Color",
    "dataType": "enum",
    "productSpecKey": "metal_color"
  },
  "metalPurity": {
    "key": "metalPurity",
    "label": "Metal Purity",
    "dataType": "enum",
    "productSpecKey": "metal_purity"
  },
  "diamondShape": {
    "key": "diamondShape",
    "label": "Diamond Shape",
    "dataType": "enum",
    "productSpecKey": "diamond_shape"
  },
  "diamondColor": {
    "key": "diamondColor",
    "label": "Diamond Color",
    "dataType": "enum",
    "productSpecKey": "diamond_color"
  },
  "fancyDiamondColor": {
    "key": "fancyDiamondColor",
    "label": "Fancy Diamond Color",
    "dataType": "enum",
    "productSpecKey": null
  },
  "diamondClarity": {
    "key": "diamondClarity",
    "label": "Diamond Clarity",
    "dataType": "enum",
    "productSpecKey": "diamond_clarity"
  },
  "totalDiamondWeight": {
    "key": "totalDiamondWeight",
    "label": "Total Diamond Weight",
    "dataType": "weight_range",
    "productSpecKey": "total_diamond_weight"
  },
  "ringStyle": {
    "key": "ringStyle",
    "label": "Ring Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "ringSize": {
    "key": "ringSize",
    "label": "Ring Size",
    "dataType": "enum",
    "productSpecKey": "ring_size"
  },
  "price": {
    "key": "price",
    "label": "Price",
    "dataType": "price_range",
    "productSpecKey": "price"
  },
  "colorIntensity": {
    "key": "colorIntensity",
    "label": "Color Intensity",
    "dataType": "enum",
    "productSpecKey": null
  },
  "gemstoneType": {
    "key": "gemstoneType",
    "label": "Gemstone Type",
    "dataType": "enum",
    "productSpecKey": null
  },
  "gemstoneShape": {
    "key": "gemstoneShape",
    "label": "Gemstone Shape",
    "dataType": "enum",
    "productSpecKey": null
  },
  "gemstoneWeight": {
    "key": "gemstoneWeight",
    "label": "Gemstone Weight",
    "dataType": "weight_range",
    "productSpecKey": null
  },
  "stoneSetting": {
    "key": "stoneSetting",
    "label": "Stone Setting",
    "dataType": "enum",
    "productSpecKey": "stone_setting"
  },
  "solitaireStyle": {
    "key": "solitaireStyle",
    "label": "Solitaire Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "centerStoneWeight": {
    "key": "centerStoneWeight",
    "label": "Center Stone Weight",
    "dataType": "weight_range",
    "productSpecKey": "center_stone_weight"
  },
  "sideStones": {
    "key": "sideStones",
    "label": "Side Stones",
    "dataType": "enum",
    "productSpecKey": null
  },
  "prongStyle": {
    "key": "prongStyle",
    "label": "Prong Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "eternityType": {
    "key": "eternityType",
    "label": "Eternity Type",
    "dataType": "enum",
    "productSpecKey": null
  },
  "diamondArrangement": {
    "key": "diamondArrangement",
    "label": "Diamond Arrangement",
    "dataType": "enum",
    "productSpecKey": null
  },
  "bandStyle": {
    "key": "bandStyle",
    "label": "Band Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "diamondCoverage": {
    "key": "diamondCoverage",
    "label": "Diamond Coverage",
    "dataType": "enum",
    "productSpecKey": null
  },
  "bandWidth": {
    "key": "bandWidth",
    "label": "Band Width",
    "dataType": "enum",
    "productSpecKey": null
  },
  "fashionRingStyle": {
    "key": "fashionRingStyle",
    "label": "Fashion Ring Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "designType": {
    "key": "designType",
    "label": "Design Type",
    "dataType": "enum",
    "productSpecKey": null
  },
  "stoneCombination": {
    "key": "stoneCombination",
    "label": "Stone Combination",
    "dataType": "enum",
    "productSpecKey": null
  },
  "stoneArrangement": {
    "key": "stoneArrangement",
    "label": "Stone Arrangement",
    "dataType": "enum",
    "productSpecKey": null
  },
  "stoneSizeCombination": {
    "key": "stoneSizeCombination",
    "label": "Stone Size Combination",
    "dataType": "enum",
    "productSpecKey": null
  },
  "cocktailRingStyle": {
    "key": "cocktailRingStyle",
    "label": "Cocktail Ring Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "centerStoneType": {
    "key": "centerStoneType",
    "label": "Center Stone Type",
    "dataType": "enum",
    "productSpecKey": null
  },
  "earringStyle": {
    "key": "earringStyle",
    "label": "Earring Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "studEarringStyle": {
    "key": "studEarringStyle",
    "label": "Stud Earring Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "studShape": {
    "key": "studShape",
    "label": "Stud Shape",
    "dataType": "enum",
    "productSpecKey": null
  },
  "backingType": {
    "key": "backingType",
    "label": "Backing Type",
    "dataType": "enum",
    "productSpecKey": null
  },
  "hoopStyle": {
    "key": "hoopStyle",
    "label": "Hoop Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "hoopShape": {
    "key": "hoopShape",
    "label": "Hoop Shape",
    "dataType": "enum",
    "productSpecKey": null
  },
  "hoopDiameter": {
    "key": "hoopDiameter",
    "label": "Hoop Diameter",
    "dataType": "enum",
    "productSpecKey": null
  },
  "dropEarringStyle": {
    "key": "dropEarringStyle",
    "label": "Drop Earring Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "dropDesign": {
    "key": "dropDesign",
    "label": "Drop Design",
    "dataType": "enum",
    "productSpecKey": null
  },
  "dropShape": {
    "key": "dropShape",
    "label": "Drop Shape",
    "dataType": "enum",
    "productSpecKey": null
  },
  "earringLength": {
    "key": "earringLength",
    "label": "Earring Length",
    "dataType": "enum",
    "productSpecKey": "earrings_length"
  },
  "statementEarringStyle": {
    "key": "statementEarringStyle",
    "label": "Statement Earring Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "designTheme": {
    "key": "designTheme",
    "label": "Design Theme",
    "dataType": "enum",
    "productSpecKey": null
  },
  "necklaceStyle": {
    "key": "necklaceStyle",
    "label": "Necklace Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "necklaceLength": {
    "key": "necklaceLength",
    "label": "Necklace Length",
    "dataType": "enum",
    "productSpecKey": "necklace_length"
  },
  "tennisNecklaceStyle": {
    "key": "tennisNecklaceStyle",
    "label": "Tennis Necklace Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "diamondShapePattern": {
    "key": "diamondShapePattern",
    "label": "Diamond Shape Pattern",
    "dataType": "enum",
    "productSpecKey": null
  },
  "layerStyle": {
    "key": "layerStyle",
    "label": "Layer Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "pendantStyle": {
    "key": "pendantStyle",
    "label": "Pendant Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "pendantShape": {
    "key": "pendantShape",
    "label": "Pendant Shape",
    "dataType": "enum",
    "productSpecKey": null
  },
  "pendantOrientation": {
    "key": "pendantOrientation",
    "label": "Pendant Orientation",
    "dataType": "enum",
    "productSpecKey": null
  },
  "pendantSetting": {
    "key": "pendantSetting",
    "label": "Pendant Setting",
    "dataType": "enum",
    "productSpecKey": null
  },
  "pendantDesign": {
    "key": "pendantDesign",
    "label": "Pendant Design",
    "dataType": "enum",
    "productSpecKey": null
  },
  "chainStyle": {
    "key": "chainStyle",
    "label": "Chain Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "chainThickness": {
    "key": "chainThickness",
    "label": "Chain Thickness",
    "dataType": "enum",
    "productSpecKey": null
  },
  "pendantBailStyle": {
    "key": "pendantBailStyle",
    "label": "Pendant Bail Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "initialStyle": {
    "key": "initialStyle",
    "label": "Initial Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "personalisationType": {
    "key": "personalisationType",
    "label": "Personalisation Type",
    "dataType": "enum",
    "productSpecKey": null
  },
  "designStyle": {
    "key": "designStyle",
    "label": "Design Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "flexibility": {
    "key": "flexibility",
    "label": "Flexibility",
    "dataType": "enum",
    "productSpecKey": null
  },
  "pearlType": {
    "key": "pearlType",
    "label": "Pearl Type",
    "dataType": "enum",
    "productSpecKey": null
  },
  "pearlShape": {
    "key": "pearlShape",
    "label": "Pearl Shape",
    "dataType": "enum",
    "productSpecKey": null
  },
  "pearlColor": {
    "key": "pearlColor",
    "label": "Pearl Color",
    "dataType": "enum",
    "productSpecKey": null
  },
  "mangalsutraStyle": {
    "key": "mangalsutraStyle",
    "label": "Mangalsutra Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "chainDesign": {
    "key": "chainDesign",
    "label": "Chain Design",
    "dataType": "enum",
    "productSpecKey": null
  },
  "braceletStyle": {
    "key": "braceletStyle",
    "label": "Bracelet Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "braceletLength": {
    "key": "braceletLength",
    "label": "Bracelet Length",
    "dataType": "enum",
    "productSpecKey": "bracelet_length"
  },
  "tennisBraceletStyle": {
    "key": "tennisBraceletStyle",
    "label": "Tennis Bracelet Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "cuffBraceletStyle": {
    "key": "cuffBraceletStyle",
    "label": "Cuff & Bangle Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "braceletShape": {
    "key": "braceletShape",
    "label": "Bracelet Shape",
    "dataType": "enum",
    "productSpecKey": null
  },
  "braceletDesign": {
    "key": "braceletDesign",
    "label": "Bracelet Design",
    "dataType": "enum",
    "productSpecKey": null
  },
  "charmBraceletStyle": {
    "key": "charmBraceletStyle",
    "label": "Charm Bracelet Style",
    "dataType": "enum",
    "productSpecKey": null
  },
  "charmType": {
    "key": "charmType",
    "label": "Charm Type",
    "dataType": "enum",
    "productSpecKey": null
  },
  "charmArrangement": {
    "key": "charmArrangement",
    "label": "Charm Arrangement",
    "dataType": "enum",
    "productSpecKey": null
  },
  "charmDesign": {
    "key": "charmDesign",
    "label": "Charm Design",
    "dataType": "enum",
    "productSpecKey": null
  }
};

/**
 * Parent category filter assignments (mirrors `category_filter_attributes`).
 * Subcategories inherit these dynamically — never duplicated in child configs.
 */
export const CATEGORY_FILTER_ASSIGNMENTS: Record<CoreFilterCategorySlug, ScopedFilterAssignment[]> = {
  "rings": [
    {
      "attributeKey": "metalColor",
      "displayOrder": 10,
      "options": [
        {
          "value": "rose-gold",
          "label": "Rose Gold",
          "displayOrder": 10
        },
        {
          "value": "white-gold",
          "label": "White Gold",
          "displayOrder": 20
        },
        {
          "value": "yellow-gold",
          "label": "Yellow Gold",
          "displayOrder": 30
        }
      ]
    },
    {
      "attributeKey": "metalPurity",
      "displayOrder": 20,
      "options": [
        {
          "value": "9k",
          "label": "9K",
          "displayOrder": 10
        },
        {
          "value": "10k",
          "label": "10K",
          "displayOrder": 20
        },
        {
          "value": "14k",
          "label": "14K",
          "displayOrder": 30
        },
        {
          "value": "18k",
          "label": "18K",
          "displayOrder": 40
        }
      ]
    },
    {
      "attributeKey": "diamondShape",
      "displayOrder": 30,
      "options": [
        {
          "value": "round",
          "label": "Round",
          "displayOrder": 10
        },
        {
          "value": "pear",
          "label": "Pear",
          "displayOrder": 20
        },
        {
          "value": "princess",
          "label": "Princess",
          "displayOrder": 30
        },
        {
          "value": "emerald",
          "label": "Emerald",
          "displayOrder": 40
        },
        {
          "value": "radiant",
          "label": "Radiant",
          "displayOrder": 50
        },
        {
          "value": "heart",
          "label": "Heart",
          "displayOrder": 60
        },
        {
          "value": "marquise",
          "label": "Marquise",
          "displayOrder": 70
        },
        {
          "value": "cushion",
          "label": "Cushion",
          "displayOrder": 80
        },
        {
          "value": "baguette",
          "label": "Baguette",
          "displayOrder": 90
        }
      ]
    },
    {
      "attributeKey": "diamondColor",
      "displayOrder": 40,
      "options": [
        {
          "value": "d",
          "label": "D",
          "displayOrder": 10
        },
        {
          "value": "e",
          "label": "E",
          "displayOrder": 20
        },
        {
          "value": "f",
          "label": "F",
          "displayOrder": 30
        },
        {
          "value": "g",
          "label": "G",
          "displayOrder": 40
        }
      ]
    },
    {
      "attributeKey": "fancyDiamondColor",
      "displayOrder": 50,
      "options": [
        {
          "value": "yellow",
          "label": "Yellow",
          "displayOrder": 10
        },
        {
          "value": "pink",
          "label": "Pink",
          "displayOrder": 20
        },
        {
          "value": "blue",
          "label": "Blue",
          "displayOrder": 30
        },
        {
          "value": "green",
          "label": "Green",
          "displayOrder": 40
        },
        {
          "value": "champagne",
          "label": "Champagne",
          "displayOrder": 50
        },
        {
          "value": "brown",
          "label": "Brown",
          "displayOrder": 60
        },
        {
          "value": "black",
          "label": "Black",
          "displayOrder": 70
        }
      ]
    },
    {
      "attributeKey": "diamondClarity",
      "displayOrder": 60,
      "options": [
        {
          "value": "vvs",
          "label": "VVS",
          "displayOrder": 10
        },
        {
          "value": "vs",
          "label": "VS",
          "displayOrder": 20
        }
      ]
    },
    {
      "attributeKey": "totalDiamondWeight",
      "displayOrder": 70,
      "options": [
        {
          "value": "0-50-ct-0-74-ct",
          "label": "0.50 CT – 0.74 CT",
          "displayOrder": 10,
          "min": 0.5,
          "max": 0.74
        },
        {
          "value": "0-75-ct-0-99-ct",
          "label": "0.75 CT – 0.99 CT",
          "displayOrder": 20,
          "min": 0.75,
          "max": 0.99
        },
        {
          "value": "1-00-ct-1-49-ct",
          "label": "1.00 CT – 1.49 CT",
          "displayOrder": 30,
          "min": 1.0,
          "max": 1.49
        },
        {
          "value": "1-50-ct-1-99-ct",
          "label": "1.50 CT – 1.99 CT",
          "displayOrder": 40,
          "min": 1.5,
          "max": 1.99
        },
        {
          "value": "2-00-ct-2-49-ct",
          "label": "2.00 CT – 2.49 CT",
          "displayOrder": 50,
          "min": 2.0,
          "max": 2.49
        },
        {
          "value": "2-50-ct-2-99-ct",
          "label": "2.50 CT – 2.99 CT",
          "displayOrder": 60,
          "min": 2.5,
          "max": 2.99
        },
        {
          "value": "3-00-ct-3-99-ct",
          "label": "3.00 CT – 3.99 CT",
          "displayOrder": 70,
          "min": 3.0,
          "max": 3.99
        },
        {
          "value": "4-00-ct-and-above",
          "label": "4.00 CT & Above",
          "displayOrder": 80,
          "min": 4.0
        }
      ]
    },
    {
      "attributeKey": "ringStyle",
      "displayOrder": 80,
      "options": [
        {
          "value": "solitaire",
          "label": "Solitaire",
          "displayOrder": 10
        },
        {
          "value": "eternity",
          "label": "Eternity",
          "displayOrder": 20
        },
        {
          "value": "fashion",
          "label": "Fashion",
          "displayOrder": 30
        },
        {
          "value": "toi-et-moi",
          "label": "Toi et Moi",
          "displayOrder": 40
        },
        {
          "value": "cocktail",
          "label": "Cocktail",
          "displayOrder": 50
        }
      ]
    },
    {
      "attributeKey": "ringSize",
      "displayOrder": 90,
      "options": [
        {
          "value": "us-5",
          "label": "US 5",
          "displayOrder": 10
        },
        {
          "value": "us-5-5",
          "label": "US 5.5",
          "displayOrder": 20
        },
        {
          "value": "us-6",
          "label": "US 6",
          "displayOrder": 30
        },
        {
          "value": "us-6-5",
          "label": "US 6.5",
          "displayOrder": 40
        },
        {
          "value": "us-7",
          "label": "US 7",
          "displayOrder": 50
        },
        {
          "value": "us-7-5",
          "label": "US 7.5",
          "displayOrder": 60
        },
        {
          "value": "us-8",
          "label": "US 8",
          "displayOrder": 70
        },
        {
          "value": "us-8-5",
          "label": "US 8.5",
          "displayOrder": 80
        }
      ]
    },
    {
      "attributeKey": "price",
      "displayOrder": 100,
      "options": [
        {
          "value": "under-500",
          "label": "Under $500",
          "displayOrder": 10,
          "max": 499.99
        },
        {
          "value": "500-999",
          "label": "$500 – $999",
          "displayOrder": 20,
          "min": 500.0,
          "max": 999.99
        },
        {
          "value": "1000-1499",
          "label": "$1,000 – $1,499",
          "displayOrder": 30,
          "min": 1000.0,
          "max": 1499.99
        },
        {
          "value": "1500-1999",
          "label": "$1,500 – $1,999",
          "displayOrder": 40,
          "min": 1500.0,
          "max": 1999.99
        },
        {
          "value": "2000-2999",
          "label": "$2,000 – $2,999",
          "displayOrder": 50,
          "min": 2000.0,
          "max": 2999.99
        },
        {
          "value": "3000-3999",
          "label": "$3,000 – $3,999",
          "displayOrder": 60,
          "min": 3000.0,
          "max": 3999.99
        },
        {
          "value": "4000-4999",
          "label": "$4,000 – $4,999",
          "displayOrder": 70,
          "min": 4000.0,
          "max": 4999.99
        },
        {
          "value": "5000-and-above",
          "label": "$5,000 & Above",
          "displayOrder": 80,
          "min": 5000.0
        }
      ]
    },
    {
      "attributeKey": "colorIntensity",
      "displayOrder": 110,
      "options": [
        {
          "value": "fancy-light",
          "label": "Fancy Light",
          "displayOrder": 10
        },
        {
          "value": "fancy",
          "label": "Fancy",
          "displayOrder": 20
        },
        {
          "value": "fancy-intense",
          "label": "Fancy Intense",
          "displayOrder": 30
        },
        {
          "value": "fancy-vivid",
          "label": "Fancy Vivid",
          "displayOrder": 40
        },
        {
          "value": "fancy-deep",
          "label": "Fancy Deep",
          "displayOrder": 50
        },
        {
          "value": "fancy-dark",
          "label": "Fancy Dark",
          "displayOrder": 60
        }
      ]
    },
    {
      "attributeKey": "gemstoneType",
      "displayOrder": 120,
      "options": [
        {
          "value": "sapphire",
          "label": "Sapphire",
          "displayOrder": 10
        },
        {
          "value": "ruby",
          "label": "Ruby",
          "displayOrder": 20
        },
        {
          "value": "emerald",
          "label": "Emerald",
          "displayOrder": 30
        },
        {
          "value": "amethyst",
          "label": "Amethyst",
          "displayOrder": 40
        },
        {
          "value": "aquamarine",
          "label": "Aquamarine",
          "displayOrder": 50
        },
        {
          "value": "morganite",
          "label": "Morganite",
          "displayOrder": 60
        },
        {
          "value": "tanzanite",
          "label": "Tanzanite",
          "displayOrder": 70
        },
        {
          "value": "topaz",
          "label": "Topaz",
          "displayOrder": 80
        },
        {
          "value": "garnet",
          "label": "Garnet",
          "displayOrder": 90
        },
        {
          "value": "peridot",
          "label": "Peridot",
          "displayOrder": 100
        }
      ]
    },
    {
      "attributeKey": "gemstoneShape",
      "displayOrder": 130,
      "options": [
        {
          "value": "round",
          "label": "Round",
          "displayOrder": 10
        },
        {
          "value": "oval",
          "label": "Oval",
          "displayOrder": 20
        },
        {
          "value": "pear",
          "label": "Pear",
          "displayOrder": 30
        },
        {
          "value": "princess",
          "label": "Princess",
          "displayOrder": 40
        },
        {
          "value": "emerald",
          "label": "Emerald",
          "displayOrder": 50
        },
        {
          "value": "cushion",
          "label": "Cushion",
          "displayOrder": 60
        },
        {
          "value": "marquise",
          "label": "Marquise",
          "displayOrder": 70
        },
        {
          "value": "heart",
          "label": "Heart",
          "displayOrder": 80
        },
        {
          "value": "radiant",
          "label": "Radiant",
          "displayOrder": 90
        }
      ]
    },
    {
      "attributeKey": "gemstoneWeight",
      "displayOrder": 140,
      "options": [
        {
          "value": "0-50-ct-0-74-ct",
          "label": "0.50 CT – 0.74 CT",
          "displayOrder": 10,
          "min": 0.5,
          "max": 0.74
        },
        {
          "value": "0-75-ct-0-99-ct",
          "label": "0.75 CT – 0.99 CT",
          "displayOrder": 20,
          "min": 0.75,
          "max": 0.99
        },
        {
          "value": "1-00-ct-1-49-ct",
          "label": "1.00 CT – 1.49 CT",
          "displayOrder": 30,
          "min": 1.0,
          "max": 1.49
        },
        {
          "value": "1-50-ct-1-99-ct",
          "label": "1.50 CT – 1.99 CT",
          "displayOrder": 40,
          "min": 1.5,
          "max": 1.99
        },
        {
          "value": "2-00-ct-2-49-ct",
          "label": "2.00 CT – 2.49 CT",
          "displayOrder": 50,
          "min": 2.0,
          "max": 2.49
        },
        {
          "value": "2-50-ct-2-99-ct",
          "label": "2.50 CT – 2.99 CT",
          "displayOrder": 60,
          "min": 2.5,
          "max": 2.99
        },
        {
          "value": "3-00-ct-3-99-ct",
          "label": "3.00 CT – 3.99 CT",
          "displayOrder": 70,
          "min": 3.0,
          "max": 3.99
        },
        {
          "value": "4-00-ct-and-above",
          "label": "4.00 CT & Above",
          "displayOrder": 80,
          "min": 4.0
        }
      ]
    },
    {
      "attributeKey": "stoneSetting",
      "displayOrder": 150,
      "options": [
        {
          "value": "prong",
          "label": "Prong",
          "displayOrder": 10
        },
        {
          "value": "bezel",
          "label": "Bezel",
          "displayOrder": 20
        },
        {
          "value": "pave",
          "label": "Pave",
          "displayOrder": 30
        },
        {
          "value": "channel",
          "label": "Channel",
          "displayOrder": 40
        },
        {
          "value": "flush",
          "label": "Flush",
          "displayOrder": 50
        },
        {
          "value": "shared-prong",
          "label": "Shared Prong",
          "displayOrder": 60
        },
        {
          "value": "bar",
          "label": "Bar",
          "displayOrder": 70
        },
        {
          "value": "halo",
          "label": "Halo",
          "displayOrder": 80
        },
        {
          "value": "hidden-halo",
          "label": "Hidden Halo",
          "displayOrder": 90
        },
        {
          "value": "cluster",
          "label": "Cluster",
          "displayOrder": 100
        },
        {
          "value": "pressure",
          "label": "Pressure",
          "displayOrder": 110
        },
        {
          "value": "micro-pave",
          "label": "Micro Pave",
          "displayOrder": 120
        }
      ]
    }
  ],
  "earrings": [
    {
      "attributeKey": "metalColor",
      "displayOrder": 10,
      "options": [
        {
          "value": "rose-gold",
          "label": "Rose Gold",
          "displayOrder": 10
        },
        {
          "value": "white-gold",
          "label": "White Gold",
          "displayOrder": 20
        },
        {
          "value": "yellow-gold",
          "label": "Yellow Gold",
          "displayOrder": 30
        }
      ]
    },
    {
      "attributeKey": "metalPurity",
      "displayOrder": 20,
      "options": [
        {
          "value": "9k",
          "label": "9K",
          "displayOrder": 10
        },
        {
          "value": "10k",
          "label": "10K",
          "displayOrder": 20
        },
        {
          "value": "14k",
          "label": "14K",
          "displayOrder": 30
        },
        {
          "value": "18k",
          "label": "18K",
          "displayOrder": 40
        }
      ]
    },
    {
      "attributeKey": "diamondShape",
      "displayOrder": 30,
      "options": [
        {
          "value": "round",
          "label": "Round",
          "displayOrder": 10
        },
        {
          "value": "pear",
          "label": "Pear",
          "displayOrder": 20
        },
        {
          "value": "princess",
          "label": "Princess",
          "displayOrder": 30
        },
        {
          "value": "emerald",
          "label": "Emerald",
          "displayOrder": 40
        },
        {
          "value": "radiant",
          "label": "Radiant",
          "displayOrder": 50
        },
        {
          "value": "heart",
          "label": "Heart",
          "displayOrder": 60
        },
        {
          "value": "marquise",
          "label": "Marquise",
          "displayOrder": 70
        },
        {
          "value": "cushion",
          "label": "Cushion",
          "displayOrder": 80
        },
        {
          "value": "baguette",
          "label": "Baguette",
          "displayOrder": 90
        }
      ]
    },
    {
      "attributeKey": "diamondColor",
      "displayOrder": 40,
      "options": [
        {
          "value": "d",
          "label": "D",
          "displayOrder": 10
        },
        {
          "value": "e",
          "label": "E",
          "displayOrder": 20
        },
        {
          "value": "f",
          "label": "F",
          "displayOrder": 30
        },
        {
          "value": "g",
          "label": "G",
          "displayOrder": 40
        }
      ]
    },
    {
      "attributeKey": "fancyDiamondColor",
      "displayOrder": 50,
      "options": [
        {
          "value": "yellow",
          "label": "Yellow",
          "displayOrder": 10
        },
        {
          "value": "pink",
          "label": "Pink",
          "displayOrder": 20
        },
        {
          "value": "blue",
          "label": "Blue",
          "displayOrder": 30
        },
        {
          "value": "green",
          "label": "Green",
          "displayOrder": 40
        },
        {
          "value": "champagne",
          "label": "Champagne",
          "displayOrder": 50
        },
        {
          "value": "brown",
          "label": "Brown",
          "displayOrder": 60
        },
        {
          "value": "black",
          "label": "Black",
          "displayOrder": 70
        }
      ]
    },
    {
      "attributeKey": "diamondClarity",
      "displayOrder": 60,
      "options": [
        {
          "value": "vvs",
          "label": "VVS",
          "displayOrder": 10
        },
        {
          "value": "vs",
          "label": "VS",
          "displayOrder": 20
        }
      ]
    },
    {
      "attributeKey": "totalDiamondWeight",
      "displayOrder": 70,
      "options": [
        {
          "value": "0-50-ct-0-74-ct",
          "label": "0.50 CT – 0.74 CT",
          "displayOrder": 10,
          "min": 0.5,
          "max": 0.74
        },
        {
          "value": "0-75-ct-0-99-ct",
          "label": "0.75 CT – 0.99 CT",
          "displayOrder": 20,
          "min": 0.75,
          "max": 0.99
        },
        {
          "value": "1-00-ct-1-49-ct",
          "label": "1.00 CT – 1.49 CT",
          "displayOrder": 30,
          "min": 1.0,
          "max": 1.49
        },
        {
          "value": "1-50-ct-1-99-ct",
          "label": "1.50 CT – 1.99 CT",
          "displayOrder": 40,
          "min": 1.5,
          "max": 1.99
        },
        {
          "value": "2-00-ct-2-49-ct",
          "label": "2.00 CT – 2.49 CT",
          "displayOrder": 50,
          "min": 2.0,
          "max": 2.49
        },
        {
          "value": "2-50-ct-2-99-ct",
          "label": "2.50 CT – 2.99 CT",
          "displayOrder": 60,
          "min": 2.5,
          "max": 2.99
        },
        {
          "value": "3-00-ct-3-99-ct",
          "label": "3.00 CT – 3.99 CT",
          "displayOrder": 70,
          "min": 3.0,
          "max": 3.99
        },
        {
          "value": "4-00-ct-and-above",
          "label": "4.00 CT & Above",
          "displayOrder": 80,
          "min": 4.0
        }
      ]
    },
    {
      "attributeKey": "earringStyle",
      "displayOrder": 80,
      "options": [
        {
          "value": "stud",
          "label": "Stud",
          "displayOrder": 10
        },
        {
          "value": "hoop",
          "label": "Hoop",
          "displayOrder": 20
        },
        {
          "value": "huggie",
          "label": "Huggie",
          "displayOrder": 30
        },
        {
          "value": "drop",
          "label": "Drop",
          "displayOrder": 40
        },
        {
          "value": "dangle",
          "label": "Dangle",
          "displayOrder": 50
        },
        {
          "value": "cocktail",
          "label": "Cocktail",
          "displayOrder": 60
        },
        {
          "value": "statement",
          "label": "Statement",
          "displayOrder": 70
        }
      ]
    },
    {
      "attributeKey": "price",
      "displayOrder": 90,
      "options": [
        {
          "value": "under-500",
          "label": "Under $500",
          "displayOrder": 10,
          "max": 499.99
        },
        {
          "value": "500-999",
          "label": "$500 – $999",
          "displayOrder": 20,
          "min": 500.0,
          "max": 999.99
        },
        {
          "value": "1000-1499",
          "label": "$1,000 – $1,499",
          "displayOrder": 30,
          "min": 1000.0,
          "max": 1499.99
        },
        {
          "value": "1500-1999",
          "label": "$1,500 – $1,999",
          "displayOrder": 40,
          "min": 1500.0,
          "max": 1999.99
        },
        {
          "value": "2000-2999",
          "label": "$2,000 – $2,999",
          "displayOrder": 50,
          "min": 2000.0,
          "max": 2999.99
        },
        {
          "value": "3000-3999",
          "label": "$3,000 – $3,999",
          "displayOrder": 60,
          "min": 3000.0,
          "max": 3999.99
        },
        {
          "value": "4000-4999",
          "label": "$4,000 – $4,999",
          "displayOrder": 70,
          "min": 4000.0,
          "max": 4999.99
        },
        {
          "value": "5000-and-above",
          "label": "$5,000 & Above",
          "displayOrder": 80,
          "min": 5000.0
        }
      ]
    },
    {
      "attributeKey": "colorIntensity",
      "displayOrder": 100,
      "options": [
        {
          "value": "fancy-light",
          "label": "Fancy Light",
          "displayOrder": 10
        },
        {
          "value": "fancy",
          "label": "Fancy",
          "displayOrder": 20
        },
        {
          "value": "fancy-intense",
          "label": "Fancy Intense",
          "displayOrder": 30
        },
        {
          "value": "fancy-vivid",
          "label": "Fancy Vivid",
          "displayOrder": 40
        },
        {
          "value": "fancy-deep",
          "label": "Fancy Deep",
          "displayOrder": 50
        },
        {
          "value": "fancy-dark",
          "label": "Fancy Dark",
          "displayOrder": 60
        }
      ]
    },
    {
      "attributeKey": "gemstoneType",
      "displayOrder": 110,
      "options": [
        {
          "value": "sapphire",
          "label": "Sapphire",
          "displayOrder": 10
        },
        {
          "value": "ruby",
          "label": "Ruby",
          "displayOrder": 20
        },
        {
          "value": "emerald",
          "label": "Emerald",
          "displayOrder": 30
        },
        {
          "value": "amethyst",
          "label": "Amethyst",
          "displayOrder": 40
        },
        {
          "value": "aquamarine",
          "label": "Aquamarine",
          "displayOrder": 50
        },
        {
          "value": "morganite",
          "label": "Morganite",
          "displayOrder": 60
        },
        {
          "value": "tanzanite",
          "label": "Tanzanite",
          "displayOrder": 70
        },
        {
          "value": "topaz",
          "label": "Topaz",
          "displayOrder": 80
        },
        {
          "value": "garnet",
          "label": "Garnet",
          "displayOrder": 90
        },
        {
          "value": "peridot",
          "label": "Peridot",
          "displayOrder": 100
        }
      ]
    },
    {
      "attributeKey": "gemstoneShape",
      "displayOrder": 120,
      "options": [
        {
          "value": "round",
          "label": "Round",
          "displayOrder": 10
        },
        {
          "value": "oval",
          "label": "Oval",
          "displayOrder": 20
        },
        {
          "value": "pear",
          "label": "Pear",
          "displayOrder": 30
        },
        {
          "value": "princess",
          "label": "Princess",
          "displayOrder": 40
        },
        {
          "value": "emerald",
          "label": "Emerald",
          "displayOrder": 50
        },
        {
          "value": "cushion",
          "label": "Cushion",
          "displayOrder": 60
        },
        {
          "value": "marquise",
          "label": "Marquise",
          "displayOrder": 70
        },
        {
          "value": "heart",
          "label": "Heart",
          "displayOrder": 80
        },
        {
          "value": "radiant",
          "label": "Radiant",
          "displayOrder": 90
        }
      ]
    },
    {
      "attributeKey": "gemstoneWeight",
      "displayOrder": 130,
      "options": [
        {
          "value": "0-50-ct-0-74-ct",
          "label": "0.50 CT – 0.74 CT",
          "displayOrder": 10,
          "min": 0.5,
          "max": 0.74
        },
        {
          "value": "0-75-ct-0-99-ct",
          "label": "0.75 CT – 0.99 CT",
          "displayOrder": 20,
          "min": 0.75,
          "max": 0.99
        },
        {
          "value": "1-00-ct-1-49-ct",
          "label": "1.00 CT – 1.49 CT",
          "displayOrder": 30,
          "min": 1.0,
          "max": 1.49
        },
        {
          "value": "1-50-ct-1-99-ct",
          "label": "1.50 CT – 1.99 CT",
          "displayOrder": 40,
          "min": 1.5,
          "max": 1.99
        },
        {
          "value": "2-00-ct-2-49-ct",
          "label": "2.00 CT – 2.49 CT",
          "displayOrder": 50,
          "min": 2.0,
          "max": 2.49
        },
        {
          "value": "2-50-ct-2-99-ct",
          "label": "2.50 CT – 2.99 CT",
          "displayOrder": 60,
          "min": 2.5,
          "max": 2.99
        },
        {
          "value": "3-00-ct-3-99-ct",
          "label": "3.00 CT – 3.99 CT",
          "displayOrder": 70,
          "min": 3.0,
          "max": 3.99
        },
        {
          "value": "4-00-ct-and-above",
          "label": "4.00 CT & Above",
          "displayOrder": 80,
          "min": 4.0
        }
      ]
    },
    {
      "attributeKey": "stoneSetting",
      "displayOrder": 140,
      "options": [
        {
          "value": "prong",
          "label": "Prong",
          "displayOrder": 10
        },
        {
          "value": "bezel",
          "label": "Bezel",
          "displayOrder": 20
        },
        {
          "value": "pave",
          "label": "Pave",
          "displayOrder": 30
        },
        {
          "value": "channel",
          "label": "Channel",
          "displayOrder": 40
        },
        {
          "value": "flush",
          "label": "Flush",
          "displayOrder": 50
        },
        {
          "value": "shared-prong",
          "label": "Shared Prong",
          "displayOrder": 60
        },
        {
          "value": "bar",
          "label": "Bar",
          "displayOrder": 70
        },
        {
          "value": "halo",
          "label": "Halo",
          "displayOrder": 80
        },
        {
          "value": "hidden-halo",
          "label": "Hidden Halo",
          "displayOrder": 90
        },
        {
          "value": "cluster",
          "label": "Cluster",
          "displayOrder": 100
        },
        {
          "value": "pressure",
          "label": "Pressure",
          "displayOrder": 110
        },
        {
          "value": "micro-pave",
          "label": "Micro Pave",
          "displayOrder": 120
        }
      ]
    }
  ],
  "necklaces": [
    {
      "attributeKey": "metalColor",
      "displayOrder": 10,
      "options": [
        {
          "value": "rose-gold",
          "label": "Rose Gold",
          "displayOrder": 10
        },
        {
          "value": "white-gold",
          "label": "White Gold",
          "displayOrder": 20
        },
        {
          "value": "yellow-gold",
          "label": "Yellow Gold",
          "displayOrder": 30
        }
      ]
    },
    {
      "attributeKey": "metalPurity",
      "displayOrder": 20,
      "options": [
        {
          "value": "9k",
          "label": "9K",
          "displayOrder": 10
        },
        {
          "value": "10k",
          "label": "10K",
          "displayOrder": 20
        },
        {
          "value": "14k",
          "label": "14K",
          "displayOrder": 30
        },
        {
          "value": "18k",
          "label": "18K",
          "displayOrder": 40
        }
      ]
    },
    {
      "attributeKey": "diamondShape",
      "displayOrder": 30,
      "options": [
        {
          "value": "round",
          "label": "Round",
          "displayOrder": 10
        },
        {
          "value": "pear",
          "label": "Pear",
          "displayOrder": 20
        },
        {
          "value": "princess",
          "label": "Princess",
          "displayOrder": 30
        },
        {
          "value": "emerald",
          "label": "Emerald",
          "displayOrder": 40
        },
        {
          "value": "radiant",
          "label": "Radiant",
          "displayOrder": 50
        },
        {
          "value": "heart",
          "label": "Heart",
          "displayOrder": 60
        },
        {
          "value": "marquise",
          "label": "Marquise",
          "displayOrder": 70
        },
        {
          "value": "cushion",
          "label": "Cushion",
          "displayOrder": 80
        },
        {
          "value": "baguette",
          "label": "Baguette",
          "displayOrder": 90
        }
      ]
    },
    {
      "attributeKey": "diamondColor",
      "displayOrder": 40,
      "options": [
        {
          "value": "d",
          "label": "D",
          "displayOrder": 10
        },
        {
          "value": "e",
          "label": "E",
          "displayOrder": 20
        },
        {
          "value": "f",
          "label": "F",
          "displayOrder": 30
        },
        {
          "value": "g",
          "label": "G",
          "displayOrder": 40
        }
      ]
    },
    {
      "attributeKey": "fancyDiamondColor",
      "displayOrder": 50,
      "options": [
        {
          "value": "yellow",
          "label": "Yellow",
          "displayOrder": 10
        },
        {
          "value": "pink",
          "label": "Pink",
          "displayOrder": 20
        },
        {
          "value": "blue",
          "label": "Blue",
          "displayOrder": 30
        },
        {
          "value": "green",
          "label": "Green",
          "displayOrder": 40
        },
        {
          "value": "champagne",
          "label": "Champagne",
          "displayOrder": 50
        },
        {
          "value": "brown",
          "label": "Brown",
          "displayOrder": 60
        },
        {
          "value": "black",
          "label": "Black",
          "displayOrder": 70
        }
      ]
    },
    {
      "attributeKey": "diamondClarity",
      "displayOrder": 60,
      "options": [
        {
          "value": "vvs",
          "label": "VVS",
          "displayOrder": 10
        },
        {
          "value": "vs",
          "label": "VS",
          "displayOrder": 20
        }
      ]
    },
    {
      "attributeKey": "totalDiamondWeight",
      "displayOrder": 70,
      "options": [
        {
          "value": "0-50-ct-0-74-ct",
          "label": "0.50 CT – 0.74 CT",
          "displayOrder": 10,
          "min": 0.5,
          "max": 0.74
        },
        {
          "value": "0-75-ct-0-99-ct",
          "label": "0.75 CT – 0.99 CT",
          "displayOrder": 20,
          "min": 0.75,
          "max": 0.99
        },
        {
          "value": "1-00-ct-1-49-ct",
          "label": "1.00 CT – 1.49 CT",
          "displayOrder": 30,
          "min": 1.0,
          "max": 1.49
        },
        {
          "value": "1-50-ct-1-99-ct",
          "label": "1.50 CT – 1.99 CT",
          "displayOrder": 40,
          "min": 1.5,
          "max": 1.99
        },
        {
          "value": "2-00-ct-2-49-ct",
          "label": "2.00 CT – 2.49 CT",
          "displayOrder": 50,
          "min": 2.0,
          "max": 2.49
        },
        {
          "value": "2-50-ct-2-99-ct",
          "label": "2.50 CT – 2.99 CT",
          "displayOrder": 60,
          "min": 2.5,
          "max": 2.99
        },
        {
          "value": "3-00-ct-3-99-ct",
          "label": "3.00 CT – 3.99 CT",
          "displayOrder": 70,
          "min": 3.0,
          "max": 3.99
        },
        {
          "value": "4-00-ct-and-above",
          "label": "4.00 CT & Above",
          "displayOrder": 80,
          "min": 4.0
        }
      ]
    },
    {
      "attributeKey": "necklaceStyle",
      "displayOrder": 80,
      "options": [
        {
          "value": "tennis",
          "label": "Tennis",
          "displayOrder": 10
        },
        {
          "value": "layered",
          "label": "Layered",
          "displayOrder": 20
        },
        {
          "value": "solitaire-pendant",
          "label": "Solitaire Pendant",
          "displayOrder": 30
        },
        {
          "value": "initial-pendant",
          "label": "Initial Pendant",
          "displayOrder": 40
        },
        {
          "value": "statement",
          "label": "Statement",
          "displayOrder": 50
        },
        {
          "value": "choker",
          "label": "Choker",
          "displayOrder": 60
        },
        {
          "value": "collar",
          "label": "Collar",
          "displayOrder": 70
        },
        {
          "value": "pearl",
          "label": "Pearl",
          "displayOrder": 80
        },
        {
          "value": "mangalsutra",
          "label": "Mangalsutra",
          "displayOrder": 90
        }
      ]
    },
    {
      "attributeKey": "necklaceLength",
      "displayOrder": 90,
      "options": [
        {
          "value": "14-in",
          "label": "14\"",
          "displayOrder": 10
        },
        {
          "value": "16-in",
          "label": "16\"",
          "displayOrder": 20
        },
        {
          "value": "18-in",
          "label": "18\"",
          "displayOrder": 30
        },
        {
          "value": "20-in",
          "label": "20\"",
          "displayOrder": 40
        },
        {
          "value": "22-in",
          "label": "22\"",
          "displayOrder": 50
        },
        {
          "value": "24-in",
          "label": "24\"",
          "displayOrder": 60
        }
      ]
    },
    {
      "attributeKey": "price",
      "displayOrder": 100,
      "options": [
        {
          "value": "under-500",
          "label": "Under $500",
          "displayOrder": 10,
          "max": 499.99
        },
        {
          "value": "500-999",
          "label": "$500 – $999",
          "displayOrder": 20,
          "min": 500.0,
          "max": 999.99
        },
        {
          "value": "1000-1499",
          "label": "$1,000 – $1,499",
          "displayOrder": 30,
          "min": 1000.0,
          "max": 1499.99
        },
        {
          "value": "1500-1999",
          "label": "$1,500 – $1,999",
          "displayOrder": 40,
          "min": 1500.0,
          "max": 1999.99
        },
        {
          "value": "2000-2999",
          "label": "$2,000 – $2,999",
          "displayOrder": 50,
          "min": 2000.0,
          "max": 2999.99
        },
        {
          "value": "3000-3999",
          "label": "$3,000 – $3,999",
          "displayOrder": 60,
          "min": 3000.0,
          "max": 3999.99
        },
        {
          "value": "4000-4999",
          "label": "$4,000 – $4,999",
          "displayOrder": 70,
          "min": 4000.0,
          "max": 4999.99
        },
        {
          "value": "5000-and-above",
          "label": "$5,000 & Above",
          "displayOrder": 80,
          "min": 5000.0
        }
      ]
    },
    {
      "attributeKey": "colorIntensity",
      "displayOrder": 110,
      "options": [
        {
          "value": "fancy-light",
          "label": "Fancy Light",
          "displayOrder": 10
        },
        {
          "value": "fancy",
          "label": "Fancy",
          "displayOrder": 20
        },
        {
          "value": "fancy-intense",
          "label": "Fancy Intense",
          "displayOrder": 30
        },
        {
          "value": "fancy-vivid",
          "label": "Fancy Vivid",
          "displayOrder": 40
        },
        {
          "value": "fancy-deep",
          "label": "Fancy Deep",
          "displayOrder": 50
        },
        {
          "value": "fancy-dark",
          "label": "Fancy Dark",
          "displayOrder": 60
        }
      ]
    },
    {
      "attributeKey": "gemstoneType",
      "displayOrder": 120,
      "options": [
        {
          "value": "sapphire",
          "label": "Sapphire",
          "displayOrder": 10
        },
        {
          "value": "ruby",
          "label": "Ruby",
          "displayOrder": 20
        },
        {
          "value": "emerald",
          "label": "Emerald",
          "displayOrder": 30
        },
        {
          "value": "amethyst",
          "label": "Amethyst",
          "displayOrder": 40
        },
        {
          "value": "aquamarine",
          "label": "Aquamarine",
          "displayOrder": 50
        },
        {
          "value": "morganite",
          "label": "Morganite",
          "displayOrder": 60
        },
        {
          "value": "tanzanite",
          "label": "Tanzanite",
          "displayOrder": 70
        },
        {
          "value": "topaz",
          "label": "Topaz",
          "displayOrder": 80
        },
        {
          "value": "garnet",
          "label": "Garnet",
          "displayOrder": 90
        },
        {
          "value": "peridot",
          "label": "Peridot",
          "displayOrder": 100
        }
      ]
    },
    {
      "attributeKey": "gemstoneShape",
      "displayOrder": 130,
      "options": [
        {
          "value": "round",
          "label": "Round",
          "displayOrder": 10
        },
        {
          "value": "oval",
          "label": "Oval",
          "displayOrder": 20
        },
        {
          "value": "pear",
          "label": "Pear",
          "displayOrder": 30
        },
        {
          "value": "princess",
          "label": "Princess",
          "displayOrder": 40
        },
        {
          "value": "emerald",
          "label": "Emerald",
          "displayOrder": 50
        },
        {
          "value": "cushion",
          "label": "Cushion",
          "displayOrder": 60
        },
        {
          "value": "marquise",
          "label": "Marquise",
          "displayOrder": 70
        },
        {
          "value": "heart",
          "label": "Heart",
          "displayOrder": 80
        },
        {
          "value": "radiant",
          "label": "Radiant",
          "displayOrder": 90
        }
      ]
    },
    {
      "attributeKey": "gemstoneWeight",
      "displayOrder": 140,
      "options": [
        {
          "value": "0-50-ct-0-74-ct",
          "label": "0.50 CT – 0.74 CT",
          "displayOrder": 10,
          "min": 0.5,
          "max": 0.74
        },
        {
          "value": "0-75-ct-0-99-ct",
          "label": "0.75 CT – 0.99 CT",
          "displayOrder": 20,
          "min": 0.75,
          "max": 0.99
        },
        {
          "value": "1-00-ct-1-49-ct",
          "label": "1.00 CT – 1.49 CT",
          "displayOrder": 30,
          "min": 1.0,
          "max": 1.49
        },
        {
          "value": "1-50-ct-1-99-ct",
          "label": "1.50 CT – 1.99 CT",
          "displayOrder": 40,
          "min": 1.5,
          "max": 1.99
        },
        {
          "value": "2-00-ct-2-49-ct",
          "label": "2.00 CT – 2.49 CT",
          "displayOrder": 50,
          "min": 2.0,
          "max": 2.49
        },
        {
          "value": "2-50-ct-2-99-ct",
          "label": "2.50 CT – 2.99 CT",
          "displayOrder": 60,
          "min": 2.5,
          "max": 2.99
        },
        {
          "value": "3-00-ct-3-99-ct",
          "label": "3.00 CT – 3.99 CT",
          "displayOrder": 70,
          "min": 3.0,
          "max": 3.99
        },
        {
          "value": "4-00-ct-and-above",
          "label": "4.00 CT & Above",
          "displayOrder": 80,
          "min": 4.0
        }
      ]
    },
    {
      "attributeKey": "stoneSetting",
      "displayOrder": 150,
      "options": [
        {
          "value": "prong",
          "label": "Prong",
          "displayOrder": 10
        },
        {
          "value": "bezel",
          "label": "Bezel",
          "displayOrder": 20
        },
        {
          "value": "pave",
          "label": "Pave",
          "displayOrder": 30
        },
        {
          "value": "channel",
          "label": "Channel",
          "displayOrder": 40
        },
        {
          "value": "flush",
          "label": "Flush",
          "displayOrder": 50
        },
        {
          "value": "shared-prong",
          "label": "Shared Prong",
          "displayOrder": 60
        },
        {
          "value": "bar",
          "label": "Bar",
          "displayOrder": 70
        },
        {
          "value": "cluster",
          "label": "Cluster",
          "displayOrder": 80
        },
        {
          "value": "pressure",
          "label": "Pressure",
          "displayOrder": 90
        },
        {
          "value": "micro-pave",
          "label": "Micro Pave",
          "displayOrder": 100
        }
      ]
    }
  ],
  "bracelets": [
    {
      "attributeKey": "metalColor",
      "displayOrder": 10,
      "options": [
        {
          "value": "rose-gold",
          "label": "Rose Gold",
          "displayOrder": 10
        },
        {
          "value": "white-gold",
          "label": "White Gold",
          "displayOrder": 20
        },
        {
          "value": "yellow-gold",
          "label": "Yellow Gold",
          "displayOrder": 30
        }
      ]
    },
    {
      "attributeKey": "metalPurity",
      "displayOrder": 20,
      "options": [
        {
          "value": "9k",
          "label": "9K",
          "displayOrder": 10
        },
        {
          "value": "10k",
          "label": "10K",
          "displayOrder": 20
        },
        {
          "value": "14k",
          "label": "14K",
          "displayOrder": 30
        },
        {
          "value": "18k",
          "label": "18K",
          "displayOrder": 40
        }
      ]
    },
    {
      "attributeKey": "diamondShape",
      "displayOrder": 30,
      "options": [
        {
          "value": "round",
          "label": "Round",
          "displayOrder": 10
        },
        {
          "value": "pear",
          "label": "Pear",
          "displayOrder": 20
        },
        {
          "value": "princess",
          "label": "Princess",
          "displayOrder": 30
        },
        {
          "value": "emerald",
          "label": "Emerald",
          "displayOrder": 40
        },
        {
          "value": "radiant",
          "label": "Radiant",
          "displayOrder": 50
        },
        {
          "value": "heart",
          "label": "Heart",
          "displayOrder": 60
        },
        {
          "value": "marquise",
          "label": "Marquise",
          "displayOrder": 70
        },
        {
          "value": "cushion",
          "label": "Cushion",
          "displayOrder": 80
        },
        {
          "value": "baguette",
          "label": "Baguette",
          "displayOrder": 90
        }
      ]
    },
    {
      "attributeKey": "diamondColor",
      "displayOrder": 40,
      "options": [
        {
          "value": "d",
          "label": "D",
          "displayOrder": 10
        },
        {
          "value": "e",
          "label": "E",
          "displayOrder": 20
        },
        {
          "value": "f",
          "label": "F",
          "displayOrder": 30
        },
        {
          "value": "g",
          "label": "G",
          "displayOrder": 40
        }
      ]
    },
    {
      "attributeKey": "fancyDiamondColor",
      "displayOrder": 50,
      "options": [
        {
          "value": "yellow",
          "label": "Yellow",
          "displayOrder": 10
        },
        {
          "value": "pink",
          "label": "Pink",
          "displayOrder": 20
        },
        {
          "value": "blue",
          "label": "Blue",
          "displayOrder": 30
        },
        {
          "value": "green",
          "label": "Green",
          "displayOrder": 40
        },
        {
          "value": "champagne",
          "label": "Champagne",
          "displayOrder": 50
        },
        {
          "value": "brown",
          "label": "Brown",
          "displayOrder": 60
        },
        {
          "value": "black",
          "label": "Black",
          "displayOrder": 70
        }
      ]
    },
    {
      "attributeKey": "diamondClarity",
      "displayOrder": 60,
      "options": [
        {
          "value": "vvs",
          "label": "VVS",
          "displayOrder": 10
        },
        {
          "value": "vs",
          "label": "VS",
          "displayOrder": 20
        }
      ]
    },
    {
      "attributeKey": "totalDiamondWeight",
      "displayOrder": 70,
      "options": [
        {
          "value": "0-50-ct-0-74-ct",
          "label": "0.50 CT – 0.74 CT",
          "displayOrder": 10,
          "min": 0.5,
          "max": 0.74
        },
        {
          "value": "0-75-ct-0-99-ct",
          "label": "0.75 CT – 0.99 CT",
          "displayOrder": 20,
          "min": 0.75,
          "max": 0.99
        },
        {
          "value": "1-00-ct-1-49-ct",
          "label": "1.00 CT – 1.49 CT",
          "displayOrder": 30,
          "min": 1.0,
          "max": 1.49
        },
        {
          "value": "1-50-ct-1-99-ct",
          "label": "1.50 CT – 1.99 CT",
          "displayOrder": 40,
          "min": 1.5,
          "max": 1.99
        },
        {
          "value": "2-00-ct-2-49-ct",
          "label": "2.00 CT – 2.49 CT",
          "displayOrder": 50,
          "min": 2.0,
          "max": 2.49
        },
        {
          "value": "2-50-ct-2-99-ct",
          "label": "2.50 CT – 2.99 CT",
          "displayOrder": 60,
          "min": 2.5,
          "max": 2.99
        },
        {
          "value": "3-00-ct-3-99-ct",
          "label": "3.00 CT – 3.99 CT",
          "displayOrder": 70,
          "min": 3.0,
          "max": 3.99
        },
        {
          "value": "4-00-ct-and-above",
          "label": "4.00 CT & Above",
          "displayOrder": 80,
          "min": 4.0
        }
      ]
    },
    {
      "attributeKey": "braceletStyle",
      "displayOrder": 80,
      "options": [
        {
          "value": "tennis",
          "label": "Tennis",
          "displayOrder": 10
        },
        {
          "value": "cuff",
          "label": "Cuff",
          "displayOrder": 20
        },
        {
          "value": "bangle",
          "label": "Bangle",
          "displayOrder": 30
        },
        {
          "value": "chain",
          "label": "Chain",
          "displayOrder": 40
        },
        {
          "value": "charm",
          "label": "Charm",
          "displayOrder": 50
        }
      ]
    },
    {
      "attributeKey": "braceletLength",
      "displayOrder": 90,
      "options": [
        {
          "value": "6-in",
          "label": "6\"",
          "displayOrder": 10
        },
        {
          "value": "6-5-in",
          "label": "6.5\"",
          "displayOrder": 20
        },
        {
          "value": "7-in",
          "label": "7\"",
          "displayOrder": 30
        },
        {
          "value": "7-5-in",
          "label": "7.5\"",
          "displayOrder": 40
        },
        {
          "value": "8-in",
          "label": "8\"",
          "displayOrder": 50
        }
      ]
    },
    {
      "attributeKey": "price",
      "displayOrder": 100,
      "options": [
        {
          "value": "under-500",
          "label": "Under $500",
          "displayOrder": 10,
          "max": 499.99
        },
        {
          "value": "500-999",
          "label": "$500 – $999",
          "displayOrder": 20,
          "min": 500.0,
          "max": 999.99
        },
        {
          "value": "1000-1499",
          "label": "$1,000 – $1,499",
          "displayOrder": 30,
          "min": 1000.0,
          "max": 1499.99
        },
        {
          "value": "1500-1999",
          "label": "$1,500 – $1,999",
          "displayOrder": 40,
          "min": 1500.0,
          "max": 1999.99
        },
        {
          "value": "2000-2999",
          "label": "$2,000 – $2,999",
          "displayOrder": 50,
          "min": 2000.0,
          "max": 2999.99
        },
        {
          "value": "3000-3999",
          "label": "$3,000 – $3,999",
          "displayOrder": 60,
          "min": 3000.0,
          "max": 3999.99
        },
        {
          "value": "4000-4999",
          "label": "$4,000 – $4,999",
          "displayOrder": 70,
          "min": 4000.0,
          "max": 4999.99
        },
        {
          "value": "5000-and-above",
          "label": "$5,000 & Above",
          "displayOrder": 80,
          "min": 5000.0
        }
      ]
    },
    {
      "attributeKey": "colorIntensity",
      "displayOrder": 110,
      "options": [
        {
          "value": "fancy-light",
          "label": "Fancy Light",
          "displayOrder": 10
        },
        {
          "value": "fancy",
          "label": "Fancy",
          "displayOrder": 20
        },
        {
          "value": "fancy-intense",
          "label": "Fancy Intense",
          "displayOrder": 30
        },
        {
          "value": "fancy-vivid",
          "label": "Fancy Vivid",
          "displayOrder": 40
        },
        {
          "value": "fancy-deep",
          "label": "Fancy Deep",
          "displayOrder": 50
        },
        {
          "value": "fancy-dark",
          "label": "Fancy Dark",
          "displayOrder": 60
        }
      ]
    },
    {
      "attributeKey": "gemstoneType",
      "displayOrder": 120,
      "options": [
        {
          "value": "sapphire",
          "label": "Sapphire",
          "displayOrder": 10
        },
        {
          "value": "ruby",
          "label": "Ruby",
          "displayOrder": 20
        },
        {
          "value": "emerald",
          "label": "Emerald",
          "displayOrder": 30
        },
        {
          "value": "amethyst",
          "label": "Amethyst",
          "displayOrder": 40
        },
        {
          "value": "aquamarine",
          "label": "Aquamarine",
          "displayOrder": 50
        },
        {
          "value": "morganite",
          "label": "Morganite",
          "displayOrder": 60
        },
        {
          "value": "tanzanite",
          "label": "Tanzanite",
          "displayOrder": 70
        },
        {
          "value": "topaz",
          "label": "Topaz",
          "displayOrder": 80
        },
        {
          "value": "garnet",
          "label": "Garnet",
          "displayOrder": 90
        },
        {
          "value": "peridot",
          "label": "Peridot",
          "displayOrder": 100
        }
      ]
    },
    {
      "attributeKey": "gemstoneShape",
      "displayOrder": 130,
      "options": [
        {
          "value": "round",
          "label": "Round",
          "displayOrder": 10
        },
        {
          "value": "oval",
          "label": "Oval",
          "displayOrder": 20
        },
        {
          "value": "pear",
          "label": "Pear",
          "displayOrder": 30
        },
        {
          "value": "princess",
          "label": "Princess",
          "displayOrder": 40
        },
        {
          "value": "emerald",
          "label": "Emerald",
          "displayOrder": 50
        },
        {
          "value": "cushion",
          "label": "Cushion",
          "displayOrder": 60
        },
        {
          "value": "marquise",
          "label": "Marquise",
          "displayOrder": 70
        },
        {
          "value": "heart",
          "label": "Heart",
          "displayOrder": 80
        },
        {
          "value": "radiant",
          "label": "Radiant",
          "displayOrder": 90
        }
      ]
    },
    {
      "attributeKey": "gemstoneWeight",
      "displayOrder": 140,
      "options": [
        {
          "value": "0-50-ct-0-74-ct",
          "label": "0.50 CT – 0.74 CT",
          "displayOrder": 10,
          "min": 0.5,
          "max": 0.74
        },
        {
          "value": "0-75-ct-0-99-ct",
          "label": "0.75 CT – 0.99 CT",
          "displayOrder": 20,
          "min": 0.75,
          "max": 0.99
        },
        {
          "value": "1-00-ct-1-49-ct",
          "label": "1.00 CT – 1.49 CT",
          "displayOrder": 30,
          "min": 1.0,
          "max": 1.49
        },
        {
          "value": "1-50-ct-1-99-ct",
          "label": "1.50 CT – 1.99 CT",
          "displayOrder": 40,
          "min": 1.5,
          "max": 1.99
        },
        {
          "value": "2-00-ct-2-49-ct",
          "label": "2.00 CT – 2.49 CT",
          "displayOrder": 50,
          "min": 2.0,
          "max": 2.49
        },
        {
          "value": "2-50-ct-2-99-ct",
          "label": "2.50 CT – 2.99 CT",
          "displayOrder": 60,
          "min": 2.5,
          "max": 2.99
        },
        {
          "value": "3-00-ct-3-99-ct",
          "label": "3.00 CT – 3.99 CT",
          "displayOrder": 70,
          "min": 3.0,
          "max": 3.99
        },
        {
          "value": "4-00-ct-and-above",
          "label": "4.00 CT & Above",
          "displayOrder": 80,
          "min": 4.0
        }
      ]
    },
    {
      "attributeKey": "stoneSetting",
      "displayOrder": 150,
      "options": [
        {
          "value": "prong",
          "label": "Prong",
          "displayOrder": 10
        },
        {
          "value": "bezel",
          "label": "Bezel",
          "displayOrder": 20
        },
        {
          "value": "pave",
          "label": "Pave",
          "displayOrder": 30
        },
        {
          "value": "channel",
          "label": "Channel",
          "displayOrder": 40
        },
        {
          "value": "flush",
          "label": "Flush",
          "displayOrder": 50
        },
        {
          "value": "shared-prong",
          "label": "Shared Prong",
          "displayOrder": 60
        },
        {
          "value": "bar",
          "label": "Bar",
          "displayOrder": 70
        },
        {
          "value": "halo",
          "label": "Halo",
          "displayOrder": 80
        },
        {
          "value": "hidden-halo",
          "label": "Hidden Halo",
          "displayOrder": 90
        },
        {
          "value": "cluster",
          "label": "Cluster",
          "displayOrder": 100
        },
        {
          "value": "pressure",
          "label": "Pressure",
          "displayOrder": 110
        },
        {
          "value": "micro-pave",
          "label": "Micro Pave",
          "displayOrder": 120
        }
      ]
    }
  ]
};

/**
 * Subcategory-specific additional filter assignments (mirrors `subcategory_filter_attributes`).
 * Contains ONLY extra filters unique to each subcategory (plus semantic overrides with distinct keys).
 */
export const SUBCATEGORY_FILTER_ASSIGNMENTS: Record<CoreFilterCategorySlug, Record<string, ScopedFilterAssignment[]>> = {
  "rings": {
    "solitaire-rings": [
      {
        "attributeKey": "solitaireStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "classic",
            "label": "Classic",
            "displayOrder": 10
          },
          {
            "value": "hidden-halo",
            "label": "Hidden Halo",
            "displayOrder": 20
          },
          {
            "value": "cathedral",
            "label": "Cathedral",
            "displayOrder": 30
          },
          {
            "value": "east-west",
            "label": "East-West",
            "displayOrder": 40
          },
          {
            "value": "split-shank",
            "label": "Split Shank",
            "displayOrder": 50
          }
        ]
      },
      {
        "attributeKey": "centerStoneWeight",
        "displayOrder": 20,
        "options": [
          {
            "value": "0-50-0-74-ct",
            "label": "0.50–0.74 CT",
            "displayOrder": 10,
            "min": 0.5,
            "max": 0.74
          },
          {
            "value": "0-75-0-99-ct",
            "label": "0.75–0.99 CT",
            "displayOrder": 20,
            "min": 0.75,
            "max": 0.99
          },
          {
            "value": "1-00-1-49-ct",
            "label": "1.00–1.49 CT",
            "displayOrder": 30,
            "min": 1.0,
            "max": 1.49
          },
          {
            "value": "1-50-1-99-ct",
            "label": "1.50–1.99 CT",
            "displayOrder": 40,
            "min": 1.5,
            "max": 1.99
          },
          {
            "value": "2-00-2-49-ct",
            "label": "2.00–2.49 CT",
            "displayOrder": 50,
            "min": 2.0,
            "max": 2.49
          },
          {
            "value": "2-50-2-99-ct",
            "label": "2.50–2.99 CT",
            "displayOrder": 60,
            "min": 2.5,
            "max": 2.99
          },
          {
            "value": "3-00-3-99-ct",
            "label": "3.00–3.99 CT",
            "displayOrder": 70,
            "min": 3.0,
            "max": 3.99
          },
          {
            "value": "4-00-ct-and-above",
            "label": "4.00 CT & Above",
            "displayOrder": 80,
            "min": 4.0
          }
        ]
      },
      {
        "attributeKey": "sideStones",
        "displayOrder": 30,
        "options": [
          {
            "value": "with-side-stones",
            "label": "With Side Stones",
            "displayOrder": 10
          },
          {
            "value": "without-side-stones",
            "label": "Without Side Stones",
            "displayOrder": 20
          }
        ]
      },
      {
        "attributeKey": "prongStyle",
        "displayOrder": 40,
        "options": [
          {
            "value": "4-prong",
            "label": "4-Prong",
            "displayOrder": 10
          },
          {
            "value": "6-prong",
            "label": "6-Prong",
            "displayOrder": 20
          },
          {
            "value": "8-prong",
            "label": "8-Prong",
            "displayOrder": 30
          },
          {
            "value": "double-claw",
            "label": "Double Claw",
            "displayOrder": 40
          },
          {
            "value": "tulip",
            "label": "Tulip",
            "displayOrder": 50
          }
        ]
      }
    ],
    "eternity-bands": [
      {
        "attributeKey": "eternityType",
        "displayOrder": 10,
        "options": [
          {
            "value": "full-eternity",
            "label": "Full Eternity",
            "displayOrder": 10
          },
          {
            "value": "half-eternity",
            "label": "Half Eternity",
            "displayOrder": 20
          }
        ]
      },
      {
        "attributeKey": "diamondArrangement",
        "displayOrder": 20,
        "options": [
          {
            "value": "continuous",
            "label": "Continuous",
            "displayOrder": 10
          },
          {
            "value": "alternating",
            "label": "Alternating",
            "displayOrder": 20
          },
          {
            "value": "cluster",
            "label": "Cluster",
            "displayOrder": 30
          }
        ]
      },
      {
        "attributeKey": "bandStyle",
        "displayOrder": 30,
        "options": [
          {
            "value": "classic",
            "label": "Classic",
            "displayOrder": 10
          },
          {
            "value": "twisted",
            "label": "Twisted",
            "displayOrder": 20
          },
          {
            "value": "curved",
            "label": "Curved",
            "displayOrder": 30
          },
          {
            "value": "contoured",
            "label": "Contoured",
            "displayOrder": 40
          },
          {
            "value": "open-band",
            "label": "Open Band",
            "displayOrder": 50
          }
        ]
      },
      {
        "attributeKey": "diamondCoverage",
        "displayOrder": 40,
        "options": [
          {
            "value": "single-row",
            "label": "Single Row",
            "displayOrder": 10
          },
          {
            "value": "double-row",
            "label": "Double Row",
            "displayOrder": 20
          },
          {
            "value": "multi-row",
            "label": "Multi-Row",
            "displayOrder": 30
          }
        ]
      },
      {
        "attributeKey": "bandWidth",
        "displayOrder": 50,
        "options": [
          {
            "value": "slim",
            "label": "Slim",
            "displayOrder": 10
          },
          {
            "value": "medium",
            "label": "Medium",
            "displayOrder": 20
          },
          {
            "value": "wide",
            "label": "Wide",
            "displayOrder": 30
          }
        ]
      }
    ],
    "fashion-rings": [
      {
        "attributeKey": "fashionRingStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "minimalist",
            "label": "Minimalist",
            "displayOrder": 10
          },
          {
            "value": "geometric",
            "label": "Geometric",
            "displayOrder": 20
          },
          {
            "value": "floral",
            "label": "Floral",
            "displayOrder": 30
          },
          {
            "value": "vintage",
            "label": "Vintage",
            "displayOrder": 40
          },
          {
            "value": "modern",
            "label": "Modern",
            "displayOrder": 50
          },
          {
            "value": "statement",
            "label": "Statement",
            "displayOrder": 60
          }
        ]
      },
      {
        "attributeKey": "designType",
        "displayOrder": 20,
        "options": [
          {
            "value": "solitaire-inspired",
            "label": "Solitaire-Inspired",
            "displayOrder": 10
          },
          {
            "value": "cluster",
            "label": "Cluster",
            "displayOrder": 20
          },
          {
            "value": "multi-stone",
            "label": "Multi-Stone",
            "displayOrder": 30
          },
          {
            "value": "bypass",
            "label": "Bypass",
            "displayOrder": 40
          }
        ]
      },
      {
        "attributeKey": "bandStyle",
        "displayOrder": 30,
        "options": [
          {
            "value": "plain",
            "label": "Plain",
            "displayOrder": 10
          },
          {
            "value": "twisted",
            "label": "Twisted",
            "displayOrder": 20
          },
          {
            "value": "split",
            "label": "Split",
            "displayOrder": 30
          },
          {
            "value": "crossover",
            "label": "Crossover",
            "displayOrder": 40
          },
          {
            "value": "open-band",
            "label": "Open Band",
            "displayOrder": 50
          }
        ]
      }
    ],
    "toi-et-moi-rings": [
      {
        "attributeKey": "stoneCombination",
        "displayOrder": 10,
        "options": [
          {
            "value": "diamond-and-diamond",
            "label": "Diamond & Diamond",
            "displayOrder": 10
          },
          {
            "value": "diamond-and-gemstone",
            "label": "Diamond & Gemstone",
            "displayOrder": 20
          },
          {
            "value": "gemstone-and-gemstone",
            "label": "Gemstone & Gemstone",
            "displayOrder": 30
          },
          {
            "value": "coloured-diamond-and-diamond",
            "label": "Coloured Diamond & Diamond",
            "displayOrder": 40
          }
        ]
      },
      {
        "attributeKey": "stoneArrangement",
        "displayOrder": 20,
        "options": [
          {
            "value": "side-by-side",
            "label": "Side-by-Side",
            "displayOrder": 10
          },
          {
            "value": "angled",
            "label": "Angled",
            "displayOrder": 20
          },
          {
            "value": "vertical",
            "label": "Vertical",
            "displayOrder": 30
          },
          {
            "value": "asymmetric",
            "label": "Asymmetric",
            "displayOrder": 40
          }
        ]
      },
      {
        "attributeKey": "stoneSizeCombination",
        "displayOrder": 30,
        "options": [
          {
            "value": "equal-size",
            "label": "Equal Size",
            "displayOrder": 10
          },
          {
            "value": "graduated-size",
            "label": "Graduated Size",
            "displayOrder": 20
          },
          {
            "value": "contrasting-size",
            "label": "Contrasting Size",
            "displayOrder": 30
          }
        ]
      }
    ],
    "cocktail-rings": [
      {
        "attributeKey": "cocktailRingStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "statement",
            "label": "Statement",
            "displayOrder": 10
          },
          {
            "value": "vintage-inspired",
            "label": "Vintage-Inspired",
            "displayOrder": 20
          },
          {
            "value": "floral",
            "label": "Floral",
            "displayOrder": 30
          },
          {
            "value": "geometric",
            "label": "Geometric",
            "displayOrder": 40
          },
          {
            "value": "modern",
            "label": "Modern",
            "displayOrder": 50
          },
          {
            "value": "sculptural",
            "label": "Sculptural",
            "displayOrder": 60
          },
          {
            "value": "art-deco",
            "label": "Art Deco",
            "displayOrder": 70
          },
          {
            "value": "nature-inspired",
            "label": "Nature-Inspired",
            "displayOrder": 80
          }
        ]
      },
      {
        "attributeKey": "centerStoneType",
        "displayOrder": 20,
        "options": [
          {
            "value": "single-stone",
            "label": "Single Stone",
            "displayOrder": 10
          },
          {
            "value": "multiple-stones",
            "label": "Multiple Stones",
            "displayOrder": 20
          },
          {
            "value": "cluster",
            "label": "Cluster",
            "displayOrder": 30
          }
        ]
      }
    ]
  },
  "earrings": {
    "stud-earrings": [
      {
        "attributeKey": "studEarringStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "classic",
            "label": "Classic",
            "displayOrder": 10
          },
          {
            "value": "solitaire",
            "label": "Solitaire",
            "displayOrder": 20
          },
          {
            "value": "halo",
            "label": "Halo",
            "displayOrder": 30
          },
          {
            "value": "cluster",
            "label": "Cluster",
            "displayOrder": 40
          },
          {
            "value": "floral",
            "label": "Floral",
            "displayOrder": 50
          },
          {
            "value": "geometric",
            "label": "Geometric",
            "displayOrder": 60
          }
        ]
      },
      {
        "attributeKey": "studShape",
        "displayOrder": 20,
        "options": [
          {
            "value": "round",
            "label": "Round",
            "displayOrder": 10
          },
          {
            "value": "square",
            "label": "Square",
            "displayOrder": 20
          },
          {
            "value": "oval",
            "label": "Oval",
            "displayOrder": 30
          },
          {
            "value": "flower",
            "label": "Flower",
            "displayOrder": 40
          },
          {
            "value": "star",
            "label": "Star",
            "displayOrder": 50
          },
          {
            "value": "heart",
            "label": "Heart",
            "displayOrder": 60
          },
          {
            "value": "geometric",
            "label": "Geometric",
            "displayOrder": 70
          }
        ]
      },
      {
        "attributeKey": "stoneArrangement",
        "displayOrder": 30,
        "options": [
          {
            "value": "single-stone",
            "label": "Single Stone",
            "displayOrder": 10
          },
          {
            "value": "multi-stone",
            "label": "Multi-Stone",
            "displayOrder": 20
          },
          {
            "value": "symmetrical",
            "label": "Symmetrical",
            "displayOrder": 30
          },
          {
            "value": "asymmetrical",
            "label": "Asymmetrical",
            "displayOrder": 40
          }
        ]
      },
      {
        "attributeKey": "backingType",
        "displayOrder": 40,
        "options": [
          {
            "value": "push-back",
            "label": "Push Back",
            "displayOrder": 10
          },
          {
            "value": "screw-back",
            "label": "Screw Back",
            "displayOrder": 20
          }
        ]
      }
    ],
    "hoops-huggies-earrings": [
      {
        "attributeKey": "hoopStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "classic",
            "label": "Classic",
            "displayOrder": 10
          },
          {
            "value": "huggie",
            "label": "Huggie",
            "displayOrder": 20
          },
          {
            "value": "inside-out",
            "label": "Inside-Out",
            "displayOrder": 30
          },
          {
            "value": "graduated",
            "label": "Graduated",
            "displayOrder": 40
          },
          {
            "value": "chunky",
            "label": "Chunky",
            "displayOrder": 50
          },
          {
            "value": "statement",
            "label": "Statement",
            "displayOrder": 60
          }
        ]
      },
      {
        "attributeKey": "hoopShape",
        "displayOrder": 20,
        "options": [
          {
            "value": "round",
            "label": "Round",
            "displayOrder": 10
          },
          {
            "value": "oval",
            "label": "Oval",
            "displayOrder": 20
          },
          {
            "value": "square",
            "label": "Square",
            "displayOrder": 30
          },
          {
            "value": "rectangular",
            "label": "Rectangular",
            "displayOrder": 40
          },
          {
            "value": "geometric",
            "label": "Geometric",
            "displayOrder": 50
          },
          {
            "value": "teardrop",
            "label": "Teardrop",
            "displayOrder": 60
          }
        ]
      },
      {
        "attributeKey": "hoopDiameter",
        "displayOrder": 30,
        "options": [
          {
            "value": "8-mm",
            "label": "8 mm",
            "displayOrder": 10
          },
          {
            "value": "10-mm",
            "label": "10 mm",
            "displayOrder": 20
          },
          {
            "value": "12-mm",
            "label": "12 mm",
            "displayOrder": 30
          },
          {
            "value": "15-mm",
            "label": "15 mm",
            "displayOrder": 40
          },
          {
            "value": "20-mm",
            "label": "20 mm",
            "displayOrder": 50
          },
          {
            "value": "25-mm",
            "label": "25 mm",
            "displayOrder": 60
          },
          {
            "value": "30-mm-and-above",
            "label": "30 mm & Above",
            "displayOrder": 70
          }
        ]
      }
    ],
    "drop-dangle-earrings": [
      {
        "attributeKey": "dropEarringStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "solitaire-drop",
            "label": "Solitaire Drop",
            "displayOrder": 10
          },
          {
            "value": "linear-drop",
            "label": "Linear Drop",
            "displayOrder": 20
          },
          {
            "value": "graduated",
            "label": "Graduated",
            "displayOrder": 30
          },
          {
            "value": "floral",
            "label": "Floral",
            "displayOrder": 40
          },
          {
            "value": "geometric",
            "label": "Geometric",
            "displayOrder": 50
          },
          {
            "value": "cluster",
            "label": "Cluster",
            "displayOrder": 60
          },
          {
            "value": "chandelier",
            "label": "Chandelier",
            "displayOrder": 70
          }
        ]
      },
      {
        "attributeKey": "dropDesign",
        "displayOrder": 20,
        "options": [
          {
            "value": "single-drop",
            "label": "Single Drop",
            "displayOrder": 10
          },
          {
            "value": "double-drop",
            "label": "Double Drop",
            "displayOrder": 20
          },
          {
            "value": "triple-drop",
            "label": "Triple Drop",
            "displayOrder": 30
          },
          {
            "value": "multi-level",
            "label": "Multi-Level",
            "displayOrder": 40
          }
        ]
      },
      {
        "attributeKey": "dropShape",
        "displayOrder": 30,
        "options": [
          {
            "value": "round",
            "label": "Round",
            "displayOrder": 10
          },
          {
            "value": "oval",
            "label": "Oval",
            "displayOrder": 20
          },
          {
            "value": "pear",
            "label": "Pear",
            "displayOrder": 30
          },
          {
            "value": "teardrop",
            "label": "Teardrop",
            "displayOrder": 40
          },
          {
            "value": "marquise",
            "label": "Marquise",
            "displayOrder": 50
          },
          {
            "value": "geometric",
            "label": "Geometric",
            "displayOrder": 60
          },
          {
            "value": "floral",
            "label": "Floral",
            "displayOrder": 70
          }
        ]
      },
      {
        "attributeKey": "earringLength",
        "displayOrder": 40,
        "options": [
          {
            "value": "short",
            "label": "Short",
            "displayOrder": 10
          },
          {
            "value": "medium",
            "label": "Medium",
            "displayOrder": 20
          },
          {
            "value": "long",
            "label": "Long",
            "displayOrder": 30
          },
          {
            "value": "extra-long",
            "label": "Extra Long",
            "displayOrder": 40
          }
        ]
      },
      {
        "attributeKey": "backingType",
        "displayOrder": 50,
        "options": [
          {
            "value": "push-back",
            "label": "Push Back",
            "displayOrder": 10
          },
          {
            "value": "screw-back",
            "label": "Screw Back",
            "displayOrder": 20
          }
        ]
      }
    ],
    "cocktail-statement-earrings": [
      {
        "attributeKey": "statementEarringStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "statement",
            "label": "Statement",
            "displayOrder": 10
          },
          {
            "value": "cocktail",
            "label": "Cocktail",
            "displayOrder": 20
          },
          {
            "value": "chandelier",
            "label": "Chandelier",
            "displayOrder": 30
          },
          {
            "value": "sculptural",
            "label": "Sculptural",
            "displayOrder": 40
          },
          {
            "value": "geometric",
            "label": "Geometric",
            "displayOrder": 50
          },
          {
            "value": "floral",
            "label": "Floral",
            "displayOrder": 60
          },
          {
            "value": "vintage-inspired",
            "label": "Vintage-Inspired",
            "displayOrder": 70
          }
        ]
      },
      {
        "attributeKey": "designTheme",
        "displayOrder": 20,
        "options": [
          {
            "value": "art-deco",
            "label": "Art Deco",
            "displayOrder": 10
          },
          {
            "value": "nature-inspired",
            "label": "Nature-Inspired",
            "displayOrder": 20
          },
          {
            "value": "abstract",
            "label": "Abstract",
            "displayOrder": 30
          },
          {
            "value": "modern",
            "label": "Modern",
            "displayOrder": 40
          },
          {
            "value": "vintage",
            "label": "Vintage",
            "displayOrder": 50
          },
          {
            "value": "contemporary",
            "label": "Contemporary",
            "displayOrder": 60
          }
        ]
      },
      {
        "attributeKey": "backingType",
        "displayOrder": 30,
        "options": [
          {
            "value": "push-back",
            "label": "Push Back",
            "displayOrder": 10
          },
          {
            "value": "screw-back",
            "label": "Screw Back",
            "displayOrder": 20
          }
        ]
      }
    ]
  },
  "necklaces": {
    "tennis-necklaces": [
      {
        "attributeKey": "tennisNecklaceStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "classic",
            "label": "Classic",
            "displayOrder": 10
          },
          {
            "value": "graduated",
            "label": "Graduated",
            "displayOrder": 20
          },
          {
            "value": "multi-row",
            "label": "Multi-Row",
            "displayOrder": 30
          },
          {
            "value": "alternating",
            "label": "Alternating",
            "displayOrder": 40
          },
          {
            "value": "fancy-shape",
            "label": "Fancy Shape",
            "displayOrder": 50
          }
        ]
      },
      {
        "attributeKey": "diamondArrangement",
        "displayOrder": 20,
        "options": [
          {
            "value": "single-row",
            "label": "Single Row",
            "displayOrder": 10
          },
          {
            "value": "double-row",
            "label": "Double Row",
            "displayOrder": 20
          },
          {
            "value": "triple-row",
            "label": "Triple Row",
            "displayOrder": 30
          },
          {
            "value": "multi-row",
            "label": "Multi-Row",
            "displayOrder": 40
          }
        ]
      },
      {
        "attributeKey": "diamondShapePattern",
        "displayOrder": 30,
        "options": [
          {
            "value": "uniform-shape",
            "label": "Uniform Shape",
            "displayOrder": 10
          },
          {
            "value": "alternating-shapes",
            "label": "Alternating Shapes",
            "displayOrder": 20
          },
          {
            "value": "mixed-shapes",
            "label": "Mixed Shapes",
            "displayOrder": 30
          }
        ]
      },
      {
        "attributeKey": "diamondCoverage",
        "displayOrder": 40,
        "options": [
          {
            "value": "full-coverage",
            "label": "Full Coverage",
            "displayOrder": 10
          },
          {
            "value": "partial-coverage",
            "label": "Partial Coverage",
            "displayOrder": 20
          }
        ]
      }
    ],
    "layered-necklaces": [
      {
        "attributeKey": "layerStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "double-layer",
            "label": "Double Layer",
            "displayOrder": 10
          },
          {
            "value": "triple-layer",
            "label": "Triple Layer",
            "displayOrder": 20
          },
          {
            "value": "multi-layer",
            "label": "Multi-Layer",
            "displayOrder": 30
          }
        ]
      }
    ],
    "solitaire-pendant-necklaces": [
      {
        "attributeKey": "pendantStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "classic-solitaire",
            "label": "Classic Solitaire",
            "displayOrder": 10
          },
          {
            "value": "halo",
            "label": "Halo",
            "displayOrder": 20
          },
          {
            "value": "hidden-halo",
            "label": "Hidden Halo",
            "displayOrder": 30
          },
          {
            "value": "bezel",
            "label": "Bezel",
            "displayOrder": 40
          },
          {
            "value": "east-west",
            "label": "East-West",
            "displayOrder": 50
          },
          {
            "value": "three-stone",
            "label": "Three-Stone",
            "displayOrder": 60
          }
        ]
      },
      {
        "attributeKey": "pendantShape",
        "displayOrder": 20,
        "options": [
          {
            "value": "round",
            "label": "Round",
            "displayOrder": 10
          },
          {
            "value": "oval",
            "label": "Oval",
            "displayOrder": 20
          },
          {
            "value": "pear",
            "label": "Pear",
            "displayOrder": 30
          },
          {
            "value": "princess",
            "label": "Princess",
            "displayOrder": 40
          },
          {
            "value": "emerald",
            "label": "Emerald",
            "displayOrder": 50
          },
          {
            "value": "marquise",
            "label": "Marquise",
            "displayOrder": 60
          },
          {
            "value": "heart",
            "label": "Heart",
            "displayOrder": 70
          },
          {
            "value": "radiant",
            "label": "Radiant",
            "displayOrder": 80
          },
          {
            "value": "cushion",
            "label": "Cushion",
            "displayOrder": 90
          },
          {
            "value": "asscher",
            "label": "Asscher",
            "displayOrder": 100
          }
        ]
      },
      {
        "attributeKey": "pendantOrientation",
        "displayOrder": 30,
        "options": [
          {
            "value": "vertical",
            "label": "Vertical",
            "displayOrder": 10
          },
          {
            "value": "horizontal",
            "label": "Horizontal",
            "displayOrder": 20
          },
          {
            "value": "east-west",
            "label": "East-West",
            "displayOrder": 30
          }
        ]
      },
      {
        "attributeKey": "pendantSetting",
        "displayOrder": 40,
        "options": [
          {
            "value": "4-prong",
            "label": "4-Prong",
            "displayOrder": 10
          },
          {
            "value": "6-prong",
            "label": "6-Prong",
            "displayOrder": 20
          },
          {
            "value": "bezel",
            "label": "Bezel",
            "displayOrder": 30
          },
          {
            "value": "basket",
            "label": "Basket",
            "displayOrder": 40
          },
          {
            "value": "martini",
            "label": "Martini",
            "displayOrder": 50
          }
        ]
      },
      {
        "attributeKey": "pendantDesign",
        "displayOrder": 50,
        "options": [
          {
            "value": "minimalist",
            "label": "Minimalist",
            "displayOrder": 10
          },
          {
            "value": "geometric",
            "label": "Geometric",
            "displayOrder": 20
          },
          {
            "value": "floral",
            "label": "Floral",
            "displayOrder": 30
          },
          {
            "value": "modern",
            "label": "Modern",
            "displayOrder": 40
          },
          {
            "value": "vintage-inspired",
            "label": "Vintage-Inspired",
            "displayOrder": 50
          }
        ]
      },
      {
        "attributeKey": "chainStyle",
        "displayOrder": 60,
        "options": [
          {
            "value": "cable",
            "label": "Cable",
            "displayOrder": 10
          },
          {
            "value": "box",
            "label": "Box",
            "displayOrder": 20
          },
          {
            "value": "rope",
            "label": "Rope",
            "displayOrder": 30
          },
          {
            "value": "singapore",
            "label": "Singapore",
            "displayOrder": 40
          },
          {
            "value": "wheat",
            "label": "Wheat",
            "displayOrder": 50
          },
          {
            "value": "snake",
            "label": "Snake",
            "displayOrder": 60
          }
        ]
      },
      {
        "attributeKey": "chainThickness",
        "displayOrder": 70,
        "options": [
          {
            "value": "fine",
            "label": "Fine",
            "displayOrder": 10
          },
          {
            "value": "medium",
            "label": "Medium",
            "displayOrder": 20
          },
          {
            "value": "bold",
            "label": "Bold",
            "displayOrder": 30
          }
        ]
      },
      {
        "attributeKey": "pendantBailStyle",
        "displayOrder": 80,
        "options": [
          {
            "value": "fixed-bail",
            "label": "Fixed Bail",
            "displayOrder": 10
          },
          {
            "value": "hinged-bail",
            "label": "Hinged Bail",
            "displayOrder": 20
          },
          {
            "value": "hidden-bail",
            "label": "Hidden Bail",
            "displayOrder": 30
          }
        ]
      }
    ],
    "initial-pendant-necklaces": [
      {
        "attributeKey": "initialStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "single-initial",
            "label": "Single Initial",
            "displayOrder": 10
          },
          {
            "value": "double-initial",
            "label": "Double Initial",
            "displayOrder": 20
          },
          {
            "value": "multiple-initials",
            "label": "Multiple Initials",
            "displayOrder": 30
          }
        ]
      },
      {
        "attributeKey": "pendantStyle",
        "displayOrder": 20,
        "options": [
          {
            "value": "plain",
            "label": "Plain",
            "displayOrder": 10
          },
          {
            "value": "diamond-studded",
            "label": "Diamond-Studded",
            "displayOrder": 20
          },
          {
            "value": "halo",
            "label": "Halo",
            "displayOrder": 30
          }
        ]
      },
      {
        "attributeKey": "personalisationType",
        "displayOrder": 30,
        "options": [
          {
            "value": "initial",
            "label": "Initial",
            "displayOrder": 10
          },
          {
            "value": "name-initials",
            "label": "Name Initials",
            "displayOrder": 20
          },
          {
            "value": "custom-letter",
            "label": "Custom Letter",
            "displayOrder": 30
          }
        ]
      }
    ],
    "statement-necklaces": [
      {
        "attributeKey": "designTheme",
        "displayOrder": 10,
        "options": [
          {
            "value": "nature-inspired",
            "label": "Nature-Inspired",
            "displayOrder": 10
          },
          {
            "value": "geometric",
            "label": "Geometric",
            "displayOrder": 20
          },
          {
            "value": "abstract",
            "label": "Abstract",
            "displayOrder": 30
          },
          {
            "value": "floral",
            "label": "Floral",
            "displayOrder": 40
          },
          {
            "value": "art-deco",
            "label": "Art Deco",
            "displayOrder": 50
          }
        ]
      },
      {
        "attributeKey": "diamondCoverage",
        "displayOrder": 20,
        "options": [
          {
            "value": "full-coverage",
            "label": "Full Coverage",
            "displayOrder": 10
          },
          {
            "value": "partial-coverage",
            "label": "Partial Coverage",
            "displayOrder": 20
          },
          {
            "value": "centre-focused",
            "label": "Centre-Focused",
            "displayOrder": 30
          }
        ]
      }
    ],
    "choker-and-collar-necklaces": [
      {
        "attributeKey": "designStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "minimalist",
            "label": "Minimalist",
            "displayOrder": 10
          },
          {
            "value": "geometric",
            "label": "Geometric",
            "displayOrder": 20
          },
          {
            "value": "floral",
            "label": "Floral",
            "displayOrder": 30
          },
          {
            "value": "vintage-inspired",
            "label": "Vintage-Inspired",
            "displayOrder": 40
          },
          {
            "value": "modern",
            "label": "Modern",
            "displayOrder": 50
          }
        ]
      },
      {
        "attributeKey": "diamondCoverage",
        "displayOrder": 20,
        "options": [
          {
            "value": "full-coverage",
            "label": "Full Coverage",
            "displayOrder": 10
          },
          {
            "value": "partial-coverage",
            "label": "Partial Coverage",
            "displayOrder": 20
          },
          {
            "value": "centre-focused",
            "label": "Centre-Focused",
            "displayOrder": 30
          }
        ]
      },
      {
        "attributeKey": "flexibility",
        "displayOrder": 30,
        "options": [
          {
            "value": "rigid",
            "label": "Rigid",
            "displayOrder": 10
          },
          {
            "value": "flexible",
            "label": "Flexible",
            "displayOrder": 20
          },
          {
            "value": "semi-rigid",
            "label": "Semi-Rigid",
            "displayOrder": 30
          }
        ]
      }
    ],
    "pearl-necklaces": [
      {
        "attributeKey": "pearlType",
        "displayOrder": 10,
        "options": [
          {
            "value": "akoya",
            "label": "Akoya",
            "displayOrder": 10
          },
          {
            "value": "freshwater",
            "label": "Freshwater",
            "displayOrder": 20
          },
          {
            "value": "south-sea",
            "label": "South Sea",
            "displayOrder": 30
          },
          {
            "value": "tahitian",
            "label": "Tahitian",
            "displayOrder": 40
          }
        ]
      },
      {
        "attributeKey": "pearlShape",
        "displayOrder": 20,
        "options": [
          {
            "value": "round",
            "label": "Round",
            "displayOrder": 10
          },
          {
            "value": "near-round",
            "label": "Near-Round",
            "displayOrder": 20
          },
          {
            "value": "oval",
            "label": "Oval",
            "displayOrder": 30
          },
          {
            "value": "baroque",
            "label": "Baroque",
            "displayOrder": 40
          },
          {
            "value": "drop",
            "label": "Drop",
            "displayOrder": 50
          }
        ]
      },
      {
        "attributeKey": "pearlColor",
        "displayOrder": 30,
        "options": [
          {
            "value": "white",
            "label": "White",
            "displayOrder": 10
          },
          {
            "value": "cream",
            "label": "Cream",
            "displayOrder": 20
          },
          {
            "value": "pink",
            "label": "Pink",
            "displayOrder": 30
          },
          {
            "value": "golden",
            "label": "Golden",
            "displayOrder": 40
          },
          {
            "value": "silver",
            "label": "Silver",
            "displayOrder": 50
          },
          {
            "value": "black",
            "label": "Black",
            "displayOrder": 60
          },
          {
            "value": "peacock",
            "label": "Peacock",
            "displayOrder": 70
          }
        ]
      },
      {
        "attributeKey": "designStyle",
        "displayOrder": 40,
        "options": [
          {
            "value": "classic",
            "label": "Classic",
            "displayOrder": 10
          },
          {
            "value": "minimalist",
            "label": "Minimalist",
            "displayOrder": 20
          },
          {
            "value": "modern",
            "label": "Modern",
            "displayOrder": 30
          },
          {
            "value": "vintage-inspired",
            "label": "Vintage-Inspired",
            "displayOrder": 40
          }
        ]
      }
    ],
    "mangalsutra": [
      {
        "attributeKey": "mangalsutraStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "traditional",
            "label": "Traditional",
            "displayOrder": 10
          },
          {
            "value": "modern",
            "label": "Modern",
            "displayOrder": 20
          },
          {
            "value": "minimalist",
            "label": "Minimalist",
            "displayOrder": 30
          },
          {
            "value": "contemporary",
            "label": "Contemporary",
            "displayOrder": 40
          },
          {
            "value": "designer",
            "label": "Designer",
            "displayOrder": 50
          }
        ]
      },
      {
        "attributeKey": "pendantStyle",
        "displayOrder": 20,
        "options": [
          {
            "value": "solitaire",
            "label": "Solitaire",
            "displayOrder": 10
          },
          {
            "value": "halo",
            "label": "Halo",
            "displayOrder": 20
          },
          {
            "value": "floral",
            "label": "Floral",
            "displayOrder": 30
          },
          {
            "value": "geometric",
            "label": "Geometric",
            "displayOrder": 40
          },
          {
            "value": "heart",
            "label": "Heart",
            "displayOrder": 50
          },
          {
            "value": "symbolic",
            "label": "Symbolic",
            "displayOrder": 60
          }
        ]
      },
      {
        "attributeKey": "chainDesign",
        "displayOrder": 30,
        "options": [
          {
            "value": "black-bead-chain",
            "label": "Black Bead Chain",
            "displayOrder": 10
          },
          {
            "value": "gold-chain",
            "label": "Gold Chain",
            "displayOrder": 20
          },
          {
            "value": "diamond-chain",
            "label": "Diamond Chain",
            "displayOrder": 30
          },
          {
            "value": "mixed-chain",
            "label": "Mixed Chain",
            "displayOrder": 40
          }
        ]
      }
    ]
  },
  "bracelets": {
    "tennis-bracelets": [
      {
        "attributeKey": "tennisBraceletStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "classic",
            "label": "Classic",
            "displayOrder": 10
          },
          {
            "value": "bezel-set",
            "label": "Bezel-Set",
            "displayOrder": 20
          },
          {
            "value": "graduated",
            "label": "Graduated",
            "displayOrder": 30
          },
          {
            "value": "multi-row",
            "label": "Multi-Row",
            "displayOrder": 40
          },
          {
            "value": "alternating",
            "label": "Alternating",
            "displayOrder": 50
          },
          {
            "value": "fancy-shape",
            "label": "Fancy Shape",
            "displayOrder": 60
          }
        ]
      },
      {
        "attributeKey": "diamondArrangement",
        "displayOrder": 20,
        "options": [
          {
            "value": "single-row",
            "label": "Single Row",
            "displayOrder": 10
          },
          {
            "value": "double-row",
            "label": "Double Row",
            "displayOrder": 20
          },
          {
            "value": "triple-row",
            "label": "Triple Row",
            "displayOrder": 30
          },
          {
            "value": "multi-row",
            "label": "Multi-Row",
            "displayOrder": 40
          }
        ]
      },
      {
        "attributeKey": "diamondShapePattern",
        "displayOrder": 30,
        "options": [
          {
            "value": "uniform-shape",
            "label": "Uniform Shape",
            "displayOrder": 10
          },
          {
            "value": "alternating-shapes",
            "label": "Alternating Shapes",
            "displayOrder": 20
          },
          {
            "value": "mixed-shapes",
            "label": "Mixed Shapes",
            "displayOrder": 30
          }
        ]
      }
    ],
    "cuff-bracelet-bangles": [
      {
        "attributeKey": "cuffBraceletStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "classic",
            "label": "Classic",
            "displayOrder": 10
          },
          {
            "value": "open-cuff",
            "label": "Open Cuff",
            "displayOrder": 20
          },
          {
            "value": "hinged-bangle",
            "label": "Hinged Bangle",
            "displayOrder": 30
          },
          {
            "value": "closed-bangle",
            "label": "Closed Bangle",
            "displayOrder": 40
          },
          {
            "value": "diamond-cuff",
            "label": "Diamond Cuff",
            "displayOrder": 50
          },
          {
            "value": "statement",
            "label": "Statement",
            "displayOrder": 60
          }
        ]
      },
      {
        "attributeKey": "braceletShape",
        "displayOrder": 20,
        "options": [
          {
            "value": "round",
            "label": "Round",
            "displayOrder": 10
          },
          {
            "value": "oval",
            "label": "Oval",
            "displayOrder": 20
          },
          {
            "value": "square",
            "label": "Square",
            "displayOrder": 30
          }
        ]
      },
      {
        "attributeKey": "diamondCoverage",
        "displayOrder": 30,
        "options": [
          {
            "value": "full-coverage",
            "label": "Full Coverage",
            "displayOrder": 10
          },
          {
            "value": "partial-coverage",
            "label": "Partial Coverage",
            "displayOrder": 20
          },
          {
            "value": "centre-focused",
            "label": "Centre-Focused",
            "displayOrder": 30
          }
        ]
      },
      {
        "attributeKey": "designType",
        "displayOrder": 40,
        "options": [
          {
            "value": "floral",
            "label": "Floral",
            "displayOrder": 10
          },
          {
            "value": "geometric",
            "label": "Geometric",
            "displayOrder": 20
          },
          {
            "value": "heart",
            "label": "Heart",
            "displayOrder": 30
          },
          {
            "value": "infinity",
            "label": "Infinity",
            "displayOrder": 40
          },
          {
            "value": "abstract",
            "label": "Abstract",
            "displayOrder": 50
          }
        ]
      }
    ],
    "chain-bracelets": [
      {
        "attributeKey": "chainStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "cable",
            "label": "Cable",
            "displayOrder": 10
          },
          {
            "value": "box",
            "label": "Box",
            "displayOrder": 20
          },
          {
            "value": "figaro",
            "label": "Figaro",
            "displayOrder": 30
          },
          {
            "value": "rope",
            "label": "Rope",
            "displayOrder": 40
          },
          {
            "value": "paperclip",
            "label": "Paperclip",
            "displayOrder": 50
          },
          {
            "value": "singapore",
            "label": "Singapore",
            "displayOrder": 60
          },
          {
            "value": "curb",
            "label": "Curb",
            "displayOrder": 70
          },
          {
            "value": "wheat",
            "label": "Wheat",
            "displayOrder": 80
          },
          {
            "value": "snake",
            "label": "Snake",
            "displayOrder": 90
          },
          {
            "value": "rolo",
            "label": "Rolo",
            "displayOrder": 100
          }
        ]
      },
      {
        "attributeKey": "braceletDesign",
        "displayOrder": 20,
        "options": [
          {
            "value": "minimalist",
            "label": "Minimalist",
            "displayOrder": 10
          },
          {
            "value": "diamond-accented",
            "label": "Diamond-Accented",
            "displayOrder": 20
          },
          {
            "value": "station",
            "label": "Station",
            "displayOrder": 30
          },
          {
            "value": "link",
            "label": "Link",
            "displayOrder": 40
          },
          {
            "value": "geometric",
            "label": "Geometric",
            "displayOrder": 50
          },
          {
            "value": "statement",
            "label": "Statement",
            "displayOrder": 60
          }
        ]
      },
      {
        "attributeKey": "diamondArrangement",
        "displayOrder": 30,
        "options": [
          {
            "value": "single-stone",
            "label": "Single Stone",
            "displayOrder": 10
          },
          {
            "value": "station-diamonds",
            "label": "Station Diamonds",
            "displayOrder": 20
          },
          {
            "value": "pav-links",
            "label": "Pavé Links",
            "displayOrder": 30
          },
          {
            "value": "fully-diamond-set",
            "label": "Fully Diamond-Set",
            "displayOrder": 40
          }
        ]
      }
    ],
    "charm-bracelets": [
      {
        "attributeKey": "charmBraceletStyle",
        "displayOrder": 10,
        "options": [
          {
            "value": "classic",
            "label": "Classic",
            "displayOrder": 10
          },
          {
            "value": "minimalist",
            "label": "Minimalist",
            "displayOrder": 20
          },
          {
            "value": "modern",
            "label": "Modern",
            "displayOrder": 30
          },
          {
            "value": "personalized",
            "label": "Personalized",
            "displayOrder": 40
          },
          {
            "value": "statement",
            "label": "Statement",
            "displayOrder": 50
          }
        ]
      },
      {
        "attributeKey": "charmType",
        "displayOrder": 20,
        "options": [
          {
            "value": "letter",
            "label": "Letter",
            "displayOrder": 10
          },
          {
            "value": "heart",
            "label": "Heart",
            "displayOrder": 20
          },
          {
            "value": "star",
            "label": "Star",
            "displayOrder": 30
          },
          {
            "value": "floral",
            "label": "Floral",
            "displayOrder": 40
          },
          {
            "value": "symbol",
            "label": "Symbol",
            "displayOrder": 50
          },
          {
            "value": "geometric",
            "label": "Geometric",
            "displayOrder": 60
          },
          {
            "value": "birthstone",
            "label": "Birthstone",
            "displayOrder": 70
          }
        ]
      },
      {
        "attributeKey": "charmArrangement",
        "displayOrder": 30,
        "options": [
          {
            "value": "single-charm",
            "label": "Single Charm",
            "displayOrder": 10
          },
          {
            "value": "multiple-charms",
            "label": "Multiple Charms",
            "displayOrder": 20
          },
          {
            "value": "spaced-charms",
            "label": "Spaced Charms",
            "displayOrder": 30
          },
          {
            "value": "clustered-charms",
            "label": "Clustered Charms",
            "displayOrder": 40
          }
        ]
      },
      {
        "attributeKey": "charmDesign",
        "displayOrder": 40,
        "options": [
          {
            "value": "plain",
            "label": "Plain",
            "displayOrder": 10
          },
          {
            "value": "diamond-accented",
            "label": "Diamond-Accented",
            "displayOrder": 20
          },
          {
            "value": "gemstone",
            "label": "Gemstone",
            "displayOrder": 30
          },
          {
            "value": "pav",
            "label": "Pavé",
            "displayOrder": 40
          },
          {
            "value": "engraved",
            "label": "Engraved",
            "displayOrder": 50
          }
        ]
      }
    ]
  }
};

export function isCoreFilterCategory(slug: CollectionSlug): slug is CoreFilterCategorySlug {
  return slug in CATEGORY_FILTER_ASSIGNMENTS;
}

/**
 * Dynamically resolve effective filters for a category or subcategory route.
 * Main Category = Main Category Filters
 * Subcategory   = Inherited Main Category Filters + Subcategory-Specific Filters
 */
export function resolveFiltersForRoute(
  categorySlug: CollectionSlug,
  subcategorySlug?: string | null,
): ResolvedFilterGroup[] {
  if (!isCoreFilterCategory(categorySlug)) return [];

  const parentAssignments = CATEGORY_FILTER_ASSIGNMENTS[categorySlug] ?? [];
  const subAssignments =
    subcategorySlug && subcategorySlug !== "all"
      ? (SUBCATEGORY_FILTER_ASSIGNMENTS[categorySlug]?.[subcategorySlug] ?? [])
      : [];

  const isSubcategoryView = Boolean(subcategorySlug && subcategorySlug !== "all");
  const seenKeys = new Set<string>();
  const resolved: ResolvedFilterGroup[] = [];

  for (const assignment of [...subAssignments].sort((a, b) => a.displayOrder - b.displayOrder)) {
    const def = FILTER_ATTRIBUTES[assignment.attributeKey];
    if (!def || seenKeys.has(def.key)) continue;
    seenKeys.add(def.key);
    resolved.push({
      key: def.key,
      title: def.label,
      dataType: def.dataType,
      productSpecKey: def.productSpecKey,
      options: assignment.options,
      isInherited: false,
      source: "subcategory",
      displayOrder: assignment.displayOrder,
    });
  }

  for (const assignment of [...parentAssignments].sort((a, b) => a.displayOrder - b.displayOrder)) {
    const def = FILTER_ATTRIBUTES[assignment.attributeKey];
    if (!def || seenKeys.has(def.key)) continue;
    seenKeys.add(def.key);
    resolved.push({
      key: def.key,
      title: def.label,
      dataType: def.dataType,
      productSpecKey: def.productSpecKey,
      options: assignment.options,
      isInherited: isSubcategoryView,
      source: "category",
      displayOrder: isSubcategoryView ? 1000 + assignment.displayOrder : assignment.displayOrder,
    });
  }

  return resolved;
}

function normalizeToken(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/["”]/g, " in")
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeInchesLabel(value: string): string[] {
  const matches = value.match(/\d+(?:\.\d+)?/g);
  if (!matches) return [value.trim()];
  return matches.map((num) => `${num}"`);
}

function parseNumericValues(raw: string | number | null | undefined): number[] {
  if (raw === null || raw === undefined) return [];
  if (typeof raw === "number") return Number.isFinite(raw) ? [raw] : [];
  const matches = raw.match(/\d+(?:\.\d+)?/g);
  if (!matches) return [];
  return matches.map((n) => Number.parseFloat(n)).filter((n) => Number.isFinite(n));
}

function splitSpecList(raw: string | number | null | undefined): string[] {
  if (raw === null || raw === undefined) return [];
  if (typeof raw === "number") return [String(raw)];
  return raw
    .split(/[\/,]/)
    .map((item) => item.replace(/\.\.+/g, "").trim())
    .filter(Boolean);
}

const CATEGORY_TO_STYLE_TOKEN: Record<string, Record<string, string[]>> = {
  rings: {
    "solitaire-rings": ["Solitaire"],
    "eternity-bands": ["Eternity"],
    "fashion-rings": ["Fashion"],
    "toi-et-moi-rings": ["Toi et Moi"],
    "cocktail-rings": ["Cocktail"],
  },
  earrings: {
    "stud-earrings": ["Stud"],
    "hoops-huggies-earrings": ["Hoop", "Huggie"],
    "drop-dangle-earrings": ["Drop", "Dangle"],
    "cocktail-statement-earrings": ["Cocktail", "Statement"],
  },
  necklaces: {
    "tennis-necklaces": ["Tennis"],
    "layered-necklaces": ["Layered"],
    "solitaire-pendant-necklaces": ["Solitaire Pendant"],
    "initial-pendant-necklaces": ["Initial Pendant"],
    "statement-necklaces": ["Statement"],
    "choker-and-collar-necklaces": ["Choker", "Collar"],
    "pearl-necklaces": ["Pearl"],
    mangalsutra: ["Mangalsutra"],
  },
  bracelets: {
    "tennis-bracelets": ["Tennis"],
    "cuff-bracelet-bangles": ["Cuff", "Bangle"],
    "chain-bracelets": ["Chain"],
    "charm-bracelets": ["Charm"],
  },
};

/**
 * Extract real string values for an attribute from a product's actual data.
 * Never fabricates missing attribute values.
 */
function getProductStringValues(product: CollectionProduct, group: ResolvedFilterGroup): string[] {
  const explicit = product.attributes?.[group.key];
  if (explicit && explicit.length > 0) return explicit;

  const specs = product.specifications;
  const variants = product.variantOptions;

  switch (group.key) {
    case "metalColor":
      if (variants?.metalColors?.length) return variants.metalColors;
      return splitSpecList(specs?.metal_color);
    case "metalPurity":
      if (variants?.metalPurities?.length) return variants.metalPurities;
      return splitSpecList(specs?.metal_purity);
    case "diamondClarity":
      if (variants?.diamondClarities?.length) return variants.diamondClarities;
      return splitSpecList(specs?.diamond_clarity);
    case "diamondColor": {
      const tokens = splitSpecList(specs?.diamond_color);
      // Support catalog range token "G..Z" -> include "G" accurately
      return tokens.flatMap((t) => (t.toUpperCase().startsWith("G") ? ["G"] : [t]));
    }
    case "diamondShape":
      return splitSpecList(specs?.diamond_shape);
    case "stoneSetting":
      return splitSpecList(specs?.stone_setting);
    case "ringSize": {
      const raw = variants?.ringSize?.length ? variants.ringSize : splitSpecList(specs?.ring_size);
      return raw.map((size) => (/^us\b/i.test(size.trim()) ? size.trim() : `US ${size.trim()}`));
    }
    case "necklaceLength": {
      const raw = variants?.necklaceLength?.length
        ? variants.necklaceLength
        : splitSpecList(specs?.necklace_length);
      return raw.flatMap(normalizeInchesLabel);
    }
    case "braceletLength": {
      const raw = variants?.braceletLength?.length
        ? variants.braceletLength
        : splitSpecList(specs?.bracelet_length);
      return raw.flatMap(normalizeInchesLabel);
    }
    case "ringStyle":
    case "earringStyle":
    case "necklaceStyle":
    case "braceletStyle": {
      const cat = product.primaryCategory ?? product.collectionSlug;
      if (!cat) return [];
      const subSlug = product.primarySubcategory;
      const bySub = subSlug ? CATEGORY_TO_STYLE_TOKEN[cat]?.[subSlug] : undefined;
      if (bySub) return bySub;
      // Derive from unambiguous product.category label
      const normCat = product.category.toLowerCase();
      if (cat === "rings") {
        if (normCat.includes("solitaire")) return ["Solitaire"];
        if (normCat.includes("eternity")) return ["Eternity"];
        if (normCat.includes("fashion")) return ["Fashion"];
        if (normCat.includes("toi et moi")) return ["Toi et Moi"];
        if (normCat.includes("cocktail")) return ["Cocktail"];
      }
      if (cat === "earrings") {
        if (normCat.includes("stud")) return ["Stud"];
        if (normCat.includes("hoop") || normCat.includes("huggie")) return ["Hoop", "Huggie"];
        if (normCat.includes("drop") || normCat.includes("dangle")) return ["Drop", "Dangle"];
        if (normCat.includes("cocktail") || normCat.includes("statement")) return ["Cocktail", "Statement"];
      }
      if (cat === "necklaces") {
        if (normCat.includes("tennis")) return ["Tennis"];
        if (normCat.includes("layered")) return ["Layered"];
        if (normCat.includes("solitaire pendant")) return ["Solitaire Pendant"];
        if (normCat.includes("initial pendant")) return ["Initial Pendant"];
        if (normCat.includes("statement")) return ["Statement"];
        if (normCat.includes("choker") || normCat.includes("collar")) return ["Choker", "Collar"];
        if (normCat.includes("pearl")) return ["Pearl"];
        if (normCat.includes("mangalsutra")) return ["Mangalsutra"];
      }
      if (cat === "bracelets") {
        if (normCat.includes("tennis")) return ["Tennis"];
        if (normCat.includes("cuff") || normCat.includes("bangle")) return ["Cuff", "Bangle"];
        if (normCat.includes("chain")) return ["Chain"];
        if (normCat.includes("charm")) return ["Charm"];
      }
      return [];
    }
    default:
      if (group.productSpecKey && group.productSpecKey !== "price") {
        return splitSpecList(specs?.[group.productSpecKey]);
      }
      return [];
  }
}

function matchesNumericOption(value: number, option: FilterOptionConfig): boolean {
  if (option.min !== undefined && value < option.min) return false;
  if (option.max !== undefined && value > option.max) return false;
  return true;
}

/**
 * Evaluate whether a product matches ANY selected option within a single filter group (OR logic).
 * Missing attributes STRICTLY return false so unpopulated products never falsely match.
 */
export function productMatchesFilterGroup(
  product: CollectionProduct,
  group: ResolvedFilterGroup,
  selectedOptionValues: string[],
): boolean {
  if (selectedOptionValues.length === 0) return true;

  const selectedOptions = group.options.filter((opt) => selectedOptionValues.includes(opt.value));
  if (selectedOptions.length === 0) return true;

  if (group.dataType === "price_range") {
    if (typeof product.price !== "number" || !Number.isFinite(product.price)) return false;
    return selectedOptions.some((opt) => matchesNumericOption(product.price, opt));
  }

  if (group.dataType === "weight_range") {
    const specVal =
      group.productSpecKey && group.productSpecKey !== "price"
        ? product.specifications?.[group.productSpecKey]
        : undefined;
    const explicit = product.attributes?.[group.key];
    const numericCandidates = [
      ...parseNumericValues(specVal),
      ...(explicit ? explicit.flatMap((v) => parseNumericValues(v)) : []),
    ];
    if (numericCandidates.length === 0) return false;
    return selectedOptions.some((opt) =>
      numericCandidates.some((num) => matchesNumericOption(num, opt)),
    );
  }

  const productValues = getProductStringValues(product, group);
  if (productValues.length === 0) return false;

  const normalizedProductValues = new Set(productValues.map(normalizeToken));
  return selectedOptions.some((opt) => {
    const optNorm = normalizeToken(opt.label);
    const valNorm = normalizeToken(opt.value);
    if (normalizedProductValues.has(optNorm) || normalizedProductValues.has(valNorm)) return true;
    // Handle purity alias e.g. "18KT" vs "18K"
    if (group.key === "metalPurity") {
      const strippedOpt = optNorm.replace(/kt?$/, "k");
      for (const pv of normalizedProductValues) {
        if (pv.replace(/kt?$/, "k") === strippedOpt) return true;
      }
    }
    return false;
  });
}

export function productMatchesAllFilters(
  product: CollectionProduct,
  groups: ResolvedFilterGroup[],
  selectedFilters: Record<string, string[]>,
): boolean {
  return groups.every((group) => {
    const selected = selectedFilters[group.key];
    if (!selected || selected.length === 0) return true;
    return productMatchesFilterGroup(product, group, selected);
  });
}

/**
 * Compute per-option counts across a product set using real attribute matching.
 */
export function countProductsForOption(
  products: CollectionProduct[],
  group: ResolvedFilterGroup,
  optionValue: string,
): number {
  let count = 0;
  for (const product of products) {
    if (productMatchesFilterGroup(product, group, [optionValue])) {
      count += 1;
    }
  }
  return count;
}

/**
 * Parse and strictly validate incoming URL search parameters against the active route's filters.
 * Invalid keys and invalid option values are safely ignored.
 */
export function parseFilterSearchParams(
  search: string,
  groups: ResolvedFilterGroup[],
): Record<string, string[]> {
  const params = new URLSearchParams(search);
  const parsed: Record<string, string[]> = {};
  for (const group of groups) {
    const raw = params.get(group.key);
    if (!raw) continue;
    const validSet = new Set(group.options.map((o) => o.value));
    const values = raw
      .split(",")
      .map((v) => v.trim())
      .filter((v, idx, arr) => validSet.has(v) && arr.indexOf(v) === idx);
    if (values.length > 0) {
      parsed[group.key] = values;
    }
  }
  return parsed;
}

export function countActiveFilterSelections(selected: Record<string, string[]>): number {
  return Object.values(selected).reduce((sum, list) => sum + list.length, 0);
}
