import json
import re
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}


def col_to_idx(col: str) -> int:
    idx = 0
    for ch in col:
        if ch.isalpha():
            idx = idx * 26 + (ord(ch.upper()) - ord("A") + 1)
    return idx - 1


def slugify(value: str) -> str:
    s = value.lower().strip()
    s = s.replace(",", "")
    s = s.replace("&", "and")
    s = s.replace('"', "-in")
    s = s.replace("–", "-").replace("—", "-")
    s = re.sub(r"[^a-z0-9.]+", "-", s)
    s = re.sub(r"\.+", "-", s)
    s = re.sub(r"-+", "-", s).strip("-")
    return s


def read_xlsx(path: str):
    with zipfile.ZipFile(path) as z:
        shared = []
        if "xl/sharedStrings.xml" in z.namelist():
            sroot = ET.fromstring(z.read("xl/sharedStrings.xml"))
            for si in sroot.findall("m:si", NS):
                parts = [t.text or "" for t in si.iter("{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t")]
                shared.append("".join(parts))

        wroot = ET.fromstring(z.read("xl/workbook.xml"))
        rroot = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
        rid_to_target = {r.get("Id"): r.get("Target") for r in rroot}

        sheets = {}
        for sh in wroot.findall(".//m:sheet", NS):
            name = sh.get("name")
            rid = sh.get("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id")
            target = rid_to_target[rid].lstrip("/")
            if not target.startswith("xl/"):
                target = "xl/" + target
            shroot = ET.fromstring(z.read(target))
            rows_data = []
            for row in shroot.findall(".//m:sheetData/m:row", NS):
                rnum = int(row.get("r"))
                cells = {}
                max_c = -1
                for c in row.findall("m:c", NS):
                    ref = c.get("r")
                    col_letters = "".join(ch for ch in ref if ch.isalpha())
                    cidx = col_to_idx(col_letters)
                    ctype = c.get("t")
                    v = c.find("m:v", NS)
                    isel = c.find("m:is", NS)
                    val = ""
                    if ctype == "s" and v is not None:
                        val = shared[int(v.text)]
                    elif ctype == "inlineStr" and isel is not None:
                        val = "".join(t.text or "" for t in isel.iter("{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t"))
                    elif v is not None:
                        val = v.text or ""
                    if val != "":
                        cells[cidx] = val
                        if cidx > max_c:
                            max_c = cidx
                if cells:
                    rows_data.append({"row": rnum, "cells": [cells.get(i, "") for i in range(max_c + 1)]})
            sheets[name] = rows_data
        return sheets


SPELLING_FIXES = {
    "Rediant": "Radiant",
    "Marqusie": "Marquise",
    "Buggute": "Baguette",
    "Hiden Halo": "Hidden Halo",
    "Micro Pave..": "Micro Pave",
    "coloured diamond and diamond": "Coloured Diamond & Diamond",
}

SUBCATEGORY_MAP = {
    "rings": {
        "Solitaire Rings": "solitaire-rings",
        "Eternity Bands": "eternity-bands",
        "Fashion Rings": "fashion-rings",
        "Toi et Moi Rings": "toi-et-moi-rings",
        "Cocktail Rings": "cocktail-rings",
    },
    "earrings": {
        "Stud Earrings": "stud-earrings",
        "Hoop & Huggie Earrings": "hoops-huggies-earrings",
        "Drop & Dangle Earrings": "drop-dangle-earrings",
        "Statement & Cocktail Earrings": "cocktail-statement-earrings",
    },
    "necklaces": {
        "Tennis Necklaces": "tennis-necklaces",
        "Layer Necklaces": "layered-necklaces",
        "Solitaire Pendant Necklaces": "solitaire-pendant-necklaces",
        "Initial Pendant Necklaces": "initial-pendant-necklaces",
        "Statement Necklaces": "statement-necklaces",
        "Choker & Collar Necklaces": "choker-and-collar-necklaces",
        "Pearl Necklaces": "pearl-necklaces",
        "Mangalsutra Necklaces": "mangalsutra",
    },
    "bracelets": {
        "Tennis Bracelets": "tennis-bracelets",
        "Cuff Bracelets & Bangles": "cuff-bracelet-bangles",
        "Chain Bracelets": "chain-bracelets",
        "Charm Bracelets": "charm-bracelets",
    },
}

SHEET_TO_SLUG = {
    "RINGS": "rings",
    "EARRINGS": "earrings",
    "NECKLACES": "necklaces",
    "BRACELETS": "bracelets",
}


def parse_options(raw: str, attr_name: str):
    raw = raw.strip()
    if attr_name == "Ring Size":
        # "US - 5/5.5/6/6.5/7/7.5/8/8.5"
        cleaned = re.sub(r"^US\s*-\s*", "", raw, flags=re.I)
        return [f"US {p.strip()}" for p in cleaned.split("/") if p.strip()]
    if attr_name in ("Total Diamond Weight", "Gemstone Weight", "Price"):
        return [re.sub(r"\s+", " ", p.strip()) for p in raw.split("/") if p.strip()]
    if attr_name == "Center Stone Weight":
        # Comma-separated ranges like "0.50–0.74 CT, ..."
        return [re.sub(r"\s+", " ", p.strip()) for p in raw.split(",") if p.strip()]
    if "/" in raw and "," not in raw:
        parts = raw.split("/")
    else:
        parts = raw.split(",")
    opts = []
    seen = set()
    for p in parts:
        cleaned = re.sub(r"\s+", " ", p.strip()).rstrip(".").strip()
        if not cleaned:
            continue
        # Apply spelling fixes preserving raw Excel record
        cleaned = SPELLING_FIXES.get(cleaned, SPELLING_FIXES.get(p.strip(), cleaned))
        if cleaned not in seen:
            seen.add(cleaned)
            opts.append(cleaned)
    return opts


def parse_range(label: str, is_price: bool):
    """Parse numeric min/max bounds for Price or Carat Weight option labels."""
    clean = label.replace(",", "").replace("$", "").strip()
    if is_price:
        m_under = re.match(r"^Under\s+(\d+(?:\.\d+)?)$", clean, re.I)
        if m_under:
            return (None, float(m_under.group(1)) - 0.01)
        m_above = re.match(r"^(\d+(?:\.\d+)?)\s*&\s*Above$", clean, re.I)
        if m_above:
            return (float(m_above.group(1)), None)
        m_between = re.match(r"^(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)$", clean)
        if m_between:
            return (float(m_between.group(1)), float(m_between.group(2)) + 0.99)
    else:
        no_unit = re.sub(r"\s*CT\b", "", clean, flags=re.I).strip()
        m_above = re.match(r"^(\d+(?:\.\d+)?)\s*&\s*Above$", no_unit, re.I)
        if m_above:
            return (float(m_above.group(1)), None)
        m_between = re.match(r"^(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)$", no_unit)
        if m_between:
            return (float(m_between.group(1)), float(m_between.group(2)))
    return (None, None)


def resolve_attribute_identity(cat_slug: str, sub_slug: str | None, raw_attr: str):
    """
    Map Excel attribute name -> (internalKey, displayLabel, dataType, productSpecKey).
    Handles known Excel naming inconsistencies and parent/child semantic overlaps cleanly.
    """
    attr = re.sub(r"\s+", " ", raw_attr.strip())
    if attr == "cocktail Ring Style":
        attr = "Cocktail Ring Style"

    # Known Excel naming bug: Bracelets sheet Row 11 labels Bracelet Length as "Necklace Length"
    if cat_slug == "bracelets" and sub_slug is None and attr == "Necklace Length":
        return ("braceletLength", "Bracelet Length", "enum", "bracelet_length")

    # Semantic overlaps between parent and subcategory (distinct keys & clear labels!)
    if sub_slug == "fashion-rings" and attr == "Ring Style":
        return ("fashionRingStyle", "Fashion Ring Style", "enum", None)
    if sub_slug == "drop-dangle-earrings" and attr == "Earring Style":
        return ("dropEarringStyle", "Drop Earring Style", "enum", None)
    if sub_slug == "cocktail-statement-earrings" and attr == "Earring Style":
        return ("statementEarringStyle", "Statement Earring Style", "enum", None)
    if sub_slug == "cuff-bracelet-bangles" and attr == "Bracelet Style":
        return ("cuffBraceletStyle", "Cuff & Bangle Style", "enum", None)

    # Exact key map for all standard & subcategory attributes
    exact = {
        "Metal Color": ("metalColor", "Metal Color", "enum", "metal_color"),
        "Metal Purity": ("metalPurity", "Metal Purity", "enum", "metal_purity"),
        "Diamond Shape": ("diamondShape", "Diamond Shape", "enum", "diamond_shape"),
        "Diamond Color": ("diamondColor", "Diamond Color", "enum", "diamond_color"),
        "Fancy Diamond Color": ("fancyDiamondColor", "Fancy Diamond Color", "enum", None),
        "Diamond Clarity": ("diamondClarity", "Diamond Clarity", "enum", "diamond_clarity"),
        "Total Diamond Weight": ("totalDiamondWeight", "Total Diamond Weight", "weight_range", "total_diamond_weight"),
        "Ring Style": ("ringStyle", "Ring Style", "enum", None),
        "Ring Size": ("ringSize", "Ring Size", "enum", "ring_size"),
        "Earring Style": ("earringStyle", "Earring Style", "enum", None),
        "Necklace Style": ("necklaceStyle", "Necklace Style", "enum", None),
        "Necklace Length": ("necklaceLength", "Necklace Length", "enum", "necklace_length"),
        "Bracelet Style": ("braceletStyle", "Bracelet Style", "enum", None),
        "Price": ("price", "Price", "price_range", "price"),
        "Color Intensity": ("colorIntensity", "Color Intensity", "enum", None),
        "Gemstone Type": ("gemstoneType", "Gemstone Type", "enum", None),
        "Gemstone Shape": ("gemstoneShape", "Gemstone Shape", "enum", None),
        "Gemstone Weight": ("gemstoneWeight", "Gemstone Weight", "weight_range", None),
        "Stone Setting": ("stoneSetting", "Stone Setting", "enum", "stone_setting"),
        "Solitaire Style": ("solitaireStyle", "Solitaire Style", "enum", None),
        "Center Stone Weight": ("centerStoneWeight", "Center Stone Weight", "weight_range", "center_stone_weight"),
        "Side Stones": ("sideStones", "Side Stones", "enum", None),
        "Prong Style": ("prongStyle", "Prong Style", "enum", None),
        "Eternity Type": ("eternityType", "Eternity Type", "enum", None),
        "Diamond Arrangement": ("diamondArrangement", "Diamond Arrangement", "enum", None),
        "Band Style": ("bandStyle", "Band Style", "enum", None),
        "Diamond Coverage": ("diamondCoverage", "Diamond Coverage", "enum", None),
        "Band Width": ("bandWidth", "Band Width", "enum", None),
        "Design Type": ("designType", "Design Type", "enum", None),
        "Stone Combination": ("stoneCombination", "Stone Combination", "enum", None),
        "Stone Arrangement": ("stoneArrangement", "Stone Arrangement", "enum", None),
        "Stone Size Combination": ("stoneSizeCombination", "Stone Size Combination", "enum", None),
        "Cocktail Ring Style": ("cocktailRingStyle", "Cocktail Ring Style", "enum", None),
        "Center Stone Type": ("centerStoneType", "Center Stone Type", "enum", None),
        "Stud Earring Style": ("studEarringStyle", "Stud Earring Style", "enum", None),
        "Stud Shape": ("studShape", "Stud Shape", "enum", None),
        "Backing Type": ("backingType", "Backing Type", "enum", None),
        "Hoop Style": ("hoopStyle", "Hoop Style", "enum", None),
        "Hoop Shape": ("hoopShape", "Hoop Shape", "enum", None),
        "Hoop Diameter": ("hoopDiameter", "Hoop Diameter", "enum", None),
        "Drop Design": ("dropDesign", "Drop Design", "enum", None),
        "Drop Shape": ("dropShape", "Drop Shape", "enum", None),
        "Earring Length": ("earringLength", "Earring Length", "enum", "earrings_length"),
        "Design Theme": ("designTheme", "Design Theme", "enum", None),
        "Tennis Necklace Style": ("tennisNecklaceStyle", "Tennis Necklace Style", "enum", None),
        "Diamond Shape Pattern": ("diamondShapePattern", "Diamond Shape Pattern", "enum", None),
        "Layer Style": ("layerStyle", "Layer Style", "enum", None),
        "Pendant Style": ("pendantStyle", "Pendant Style", "enum", None),
        "Pendant Shape": ("pendantShape", "Pendant Shape", "enum", None),
        "Pendant Orientation": ("pendantOrientation", "Pendant Orientation", "enum", None),
        "Pendant Setting": ("pendantSetting", "Pendant Setting", "enum", None),
        "Pendant Design": ("pendantDesign", "Pendant Design", "enum", None),
        "Chain Style": ("chainStyle", "Chain Style", "enum", None),
        "Chain Thickness": ("chainThickness", "Chain Thickness", "enum", None),
        "Pendant Bail Style": ("pendantBailStyle", "Pendant Bail Style", "enum", None),
        "Initial Style": ("initialStyle", "Initial Style", "enum", None),
        "Personalisation Type": ("personalisationType", "Personalisation Type", "enum", None),
        "Design Style": ("designStyle", "Design Style", "enum", None),
        "Flexibility": ("flexibility", "Flexibility", "enum", None),
        "Pearl Type": ("pearlType", "Pearl Type", "enum", None),
        "Pearl Shape": ("pearlShape", "Pearl Shape", "enum", None),
        "Pearl Color": ("pearlColor", "Pearl Color", "enum", None),
        "Mangalsutra Style": ("mangalsutraStyle", "Mangalsutra Style", "enum", None),
        "Chain Design": ("chainDesign", "Chain Design", "enum", None),
        "Tennis Bracelet Style": ("tennisBraceletStyle", "Tennis Bracelet Style", "enum", None),
        "Bracelet Shape": ("braceletShape", "Bracelet Shape", "enum", None),
        "Bracelet Design": ("braceletDesign", "Bracelet Design", "enum", None),
        "Charm Bracelet Style": ("charmBraceletStyle", "Charm Bracelet Style", "enum", None),
        "Charm Type": ("charmType", "Charm Type", "enum", None),
        "Charm Arrangement": ("charmArrangement", "Charm Arrangement", "enum", None),
        "Charm Design": ("charmDesign", "Charm Design", "enum", None),
    }
    if attr not in exact:
        raise ValueError(f"Unmapped attribute: {cat_slug} / {sub_slug} / {attr!r}")
    return exact[attr]


def main():
    sheets = read_xlsx(r"e:\OHIRA others\Filter Attribute.xlsx")

    # Normalized relational structures (no parent duplication!)
    attributes = {}  # key -> { key, label, dataType, productSpecKey }
    category_filters = {}  # cat_slug -> [ { attributeKey, displayOrder, options: [...] } ]
    subcategory_filters = {}  # cat_slug -> { sub_slug -> [ { attributeKey, displayOrder, options: [...] } ] }
    inconsistencies = []

    for sheet_name, cat_slug in SHEET_TO_SLUG.items():
        rows = sheets[sheet_name]
        in_sub = False
        current_sub_slug = None
        cat_list = []
        sub_dict = {}

        for r in rows:
            cells = r["cells"]
            first = cells[0].strip() if len(cells) > 0 else ""
            if r["row"] == 1:
                if sheet_name == "NECKLACES" and first.upper() == "EARRING":
                    inconsistencies.append(f"NECKLACES sheet R1 title says '{first}' instead of 'NECKLACES'.")
                continue
            if "SUBCATEGORY" in first.upper():
                in_sub = True
                current_sub_slug = None
                continue
            if first.upper() == "NO.":
                continue
            if len(cells) < 4:
                continue

            cat_col = cells[1].strip() if len(cells) > 1 else ""
            attr_col = cells[2].strip() if len(cells) > 2 else ""
            vals_col = cells[3].strip() if len(cells) > 3 else ""
            if not attr_col or not vals_col:
                continue

            if not in_sub:
                if cat_slug == "bracelets" and attr_col == "Necklace Length":
                    inconsistencies.append(
                        f"BRACELETS R{r['row']}: attribute labeled 'Necklace Length' mapped to 'braceletLength' ('Bracelet Length')."
                    )
                key, label, dtype, spec_key = resolve_attribute_identity(cat_slug, None, attr_col)
                attributes.setdefault(key, {
                    "key": key,
                    "label": label,
                    "dataType": dtype,
                    "productSpecKey": spec_key,
                })
                opts_raw = parse_options(vals_col, attr_col if key != "braceletLength" else "Bracelet Length")
                opts = []
                for idx, opt_label in enumerate(opts_raw):
                    opt_obj = {
                        "value": slugify(opt_label),
                        "label": opt_label,
                        "displayOrder": (idx + 1) * 10,
                    }
                    if dtype in ("price_range", "weight_range"):
                        mn, mx = parse_range(opt_label, is_price=(dtype == "price_range"))
                        if mn is not None:
                            opt_obj["min"] = mn
                        if mx is not None:
                            opt_obj["max"] = mx
                    opts.append(opt_obj)
                cat_list.append({
                    "attributeKey": key,
                    "displayOrder": (len(cat_list) + 1) * 10,
                    "options": opts,
                })
            else:
                if cat_col:
                    sub_slug = SUBCATEGORY_MAP[cat_slug].get(cat_col)
                    if not sub_slug:
                        raise ValueError(f"Unmapped subcategory: {cat_slug} / {cat_col!r}")
                    current_sub_slug = sub_slug
                    sub_dict.setdefault(current_sub_slug, [])
                assert current_sub_slug is not None
                key, label, dtype, spec_key = resolve_attribute_identity(cat_slug, current_sub_slug, attr_col)
                attributes.setdefault(key, {
                    "key": key,
                    "label": label,
                    "dataType": dtype,
                    "productSpecKey": spec_key,
                })
                # Deduplicate exact inherited identical attribute (e.g. Necklace Length on Solitaire Pendant Necklaces)
                parent_keys = {item["attributeKey"] for item in cat_list}
                if key in parent_keys:
                    inconsistencies.append(
                        f"{sheet_name} / {current_sub_slug}: '{attr_col}' duplicates inherited parent attribute '{key}' — deduplicated in subcategory inheritance."
                    )
                    continue

                opts_raw = parse_options(vals_col, attr_col)
                opts = []
                for idx, opt_label in enumerate(opts_raw):
                    opt_obj = {
                        "value": slugify(opt_label),
                        "label": opt_label,
                        "displayOrder": (idx + 1) * 10,
                    }
                    if dtype in ("price_range", "weight_range"):
                        mn, mx = parse_range(opt_label, is_price=(dtype == "price_range"))
                        if mn is not None:
                            opt_obj["min"] = mn
                        if mx is not None:
                            opt_obj["max"] = mx
                    opts.append(opt_obj)
                sub_dict[current_sub_slug].append({
                    "attributeKey": key,
                    "displayOrder": (len(sub_dict[current_sub_slug]) + 1) * 10,
                    "options": opts,
                })

        category_filters[cat_slug] = cat_list
        subcategory_filters[cat_slug] = sub_dict

    # 1. Generate src/lib/filter-config.ts
    ts_code = f'''import type {{ CollectionProduct, CollectionSlug }} from "./collection-catalogs";
import type {{ ProductAttributeKey }} from "./product-attributes";

export type FilterDataType = "enum" | "price_range" | "weight_range";

export type FilterAttributeRecord = {{
  key: string;
  label: string;
  dataType: FilterDataType;
  productSpecKey: ProductAttributeKey | "price" | null;
}};

export type FilterOptionConfig = {{
  value: string;
  label: string;
  displayOrder: number;
  min?: number;
  max?: number;
}};

export type ScopedFilterAssignment = {{
  attributeKey: string;
  displayOrder: number;
  options: FilterOptionConfig[];
}};

export type ResolvedFilterGroup = {{
  key: string;
  title: string;
  dataType: FilterDataType;
  productSpecKey: ProductAttributeKey | "price" | null;
  options: FilterOptionConfig[];
  isInherited: boolean;
  source: "category" | "subcategory";
  displayOrder: number;
}};

export type CoreFilterCategorySlug = "rings" | "earrings" | "necklaces" | "bracelets";

/**
 * Master attribute registry extracted from "Filter Attribute.xlsx".
 * Mirrors the relational `filter_attributes` table.
 */
export const FILTER_ATTRIBUTES: Record<string, FilterAttributeRecord> = {json.dumps(attributes, ensure_ascii=False, indent=2)};

/**
 * Parent category filter assignments (mirrors `category_filter_attributes`).
 * Subcategories inherit these dynamically — never duplicated in child configs.
 */
export const CATEGORY_FILTER_ASSIGNMENTS: Record<CoreFilterCategorySlug, ScopedFilterAssignment[]> = {json.dumps(category_filters, ensure_ascii=False, indent=2)};

/**
 * Subcategory-specific additional filter assignments (mirrors `subcategory_filter_attributes`).
 * Contains ONLY extra filters unique to each subcategory (plus semantic overrides with distinct keys).
 */
export const SUBCATEGORY_FILTER_ASSIGNMENTS: Record<CoreFilterCategorySlug, Record<string, ScopedFilterAssignment[]>> = {json.dumps(subcategory_filters, ensure_ascii=False, indent=2)};

export function isCoreFilterCategory(slug: CollectionSlug): slug is CoreFilterCategorySlug {{
  return slug in CATEGORY_FILTER_ASSIGNMENTS;
}}

/**
 * Dynamically resolve effective filters for a category or subcategory route.
 * Main Category = Main Category Filters
 * Subcategory   = Inherited Main Category Filters + Subcategory-Specific Filters
 */
export function resolveFiltersForRoute(
  categorySlug: CollectionSlug,
  subcategorySlug?: string | null,
): ResolvedFilterGroup[] {{
  if (!isCoreFilterCategory(categorySlug)) return [];

  const parentAssignments = CATEGORY_FILTER_ASSIGNMENTS[categorySlug] ?? [];
  const subAssignments =
    subcategorySlug && subcategorySlug !== "all"
      ? (SUBCATEGORY_FILTER_ASSIGNMENTS[categorySlug]?.[subcategorySlug] ?? [])
      : [];

  const isSubcategoryView = Boolean(subcategorySlug && subcategorySlug !== "all");
  const seenKeys = new Set<string>();
  const resolved: ResolvedFilterGroup[] = [];

  for (const assignment of [...subAssignments].sort((a, b) => a.displayOrder - b.displayOrder)) {{
    const def = FILTER_ATTRIBUTES[assignment.attributeKey];
    if (!def || seenKeys.has(def.key)) continue;
    seenKeys.add(def.key);
    resolved.push({{
      key: def.key,
      title: def.label,
      dataType: def.dataType,
      productSpecKey: def.productSpecKey,
      options: assignment.options,
      isInherited: false,
      source: "subcategory",
      displayOrder: assignment.displayOrder,
    }});
  }}

  for (const assignment of [...parentAssignments].sort((a, b) => a.displayOrder - b.displayOrder)) {{
    const def = FILTER_ATTRIBUTES[assignment.attributeKey];
    if (!def || seenKeys.has(def.key)) continue;
    seenKeys.add(def.key);
    resolved.push({{
      key: def.key,
      title: def.label,
      dataType: def.dataType,
      productSpecKey: def.productSpecKey,
      options: assignment.options,
      isInherited: isSubcategoryView,
      source: "category",
      displayOrder: isSubcategoryView ? 1000 + assignment.displayOrder : assignment.displayOrder,
    }});
  }}

  return resolved;
}}

function normalizeToken(value: string): string {{
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/["”]/g, " in")
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-|-$/g, "");
}}

function normalizeInchesLabel(value: string): string[] {{
  const matches = value.match(/\\d+(?:\\.\\d+)?/g);
  if (!matches) return [value.trim()];
  return matches.map((num) => `${{num}}"`);
}}

function parseNumericValues(raw: string | number | null | undefined): number[] {{
  if (raw === null || raw === undefined) return [];
  if (typeof raw === "number") return Number.isFinite(raw) ? [raw] : [];
  const matches = raw.match(/\\d+(?:\\.\\d+)?/g);
  if (!matches) return [];
  return matches.map((n) => Number.parseFloat(n)).filter((n) => Number.isFinite(n));
}}

function splitSpecList(raw: string | number | null | undefined): string[] {{
  if (raw === null || raw === undefined) return [];
  if (typeof raw === "number") return [String(raw)];
  return raw
    .split(/[\\/,]/)
    .map((item) => item.replace(/\\.\\.+/g, "").trim())
    .filter(Boolean);
}}

const CATEGORY_TO_STYLE_TOKEN: Record<string, Record<string, string[]>> = {{
  rings: {{
    "solitaire-rings": ["Solitaire"],
    "eternity-bands": ["Eternity"],
    "fashion-rings": ["Fashion"],
    "toi-et-moi-rings": ["Toi et Moi"],
    "cocktail-rings": ["Cocktail"],
  }},
  earrings: {{
    "stud-earrings": ["Stud"],
    "hoops-huggies-earrings": ["Hoop", "Huggie"],
    "drop-dangle-earrings": ["Drop", "Dangle"],
    "cocktail-statement-earrings": ["Cocktail", "Statement"],
  }},
  necklaces: {{
    "tennis-necklaces": ["Tennis"],
    "layered-necklaces": ["Layered"],
    "solitaire-pendant-necklaces": ["Solitaire Pendant"],
    "initial-pendant-necklaces": ["Initial Pendant"],
    "statement-necklaces": ["Statement"],
    "choker-and-collar-necklaces": ["Choker", "Collar"],
    "pearl-necklaces": ["Pearl"],
    mangalsutra: ["Mangalsutra"],
  }},
  bracelets: {{
    "tennis-bracelets": ["Tennis"],
    "cuff-bracelet-bangles": ["Cuff", "Bangle"],
    "chain-bracelets": ["Chain"],
    "charm-bracelets": ["Charm"],
  }},
}};

/**
 * Extract real string values for an attribute from a product's actual data.
 * Never fabricates missing attribute values.
 */
function getProductStringValues(product: CollectionProduct, group: ResolvedFilterGroup): string[] {{
  const explicit = product.attributes?.[group.key];
  if (explicit && explicit.length > 0) return explicit;

  const specs = product.specifications;
  const variants = product.variantOptions;

  switch (group.key) {{
    case "metalColor":
      if (variants?.metalColors?.length) return variants.metalColors;
      return splitSpecList(specs?.metal_color);
    case "metalPurity":
      if (variants?.metalPurities?.length) return variants.metalPurities;
      return splitSpecList(specs?.metal_purity);
    case "diamondClarity":
      if (variants?.diamondClarities?.length) return variants.diamondClarities;
      return splitSpecList(specs?.diamond_clarity);
    case "diamondColor": {{
      const tokens = splitSpecList(specs?.diamond_color);
      // Support catalog range token "G..Z" -> include "G" accurately
      return tokens.flatMap((t) => (t.toUpperCase().startsWith("G") ? ["G"] : [t]));
    }}
    case "diamondShape":
      return splitSpecList(specs?.diamond_shape);
    case "stoneSetting":
      return splitSpecList(specs?.stone_setting);
    case "ringSize": {{
      const raw = variants?.ringSize?.length ? variants.ringSize : splitSpecList(specs?.ring_size);
      return raw.map((size) => (/^us\\b/i.test(size.trim()) ? size.trim() : `US ${{size.trim()}}`));
    }}
    case "necklaceLength": {{
      const raw = variants?.necklaceLength?.length
        ? variants.necklaceLength
        : splitSpecList(specs?.necklace_length);
      return raw.flatMap(normalizeInchesLabel);
    }}
    case "braceletLength": {{
      const raw = variants?.braceletLength?.length
        ? variants.braceletLength
        : splitSpecList(specs?.bracelet_length);
      return raw.flatMap(normalizeInchesLabel);
    }}
    case "ringStyle":
    case "earringStyle":
    case "necklaceStyle":
    case "braceletStyle": {{
      const cat = product.primaryCategory ?? product.collectionSlug;
      if (!cat) return [];
      const subSlug = product.primarySubcategory;
      const bySub = subSlug ? CATEGORY_TO_STYLE_TOKEN[cat]?.[subSlug] : undefined;
      if (bySub) return bySub;
      // Derive from unambiguous product.category label
      const normCat = product.category.toLowerCase();
      if (cat === "rings") {{
        if (normCat.includes("solitaire")) return ["Solitaire"];
        if (normCat.includes("eternity")) return ["Eternity"];
        if (normCat.includes("fashion")) return ["Fashion"];
        if (normCat.includes("toi et moi")) return ["Toi et Moi"];
        if (normCat.includes("cocktail")) return ["Cocktail"];
      }}
      if (cat === "earrings") {{
        if (normCat.includes("stud")) return ["Stud"];
        if (normCat.includes("hoop") || normCat.includes("huggie")) return ["Hoop", "Huggie"];
        if (normCat.includes("drop") || normCat.includes("dangle")) return ["Drop", "Dangle"];
        if (normCat.includes("cocktail") || normCat.includes("statement")) return ["Cocktail", "Statement"];
      }}
      if (cat === "necklaces") {{
        if (normCat.includes("tennis")) return ["Tennis"];
        if (normCat.includes("layered")) return ["Layered"];
        if (normCat.includes("solitaire pendant")) return ["Solitaire Pendant"];
        if (normCat.includes("initial pendant")) return ["Initial Pendant"];
        if (normCat.includes("statement")) return ["Statement"];
        if (normCat.includes("choker") || normCat.includes("collar")) return ["Choker", "Collar"];
        if (normCat.includes("pearl")) return ["Pearl"];
        if (normCat.includes("mangalsutra")) return ["Mangalsutra"];
      }}
      if (cat === "bracelets") {{
        if (normCat.includes("tennis")) return ["Tennis"];
        if (normCat.includes("cuff") || normCat.includes("bangle")) return ["Cuff", "Bangle"];
        if (normCat.includes("chain")) return ["Chain"];
        if (normCat.includes("charm")) return ["Charm"];
      }}
      return [];
    }}
    default:
      if (group.productSpecKey && group.productSpecKey !== "price") {{
        return splitSpecList(specs?.[group.productSpecKey]);
      }}
      return [];
  }}
}}

function matchesNumericOption(value: number, option: FilterOptionConfig): boolean {{
  if (option.min !== undefined && value < option.min) return false;
  if (option.max !== undefined && value > option.max) return false;
  return true;
}}

/**
 * Evaluate whether a product matches ANY selected option within a single filter group (OR logic).
 * Missing attributes STRICTLY return false so unpopulated products never falsely match.
 */
export function productMatchesFilterGroup(
  product: CollectionProduct,
  group: ResolvedFilterGroup,
  selectedOptionValues: string[],
): boolean {{
  if (selectedOptionValues.length === 0) return true;

  const selectedOptions = group.options.filter((opt) => selectedOptionValues.includes(opt.value));
  if (selectedOptions.length === 0) return true;

  if (group.dataType === "price_range") {{
    if (typeof product.price !== "number" || !Number.isFinite(product.price)) return false;
    return selectedOptions.some((opt) => matchesNumericOption(product.price, opt));
  }}

  if (group.dataType === "weight_range") {{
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
  }}

  const productValues = getProductStringValues(product, group);
  if (productValues.length === 0) return false;

  const normalizedProductValues = new Set(productValues.map(normalizeToken));
  return selectedOptions.some((opt) => {{
    const optNorm = normalizeToken(opt.label);
    const valNorm = normalizeToken(opt.value);
    if (normalizedProductValues.has(optNorm) || normalizedProductValues.has(valNorm)) return true;
    // Handle purity alias e.g. "18KT" vs "18K"
    if (group.key === "metalPurity") {{
      const strippedOpt = optNorm.replace(/kt?$/, "k");
      for (const pv of normalizedProductValues) {{
        if (pv.replace(/kt?$/, "k") === strippedOpt) return true;
      }}
    }}
    return false;
  }});
}}

export function productMatchesAllFilters(
  product: CollectionProduct,
  groups: ResolvedFilterGroup[],
  selectedFilters: Record<string, string[]>,
): boolean {{
  return groups.every((group) => {{
    const selected = selectedFilters[group.key];
    if (!selected || selected.length === 0) return true;
    return productMatchesFilterGroup(product, group, selected);
  }});
}}

/**
 * Compute per-option counts across a product set using real attribute matching.
 */
export function countProductsForOption(
  products: CollectionProduct[],
  group: ResolvedFilterGroup,
  optionValue: string,
): number {{
  let count = 0;
  for (const product of products) {{
    if (productMatchesFilterGroup(product, group, [optionValue])) {{
      count += 1;
    }}
  }}
  return count;
}}

/**
 * Parse and strictly validate incoming URL search parameters against the active route's filters.
 * Invalid keys and invalid option values are safely ignored.
 */
export function parseFilterSearchParams(
  search: string,
  groups: ResolvedFilterGroup[],
): Record<string, string[]> {{
  const params = new URLSearchParams(search);
  const parsed: Record<string, string[]> = {{}};
  for (const group of groups) {{
    const raw = params.get(group.key);
    if (!raw) continue;
    const validSet = new Set(group.options.map((o) => o.value));
    const values = raw
      .split(",")
      .map((v) => v.trim())
      .filter((v, idx, arr) => validSet.has(v) && arr.indexOf(v) === idx);
    if (values.length > 0) {{
      parsed[group.key] = values;
    }}
  }}
  return parsed;
}}

export function countActiveFilterSelections(selected: Record<string, string[]>): number {{
  return Object.values(selected).reduce((sum, list) => sum + list.length, 0);
}}
'''

    Path(r"d:\OHIRAA\src\lib\filter-config.ts").write_text(ts_code, encoding="utf-8")

    # 2. Generate idempotent Supabase seed SQL
    def sql_str(s: str) -> str:
        return "'" + s.replace("'", "''") + "'"

    sql_lines = [
        "-- Idempotent seed generated directly from 'Filter Attribute.xlsx'",
        "-- Safe to re-run multiple times without creating duplicate records.",
        "BEGIN;",
        "",
        "-- 1. Main Categories",
    ]
    cat_order = {"rings": 10, "earrings": 20, "necklaces": 30, "bracelets": 40}
    cat_names = {"rings": "Rings", "earrings": "Earrings", "necklaces": "Necklaces", "bracelets": "Bracelets"}
    for cslug, cname in cat_names.items():
        sql_lines.append(
            f"INSERT INTO categories (slug, name, display_order) VALUES ({sql_str(cslug)}, {sql_str(cname)}, {cat_order[cslug]}) "
            f"ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, display_order = EXCLUDED.display_order;"
        )

    sql_lines.append("")
    sql_lines.append("-- 2. Subcategories")
    for cslug, subs in SUBCATEGORY_MAP.items():
        for idx, (sname, sslug) in enumerate(subs.items()):
            sql_lines.append(
                f"INSERT INTO subcategories (category_id, slug, name, display_order) "
                f"SELECT id, {sql_str(sslug)}, {sql_str(sname)}, {(idx + 1) * 10} FROM categories WHERE slug = {sql_str(cslug)} "
                f"ON CONFLICT (category_id, slug) DO UPDATE SET name = EXCLUDED.name, display_order = EXCLUDED.display_order;"
            )

    sql_lines.append("")
    sql_lines.append("-- 3. Filter Attributes (master registry)")
    for key, attr in attributes.items():
        spec_val = sql_str(attr["productSpecKey"]) if attr["productSpecKey"] else "NULL"
        sql_lines.append(
            f"INSERT INTO filter_attributes (internal_key, display_label, data_type, product_spec_key) "
            f"VALUES ({sql_str(key)}, {sql_str(attr['label'])}, {sql_str(attr['dataType'])}, {spec_val}) "
            f"ON CONFLICT (internal_key) DO UPDATE SET display_label = EXCLUDED.display_label, "
            f"data_type = EXCLUDED.data_type, product_spec_key = EXCLUDED.product_spec_key;"
        )

    sql_lines.append("")
    sql_lines.append("-- 4. Parent Category Filter Assignments & Options")
    for cslug, assignments in category_filters.items():
        for a in assignments:
            key = a["attributeKey"]
            sql_lines.append(
                f"INSERT INTO category_filter_attributes (category_id, attribute_id, display_order, is_visible) "
                f"SELECT c.id, a.id, {a['displayOrder']}, true "
                f"FROM categories c, filter_attributes a "
                f"WHERE c.slug = {sql_str(cslug)} AND a.internal_key = {sql_str(key)} "
                f"ON CONFLICT (category_id, attribute_id) DO UPDATE SET display_order = EXCLUDED.display_order;"
            )
            for opt in a["options"]:
                mn = str(opt["min"]) if "min" in opt else "NULL"
                mx = str(opt["max"]) if "max" in opt else "NULL"
                sql_lines.append(
                    f"INSERT INTO filter_options (attribute_id, scope_type, category_id, subcategory_id, value_slug, display_label, numeric_min, numeric_max, display_order) "
                    f"SELECT a.id, 'category', c.id, NULL, {sql_str(opt['value'])}, {sql_str(opt['label'])}, {mn}, {mx}, {opt['displayOrder']} "
                    f"FROM filter_attributes a, categories c "
                    f"WHERE a.internal_key = {sql_str(key)} AND c.slug = {sql_str(cslug)} "
                    f"ON CONFLICT (attribute_id, scope_type, COALESCE(category_id, '00000000-0000-0000-0000-000000000000'::uuid), COALESCE(subcategory_id, '00000000-0000-0000-0000-000000000000'::uuid), value_slug) "
                    f"DO UPDATE SET display_label = EXCLUDED.display_label, numeric_min = EXCLUDED.numeric_min, numeric_max = EXCLUDED.numeric_max, display_order = EXCLUDED.display_order;"
                )

    sql_lines.append("")
    sql_lines.append("-- 5. Subcategory-Specific Filter Assignments & Options (NO parent duplication)")
    for cslug, sub_map in subcategory_filters.items():
        for sslug, assignments in sub_map.items():
            for a in assignments:
                key = a["attributeKey"]
                sql_lines.append(
                    f"INSERT INTO subcategory_filter_attributes (subcategory_id, attribute_id, display_order, is_visible) "
                    f"SELECT s.id, a.id, {a['displayOrder']}, true "
                    f"FROM subcategories s JOIN categories c ON c.id = s.category_id, filter_attributes a "
                    f"WHERE c.slug = {sql_str(cslug)} AND s.slug = {sql_str(sslug)} AND a.internal_key = {sql_str(key)} "
                    f"ON CONFLICT (subcategory_id, attribute_id) DO UPDATE SET display_order = EXCLUDED.display_order;"
                )
                for opt in a["options"]:
                    mn = str(opt["min"]) if "min" in opt else "NULL"
                    mx = str(opt["max"]) if "max" in opt else "NULL"
                    sql_lines.append(
                        f"INSERT INTO filter_options (attribute_id, scope_type, category_id, subcategory_id, value_slug, display_label, numeric_min, numeric_max, display_order) "
                        f"SELECT a.id, 'subcategory', c.id, s.id, {sql_str(opt['value'])}, {sql_str(opt['label'])}, {mn}, {mx}, {opt['displayOrder']} "
                        f"FROM filter_attributes a, subcategories s JOIN categories c ON c.id = s.category_id "
                        f"WHERE a.internal_key = {sql_str(key)} AND c.slug = {sql_str(cslug)} AND s.slug = {sql_str(sslug)} "
                        f"ON CONFLICT (attribute_id, scope_type, COALESCE(category_id, '00000000-0000-0000-0000-000000000000'::uuid), COALESCE(subcategory_id, '00000000-0000-0000-0000-000000000000'::uuid), value_slug) "
                        f"DO UPDATE SET display_label = EXCLUDED.display_label, numeric_min = EXCLUDED.numeric_min, numeric_max = EXCLUDED.numeric_max, display_order = EXCLUDED.display_order;"
                    )

    sql_lines.append("")
    sql_lines.append("COMMIT;")

    seed_path = Path(r"d:\OHIRAA\supabase\seed\filter_attributes_seed.sql")
    seed_path.parent.mkdir(parents=True, exist_ok=True)
    seed_path.write_text("\n".join(sql_lines) + "\n", encoding="utf-8")

    # Summary print
    print(f"Generated {len(attributes)} unique filter attributes.")
    for cslug in ("rings", "earrings", "necklaces", "bracelets"):
        print(f"\n[{cslug.upper()}] Main category filters: {len(category_filters[cslug])}")
        for sslug, items in subcategory_filters[cslug].items():
            print(f"  + {sslug}: {len(items)} additional ({', '.join(i['attributeKey'] for i in items)})")
    print("\nInconsistencies detected:")
    for inc in inconsistencies:
        print("  -", inc)


if __name__ == "__main__":
    main()
