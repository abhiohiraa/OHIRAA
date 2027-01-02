"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { collectionLabels, type CollectionSlug } from "@/lib/collection-catalogs";
import {
  PRODUCT_ATTRIBUTE_REGISTRY,
  resolveJewelleryTypeFromHierarchy,
  type JewelleryType,
  type ProductAttributeKey,
  type ProductOptionAxisMeta,
} from "@/lib/product-attributes";
import {
  duplicateProductDraft,
  emptyProduct,
  validateProductForDraft,
  validateProductForPublish,
  type AdminProduct,
  type ProductMedia,
  type ProductStatus,
} from "@/lib/admin/services/products";
import { combinationKey } from "@/lib/admin/services/product-variants";
import type { AdminBackendStatus, TaxonomySnapshot } from "@/lib/admin/services/supabase-products";
import { sanitizeRichTextHtml, stripHtmlToPlainText } from "@/lib/sanitize-html";
import { formatUsd } from "@/lib/currency";
import { SHORTLISTED_COMMON_FILTERS } from "@/lib/filter-config";
import {
  getMetalSwatchStyle,
  isColorOptionKey,
  isKaratOptionKey,
  normalizeToken,
  resolveVariantMediaGallery,
} from "@/lib/product-media-resolver";
import { RichTextEditor } from "./rich-text-editor";
import { ColorMediaManager, MediaManager } from "./media-manager";
import { VariantEditor } from "./variant-editor";
import { AdminFormField, AdminInput, AdminSelect, AdminTextarea } from "../admin-ui";

type CategoryMetaRow = {
  key: string;
  label: string;
  options: string[];
  isColor?: boolean;
  isPurity?: boolean;
  multiSelect?: boolean;
  readOnlyFromVariants?: boolean;
};

const CATEGORY_META_ROWS: CategoryMetaRow[] = [
  { key: "metal_color", label: "Metal colour", options: ["Yellow Gold", "White Gold", "Rose Gold", "Platinum", "Silver"], isColor: true, multiSelect: true, readOnlyFromVariants: true },
  { key: "metal_purity", label: "Gold purity", options: ["9K", "12K", "14K", "18K", "22K", "Platinum 950", "925 Silver"], isPurity: true, multiSelect: true, readOnlyFromVariants: true },
  { key: "metal_type", label: "Jewellery material", options: ["Gold", "White gold", "Rose gold", "Platinum", "Silver", "Diamond"], multiSelect: true },
  { key: "stone_type", label: "Stone type", options: ["Lab-Grown Diamond", "Natural Diamond", "Gemstone", "Pearl", "None"], multiSelect: true },
  { key: "jewelry_finish", label: "Finish", options: ["High Polish", "Matte / Brushed", "Satin", "Hammered", "Vintage"], multiSelect: false },
  { key: "certification", label: "Certification", options: ["IGI", "GIA", "SGL", "In-House Spec Sheet", "Pending"], multiSelect: false },
];

function normalizePurityToken(value: string): string {
  const clean = value.trim().toUpperCase().replace(/\s+/g, "");
  const match = /^(\d+)KT?$/.exec(clean);
  if (match) return `${match[1]}K`;
  return value.trim().toLowerCase();
}

function formatPurityLabel(value: string): string {
  const clean = value.trim().toUpperCase().replace(/\s+/g, "");
  const match = /^(\d+)KT?$/.exec(clean);
  if (match) return `${match[1]}K`;
  return value.trim();
}

function parseMultiSpec(raw: string): string[] {
  return raw
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

function extractPuritiesFromDraft(product?: AdminProduct): string[] {
  const values: string[] = [];
  const push = (val: string) => {
    const label = formatPurityLabel(val);
    if (label && !values.some((v) => normalizePurityToken(v) === normalizePurityToken(label))) {
      values.push(label);
    }
  };
  const axis = product?.variantOptions?.axes?.find((a) => isKaratOptionKey(a.key));
  if (axis) axis.values.forEach(push);
  (product?.variantOptions?.metalPurities ?? []).forEach(push);
  (product?.variants ?? []).forEach((v) => {
    if (v.enabled === false) return;
    Object.entries(v.options).forEach(([k, val]) => {
      if (isKaratOptionKey(k)) push(val);
    });
  });
  return values;
}

function getFilterOptionsForKeys(keys: string[]): string[] {
  const labels: string[] = [];
  for (const key of keys) {
    const group = SHORTLISTED_COMMON_FILTERS.find((g) => g.key === key);
    if (!group) continue;
    for (const opt of group.options) {
      if (!labels.some((existing) => existing.toLowerCase() === opt.label.toLowerCase())) {
        labels.push(opt.label);
      }
    }
  }
  return labels;
}

const DIAMOND_SHAPE_OPTIONS = getFilterOptionsForKeys(["diamondShape", "centerStoneShape"]);
const DIAMOND_CLARITY_OPTIONS = getFilterOptionsForKeys(["diamondClarity"]);
const DIAMOND_COLOR_OPTIONS = getFilterOptionsForKeys(["diamondColor"]);
const STONE_SETTING_OPTIONS = getFilterOptionsForKeys(["stoneSetting"]);

type ProductMetaFieldDef = {
  key: string;
  label: string;
  placeholder: string;
  type?: "text" | "number";
  suffix?: string;
  options?: string[];
  multiSelect?: boolean;
};

const PRODUCT_META_FIELDS: ProductMetaFieldDef[] = [
  { key: "net_metal_weight", label: "Metal Weight", placeholder: "e.g. 3.82", type: "number", suffix: "g" },
  { key: "gross_weight", label: "Product Weight (Gross)", placeholder: "e.g. 4.35", type: "number", suffix: "g" },
  { key: "total_diamond_weight", label: "Total Diamond Weight", placeholder: "e.g. 1.13", type: "number", suffix: "ct" },
  { key: "diamond_count", label: "Total No of Diamonds", placeholder: "e.g. 24", type: "number" },
  { key: "diamond_shape", label: "Diamond Shape", placeholder: "Select shape", options: DIAMOND_SHAPE_OPTIONS, multiSelect: true },
  { key: "diamond_clarity", label: "Diamond Clarity", placeholder: "Select clarity", options: DIAMOND_CLARITY_OPTIONS, multiSelect: true },
  { key: "diamond_color", label: "Diamond Color", placeholder: "Select color", options: DIAMOND_COLOR_OPTIONS, multiSelect: true },
  { key: "stone_setting", label: "Stone Setting", placeholder: "Select setting", options: STONE_SETTING_OPTIONS, multiSelect: true },
];

const CATEGORY_SPECIFIC_META_FIELDS: Record<JewelleryType, ProductMetaFieldDef[]> = {
  ring: [
    { key: "ring_size", label: "Ring Size", placeholder: "Select sizes", options: ["5", "5.5", "6", "6.5", "7", "7.5", "8", "8.5", "9", "9.5", "10"], multiSelect: true },
    { key: "ring_width", label: "Ring Width", placeholder: "e.g. 2.1", type: "number", suffix: "mm" },
    { key: "ring_length", label: "Ring Length", placeholder: "e.g. 18.5", type: "number", suffix: "mm" },
    { key: "band_width", label: "Band Width", placeholder: "e.g. 1.8", type: "number", suffix: "mm" },
    { key: "setting_type", label: "Setting Type", placeholder: "Select setting", options: ["Cathedral", "Low Profile", "High Set", "Flush", "Bezel", "Solitaire"] },
  ],
  necklace: [
    { key: "necklace_length", label: "Necklace Length", placeholder: "Select lengths", options: ["14 in", "16 in", "18 in", "20 in", "22 in", "24 in"], multiSelect: true },
    { key: "necklace_width", label: "Necklace Width", placeholder: "e.g. 2.5", type: "number", suffix: "mm" },
    { key: "chain_type", label: "Chain Type", placeholder: "Select chain", options: ["Cable", "Box", "Curb", "Rope", "Snake", "Figaro", "Tennis"] },
    { key: "chain_length", label: "Chain Length", placeholder: "e.g. 18", suffix: "in" },
    { key: "pendant_dimensions", label: "Pendant Dimensions", placeholder: "e.g. 12 × 8", suffix: "mm" },
    { key: "clasp_type", label: "Clasp Type", placeholder: "Select clasp", options: ["Lobster", "Spring Ring", "Box Clasp", "Magnetic", "Toggle"] },
  ],
  bracelet: [
    { key: "bracelet_length", label: "Bracelet Length", placeholder: "Select lengths", options: ["6 in", "6.5 in", "7 in", "7.5 in", "8 in", "8.5 in"], multiSelect: true },
    { key: "bracelet_width", label: "Bracelet Width", placeholder: "e.g. 3.2", type: "number", suffix: "mm" },
    { key: "clasp_type", label: "Clasp Type", placeholder: "Select clasp", options: ["Box with Safety", "Lobster", "Hinged", "Toggle", "Open Cuff"] },
  ],
  earring: [
    { key: "earrings_length", label: "Earring Length", placeholder: "e.g. 14", type: "number", suffix: "mm" },
    { key: "earrings_width", label: "Earring Width", placeholder: "e.g. 6.5", type: "number", suffix: "mm" },
    { key: "earring_style", label: "Earring Style", placeholder: "Select style", options: ["Stud", "Hoop", "Huggie", "Drop", "Dangle", "Chandelier", "Statement"] },
    { key: "earring_back_type", label: "Earring Backing", placeholder: "Select backing", options: ["Push Back", "Screw Back", "La Poussette", "Hinged Snap", "French Hook"] },
    { key: "single_or_pair", label: "Single or Pair", placeholder: "Select", options: ["Pair", "Single"] },
  ],
  watch: [
    { key: "case_diameter", label: "Case Diameter", placeholder: "e.g. 38", type: "number", suffix: "mm" },
    { key: "band_material", label: "Band Material", placeholder: "Select material", options: ["18K Gold", "Leather", "Stainless Steel", "Two-Tone"] },
    { key: "movement_type", label: "Movement Type", placeholder: "Select movement", options: ["Quartz", "Automatic", "Manual Wind"] },
    { key: "water_resistance", label: "Water Resistance", placeholder: "e.g. 5 ATM" },
  ],
  brooch: [
    { key: "dimensions", label: "Dimensions", placeholder: "e.g. 42 × 28", suffix: "mm" },
    { key: "clasp_type", label: "Pin / Backing Type", placeholder: "Select backing", options: ["Safety Roll Clasp", "Trombone Clasp", "C-Clasp"] },
  ],
  cufflinks: [
    { key: "dimensions", label: "Dimensions", placeholder: "e.g. 16 × 12", suffix: "mm" },
    { key: "clasp_type", label: "Backing Type", placeholder: "Select backing", options: ["Whale Back", "Bullet Back", "Chain Link", "Stud / Fixed"] },
    { key: "single_or_pair", label: "Single or Pair", placeholder: "Select", options: ["Pair", "Single"] },
  ],
  "shirt-studs": [
    { key: "dimensions", label: "Diameter / Dimensions", placeholder: "e.g. 8", suffix: "mm" },
    { key: "clasp_type", label: "Backing Type", placeholder: "Select backing", options: ["Flip Back", "Flat Back", "Spring Lock"] },
    { key: "set_count", label: "Pieces in Set", placeholder: "e.g. 4", type: "number" },
  ],
};

const jewelleryTypes: JewelleryType[] = [
  "ring",
  "necklace",
  "bracelet",
  "earring",
  "watch",
  "brooch",
  "cufflinks",
  "shirt-studs",
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function extractColorsFromDraft(product?: AdminProduct): string[] {
  const colors: string[] = [];
  const push = (val: string) => {
    const clean = val.trim();
    if (clean && !colors.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      colors.push(clean);
    }
  };
  const axis = product?.variantOptions?.axes?.find((a) => isColorOptionKey(a.key));
  if (axis) axis.values.forEach(push);
  (product?.variantOptions?.metalColors ?? []).forEach(push);
  (product?.variants ?? []).forEach((v) => {
    Object.entries(v.options).forEach(([k, val]) => {
      if (isColorOptionKey(k)) push(val);
    });
  });
  return colors;
}

export function ProductEditor({
  product,
  duplicate = false,
  backendStatus,
  taxonomy,
}: {
  product?: AdminProduct;
  duplicate?: boolean;
  backendStatus: AdminBackendStatus;
  taxonomy: TaxonomySnapshot;
}) {
  const router = useRouter();
  const quickFileInputRef = useRef<HTMLInputElement>(null);

  const [draft, setDraft] = useState<AdminProduct>(() =>
    product
      ? duplicate
        ? duplicateProductDraft(product)
        : structuredClone(product)
      : emptyProduct(),
  );
  const [dirty, setDirty] = useState(false);
  const [slugEdited, setSlugEdited] = useState(Boolean(product && !duplicate));
  const [slugState, setSlugState] = useState<{ checking: boolean; available: boolean | null; reason: string }>({
    checking: false,
    available: null,
    reason: "",
  });
  const [saving, setSaving] = useState<null | "draft" | "save" | "publish">(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState<string>("");
  const [quickUploading, setQuickUploading] = useState(false);

  // Clean collapsible disclosure matching the reference page
  const [mediaDrawerOpen, setMediaDrawerOpen] = useState(false);
  const [baseSkuOpen, setBaseSkuOpen] = useState(false);
  const [colorMediaOpen, setColorMediaOpen] = useState(false);
  const [catMetaOpen, setCatMetaOpen] = useState(true);
  const [editingCatMetaKey, setEditingCatMetaKey] = useState<string | null>(null);
  const [prodMetaOpen, setProdMetaOpen] = useState(true);
  const [additionalMetaOpen, setAdditionalMetaOpen] = useState(true);
  const [editingMetaKey, setEditingMetaKey] = useState<string | null>(null);
  const [pricingOpen, setPricingOpen] = useState(false);
  const [seoEditing, setSeoEditing] = useState(false);
  const [colPickerOpen, setColPickerOpen] = useState(false);
  const [colQuery, setColQuery] = useState("");
  const [tagPickerOpen, setTagPickerOpen] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewColor, setPreviewColor] = useState<string>(() => extractColorsFromDraft(product)[0] ?? "");
  const [previewVariantIdx, setPreviewVariantIdx] = useState(0);
  const [previewThumbIdx, setPreviewThumbIdx] = useState(0);
  const [variantColors, setVariantColors] = useState<string[]>(() => extractColorsFromDraft(product));

  const canPersist = backendStatus.configured && backendStatus.schemaReady && backendStatus.isAdmin;

  function update<K extends keyof AdminProduct>(key: K, value: AdminProduct[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
    setNotice("");
    setErrors([]);
  }

  function updateSpec(key: string, value: string) {
    setDraft((prev) => ({
      ...prev,
      specifications: {
        ...prev.specifications,
        [key as ProductAttributeKey]: value,
      },
    }));
    setDirty(true);
  }

  function handleAxesChange(axes: ProductOptionAxisMeta[]) {
    setDraft((prev) => ({
      ...prev,
      variantOptions: { ...prev.variantOptions, axes },
    }));
    setDirty(true);
  }

  function handleAxesColorsChange(colors: string[]) {
    setVariantColors(colors);
    if (colors.length > 0 && !colors.some((c) => normalizeToken(c) === normalizeToken(previewColor))) {
      setPreviewColor(colors[0]);
      setPreviewThumbIdx(0);
    }
  }

  async function handleQuickUpload(files: FileList | null) {
    if (!files?.length) return;
    setQuickUploading(true);
    setErrors([]);
    try {
      const uploaded: ProductMedia[] = [];
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/admin/media", { method: "POST", body: formData });
        const data = await res.json();
        if (!res.ok || !data.path) {
          setErrors([data.error || `Failed to upload ${file.name}.`]);
          continue;
        }
        uploaded.push({
          path: data.path,
          storagePath: data.storagePath,
          alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
          kind: data.kind === "video" ? "video" : "image",
          mimeType: data.mimeType,
          byteSize: data.byteSize,
          isFeatured: draft.media.length === 0 && uploaded.length === 0 && data.kind !== "video",
        });
      }
      if (uploaded.length) {
        update("media", [...draft.media, ...uploaded]);
      }
    } catch {
      setErrors(["Network error while uploading media."]);
    } finally {
      setQuickUploading(false);
    }
  }

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  useEffect(() => {
    const slug = draft.slug.trim();
    if (!slug) return;
    const timer = window.setTimeout(async () => {
      setSlugState({ checking: true, available: null, reason: "" });
      try {
        const res = await fetch(
          `/api/admin/products/slug-check?slug=${encodeURIComponent(slug)}&excludeId=${encodeURIComponent(draft.id)}`,
        );
        const data = await res.json();
        setSlugState({ checking: false, available: Boolean(data.available), reason: data.reason || "" });
      } catch {
        setSlugState({ checking: false, available: null, reason: "" });
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [draft.slug, draft.id]);

  const displayedSlugState = draft.slug.trim()
    ? slugState
    : { checking: false, available: null as boolean | null, reason: "" };

  const pricingStats = useMemo(() => {
    const sell = Number(draft.price);
    const cost = Number(draft.costPerItem);
    if (!draft.price || !draft.costPerItem || !Number.isFinite(sell) || !Number.isFinite(cost) || sell <= 0) {
      return { profit: "—", margin: "—" };
    }
    const profit = sell - cost;
    return { profit: formatUsd(profit), margin: `${((profit / sell) * 100).toFixed(1)}%` };
  }, [draft.price, draft.costPerItem]);

  const subcategoriesForSelected = useMemo(
    () => taxonomy.subcategories.filter((s) => s.categorySlug === draft.category),
    [taxonomy.subcategories, draft.category],
  );

  const filteredCollections = useMemo(() => {
    const q = colQuery.trim().toLowerCase();
    return taxonomy.collections.filter((c) => !q || c.title.toLowerCase().includes(q) || c.slug.includes(q));
  }, [taxonomy.collections, colQuery]);

  const colorMediaStatus = useMemo(() => {
    if (!variantColors.length) return { total: 0, covered: 0, missing: 0 };
    const covered = variantColors.filter((color) =>
      draft.media.some(
        (m) =>
          m.kind === "image" &&
          Boolean(m.variantOptionKey) &&
          isColorOptionKey(m.variantOptionKey ?? "") &&
          normalizeToken(m.variantOptionValue) === normalizeToken(color),
      ),
    ).length;
    return { total: variantColors.length, covered, missing: variantColors.length - covered };
  }, [variantColors, draft.media]);

  const activeVariants = useMemo(() => draft.variants.filter((v) => v.enabled !== false), [draft.variants]);

  const publishChecklist = useMemo(() => {
    const issues = validateProductForPublish(draft);
    return { ready: issues.length === 0, issues };
  }, [draft]);

  function handleCategoryChange(categorySlug: CollectionSlug | "") {
    const nextType = resolveJewelleryTypeFromHierarchy(categorySlug || undefined) ?? "";
    const currentType =
      draft.jewelleryType ||
      resolveJewelleryTypeFromHierarchy(draft.category || undefined, draft.subcategory || undefined);
    const incompatibleFields = PRODUCT_ATTRIBUTE_REGISTRY.filter(
      (definition) =>
        definition.scope === "category" &&
        (!nextType || !definition.applicableTypes.includes(nextType)) &&
        String((draft.specifications as Record<string, unknown>)[definition.key] ?? "").trim(),
    );
    const incompatibleOptions = (draft.variantOptions.axes ?? []).filter((axis) => {
      const definition = PRODUCT_ATTRIBUTE_REGISTRY.find((item) => item.key === axis.key);
      return definition?.scope === "category" && (!nextType || !definition.applicableTypes.includes(nextType));
    });
    if ((incompatibleFields.length || incompatibleOptions.length) && currentType !== nextType) {
      const details = [
        incompatibleFields.length ? `saved details: ${incompatibleFields.map((item) => item.label).join(", ")}` : "",
        incompatibleOptions.length ? `variant options: ${incompatibleOptions.map((item) => item.label || item.key).join(", ")}` : "",
      ].filter(Boolean).join("; ");
      if (!window.confirm(`Changing the category will affect ${details}. Continue?`)) return;
    }

    const specifications = { ...draft.specifications };
    for (const field of incompatibleFields) delete specifications[field.key];
    setDraft((prev) => ({
      ...prev,
      category: categorySlug,
      subcategory: "",
      jewelleryType: nextType,
      productType: prev.productType || nextType,
      specifications,
    }));
    setDirty(true);
    setNotice(
      incompatibleOptions.length
        ? `Category changed. Review and remove incompatible variant option(s): ${incompatibleOptions.map((item) => item.label || item.key).join(", ")}.`
        : "",
    );
    setErrors([]);
  }

  function applyBasePriceToAllVariants() {
    if (!draft.price.trim()) return;
    setDraft((prev) => ({
      ...prev,
      variants: prev.variants.map((v) => ({
        ...v,
        price: prev.price,
        compareAtPrice: prev.compareAtPrice || v.compareAtPrice,
        costPerItem: prev.costPerItem || v.costPerItem,
      })),
    }));
    setDirty(true);
    setNotice(`Applied base pricing to all ${draft.variants.length} variant(s).`);
  }

  function addTag(raw: string) {
    const tag = raw.trim();
    if (!tag || draft.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return;
    update("tags", [...draft.tags, tag]);
    setTagInput("");
  }

  async function submitProduct(intent: "draft" | "save" | "publish") {
    if (saving) return;
    setErrors([]);
    setNotice("");

    const candidate: AdminProduct = {
      ...draft,
      status: intent === "publish" ? "active" : intent === "draft" ? "draft" : (draft.status ?? "draft"),
      onlineStorePublished:
        intent === "publish" ? true : intent === "draft" ? false : draft.onlineStorePublished,
    };

    const validationErrors =
      intent === "publish" ? validateProductForPublish(candidate) : validateProductForDraft(candidate);

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (!canPersist) {
      setErrors([
        backendStatus.message ||
          "Database persistence is not ready. Apply the Supabase product migration and sign in with an admin account.",
      ]);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSaving(intent);
    try {
      const isEditingExisting = Boolean(draft.id && draft.source === "supabase" && !duplicate);
      const endpoint = isEditingExisting
        ? `/api/admin/products/${encodeURIComponent(draft.id)}`
        : "/api/admin/products";
      const method = isEditingExisting ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product: candidate,
          intent,
          action: intent === "publish" ? "publish" : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrors(Array.isArray(data.errors) && data.errors.length ? data.errors : [data.error || "Save failed."]);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      setDirty(false);
      setDraft((prev) => ({
        ...prev,
        id: data.id ?? prev.id,
        slug: data.slug ?? prev.slug,
        status: data.status ?? candidate.status,
        onlineStorePublished: data.onlineStorePublished ?? candidate.onlineStorePublished,
        source: "supabase",
      }));
      setNotice(data.message || "Product saved.");
      if (!isEditingExisting && data.id) {
        router.replace(`/admin/products/${encodeURIComponent(data.id)}`);
      }
      router.refresh();
    } catch {
      setErrors(["Network error while saving product. No partial changes were applied."]);
    } finally {
      setSaving(null);
    }
  }

  function handleFormSubmit(event: FormEvent) {
    event.preventDefault();
    void submitProduct("save");
  }

  const activePreviewVariant = useMemo(() => {
    if (!draft.variants.length) return undefined;
    if (previewColor) {
      const matchColor = draft.variants.find(
        (v, idx) =>
          idx === previewVariantIdx &&
          Object.entries(v.options).some(
            ([k, val]) => isColorOptionKey(k) && normalizeToken(val) === normalizeToken(previewColor),
          ),
      );
      if (matchColor) return matchColor;
      const firstOfColor = draft.variants.find((v) =>
        Object.entries(v.options).some(
          ([k, val]) => isColorOptionKey(k) && normalizeToken(val) === normalizeToken(previewColor),
        ),
      );
      if (firstOfColor) return firstOfColor;
    }
    return draft.variants[previewVariantIdx] ?? draft.variants[0];
  }, [draft.variants, previewColor, previewVariantIdx]);

  const previewGallery = useMemo(() => {
    const resolvable = draft.media.map((m) => ({
      url: m.path,
      alt: m.alt || draft.title || "Product preview",
      kind: m.kind,
      isFeatured: m.isFeatured,
      variantOptionKey: m.variantOptionKey,
      variantOptionValue: m.variantOptionValue,
    }));
    const selectedOpts = activePreviewVariant?.options ?? (previewColor ? { metal_color: previewColor } : undefined);
    return resolveVariantMediaGallery(resolvable, {
      selectedOptions: selectedOpts,
      variantComboKey: activePreviewVariant ? combinationKey(activePreviewVariant.options) : undefined,
      variantImageUrl: activePreviewVariant?.imagePaths?.[0],
    });
  }, [draft.media, draft.title, activePreviewVariant, previewColor]);

  const featuredImg = draft.media.find((m) => m.kind === "image" && m.path.trim())?.path;
  const previewImg = previewGallery.items[Math.min(previewThumbIdx, Math.max(0, previewGallery.items.length - 1))]?.url;
  const previewPrice = activePreviewVariant?.price || draft.price || "0.00";
  const previewCompare = activePreviewVariant?.compareAtPrice || draft.compareAtPrice;
  const previewInStock = activePreviewVariant
    ? !activePreviewVariant.trackInventory ||
      Number(activePreviewVariant.inventoryQuantity || 0) > 0 ||
      Boolean(activePreviewVariant.continueSelling)
    : !draft.trackInventory || Number(draft.inventoryQuantity || 0) > 0 || draft.continueSelling;

  const seoTitleText = draft.seoTitle || draft.title || "Product title";
  const seoMetaText =
    draft.metaDescription ||
    draft.shortDescription ||
    stripHtmlToPlainText(draft.description).slice(0, 160) ||
    "Add a concise description to preview how this piece appears in search results.";

  const activeMetaType: JewelleryType | undefined =
    draft.jewelleryType ||
    resolveJewelleryTypeFromHierarchy(draft.category || undefined, draft.subcategory || undefined);
  const additionalMetaFields = activeMetaType ? CATEGORY_SPECIFIC_META_FIELDS[activeMetaType] : [];
  const activeMetaTypeLabel = activeMetaType
    ? `${activeMetaType.charAt(0).toUpperCase()}${activeMetaType.slice(1).replace(/-/g, " ")}`
    : "";

  function renderMetaFieldRow(field: ProductMetaFieldDef) {
    const val = String((draft.specifications as Record<string, unknown>)[field.key] ?? "");
    const isEditing = editingMetaKey === field.key;
    const hasOptions = Boolean(field.options?.length);
    const selectedValues = hasOptions ? parseMultiSpec(val) : [];

    function toggleFieldOption(opt: string) {
      if (!field.multiSelect) {
        updateSpec(field.key, normalizeToken(val) === normalizeToken(opt) ? "" : opt);
        setEditingMetaKey(null);
        return;
      }
      const exists = selectedValues.some((v) => normalizeToken(v) === normalizeToken(opt));
      const next = exists
        ? selectedValues.filter((v) => normalizeToken(v) !== normalizeToken(opt))
        : [...selectedValues, opt];
      updateSpec(field.key, next.join(", "));
    }

    return (
      <div
        className={`adm-ed-meta-row${hasOptions ? " is-clickable" : ""}${hasOptions && isEditing ? " is-editing" : ""}`}
        key={field.key}
        onClick={() => hasOptions && !isEditing && setEditingMetaKey(field.key)}
      >
        <span className="adm-ed-meta-key">{field.label}</span>
        {hasOptions ? (
          <div className="adm-ed-pill-choices">
            {isEditing ? (
              <>
                {field.options!.map((opt) => {
                  const isSelected = selectedValues.some((v) => normalizeToken(v) === normalizeToken(opt));
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={isSelected}
                      className={`adm-ed-meta-chip${isSelected ? " is-active" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFieldOption(opt);
                      }}
                    >
                      <span>{opt}</span>
                      {isSelected && <span className="adm-ed-chip-check" aria-hidden="true">✓</span>}
                    </button>
                  );
                })}
                <button
                  type="button"
                  className="adm-link-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingMetaKey(null);
                  }}
                >
                  Done
                </button>
              </>
            ) : selectedValues.length > 0 ? (
              <>
                {selectedValues.map((item) => (
                  <span key={item} className="adm-ed-meta-chip is-selected-plain">
                    {item}
                  </span>
                ))}
                <button
                  type="button"
                  className="adm-ed-meta-add-btn"
                  aria-label={`Add or edit ${field.label}`}
                  title={`Add or edit ${field.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingMetaKey(field.key);
                  }}
                >
                  +
                </button>
              </>
            ) : (
              <>
                <span className="adm-ed-empty-val">Select…</span>
                <button
                  type="button"
                  className="adm-ed-meta-add-btn"
                  aria-label={`Select ${field.label}`}
                  title={`Select ${field.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingMetaKey(field.key);
                  }}
                >
                  +
                </button>
              </>
            )}
          </div>
        ) : isEditing ? (
          <div className="adm-inline-add" style={{ maxWidth: 260 }}>
            <AdminInput
              autoFocus
              type={field.type ?? "text"}
              step={field.type === "number" ? "0.01" : undefined}
              placeholder={field.placeholder}
              value={val}
              onChange={(e) => updateSpec(field.key, e.target.value)}
              onBlur={() => setEditingMetaKey(null)}
              onKeyDown={(e) => {
                if (e.key === "Enter") setEditingMetaKey(null);
              }}
            />
          </div>
        ) : (
          <button
            type="button"
            className={`adm-sp-meta-val${!val ? " is-empty" : ""}`}
            onClick={() => setEditingMetaKey(field.key)}
          >
            {val ? `${val}${field.suffix ? ` ${field.suffix}` : ""}` : "No value"}
          </button>
        )}
      </div>
    );
  }

  const statusTone =
    draft.status === "active" ? "is-active" : draft.status === "archived" ? "is-archived" : "is-draft";

  return (
    <form onSubmit={handleFormSubmit} className={`adm-shopify-form adm-ed-page${!product ? " is-new-product" : ""}`}>
      {/* Slim Top Breadcrumb & Action Bar (matching reference screenshot) */}
      <header className="adm-ed-topbar">
        <div className="adm-ed-topbar-left">
          <Link href="/admin/products" className="adm-ed-back-icon" aria-label="Back to products" title="Back to products">
            ‹
          </Link>
          <Link href="/admin/products" className="adm-ed-crumb">Products</Link>
          <span className="adm-ed-crumb-sep" aria-hidden="true">/</span>
          <strong className="adm-ed-topbar-title">
            {duplicate ? "Duplicate product" : draft.title || (product ? "Edit product" : "Add new product")}
          </strong>
          {dirty && <span className="adm-unsaved-pill">Unsaved</span>}
        </div>

        <div className="adm-ed-topbar-actions">
          <button type="button" className="adm-ed-pill-btn" onClick={() => setPreviewOpen(true)}>
            View
          </button>
          <button
            type="button"
            className="adm-ed-pill-btn"
            disabled={Boolean(saving)}
            onClick={() => void submitProduct("draft")}
          >
            {saving === "draft" ? "Saving…" : "Save draft"}
          </button>
          <button type="submit" className="adm-ed-pill-btn" disabled={Boolean(saving)}>
            {saving === "save" ? "Saving…" : "Save"}
          </button>
          <button
            type="button"
            className="adm-ed-pill-btn is-primary"
            disabled={Boolean(saving)}
            onClick={() => void submitProduct("publish")}
          >
            {saving === "publish" ? "Publishing…" : "Publish"}
          </button>
        </div>
      </header>

      {/* Banners */}
      {!canPersist && (
        <div className="adm-product-notice" role="status">
          <strong>{!backendStatus.schemaReady ? "Migration required" : "Staff sign-in required"}</strong>
          <span>
            {" "}{backendStatus.message}{" "}
            {!backendStatus.authenticated && backendStatus.schemaReady && (
              <Link href="/admin/login" className="adm-text-link">Sign in →</Link>
            )}
          </span>
        </div>
      )}

      {errors.length > 0 && (
        <div className="adm-error-banner" role="alert">
          <strong>Please fix the following before continuing:</strong>
          <ul>
            {errors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {notice && (
        <div className="adm-success-banner" role="status">
          <span>{notice}</span>
          {draft.status === "active" && draft.onlineStorePublished && draft.slug && (
            <Link href={`/products/${draft.slug}`} className="adm-text-link" target="_blank">
              View on storefront →
            </Link>
          )}
        </div>
      )}

      {/* Open Two-Column Editorial Layout (matching reference screenshot) */}
      <div className="adm-ed-grid">
        {/* ==================== LEFT MAIN COLUMN (~70%) ==================== */}
        <div className="adm-ed-main">
          {/* 1. Unified Product Information Card (Title + Description + URL Slug) */}
          <section className="adm-ed-card adm-ed-info-card">
            <div className="adm-ed-title-block">
              <label htmlFor="product-title" className="adm-ed-micro-label">Product title</label>
              <input
                id="product-title"
                className="adm-ed-title-input"
                placeholder="Bezel set round cut lab diamond tennis bracelet"
                value={draft.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setDraft((prev) => ({
                    ...prev,
                    title,
                    slug: slugEdited ? prev.slug : slugify(title),
                  }));
                  setDirty(true);
                }}
              />
            </div>

            <div className="adm-ed-short-description">
              <AdminFormField label="Short Description" htmlFor="product-short">
                <AdminTextarea
                  id="product-short"
                  rows={2}
                  maxLength={250}
                  placeholder="A brief product summary displayed below the title on the storefront."
                  value={draft.shortDescription}
                  onChange={(e) => update("shortDescription", e.target.value)}
                  aria-describedby="product-short-help product-short-count"
                />
              </AdminFormField>
              <div className="adm-ed-short-description-meta">
                <span id="product-short-help" className="adm-field-hint">
                  A brief product summary displayed below the product title on the storefront. Recommended: 100–250 characters.
                </span>
                <span id="product-short-count" className="adm-field-hint" aria-live="polite">
                  {draft.shortDescription.length}/250
                </span>
              </div>
            </div>

            <div className="adm-ed-desc-block">
              <RichTextEditor
                id="product-desc"
                value={draft.description}
                onChange={(html) => update("description", html)}
              />
            </div>

            <div className="adm-ed-slug-section">
              <div className="adm-ed-slug-head">
                <label htmlFor="product-slug" className="adm-ed-micro-label">Product handle / URL slug</label>
                <span
                  className={`adm-ed-slug-status${
                    displayedSlugState.available === true
                      ? " is-available"
                      : displayedSlugState.available === false
                        ? " is-taken"
                        : ""
                  }`}
                >
                  {displayedSlugState.checking
                    ? "Checking…"
                    : displayedSlugState.available === true
                      ? "Available"
                      : displayedSlugState.available === false
                        ? displayedSlugState.reason || "Unavailable"
                        : "Auto-generated from title"}
                </span>
              </div>
              <div className="adm-ed-slug-box">
                <span className="adm-ed-slug-prefix">ohiraa.com/products/</span>
                <input
                  id="product-slug"
                  className="adm-ed-slug-input"
                  placeholder="product-slug"
                  value={draft.slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    update("slug", slugify(e.target.value));
                  }}
                />
              </div>
            </div>
          </section>

          {/* Media Strip (directly beneath the Title/Description/Slug card) */}
          <section className="adm-ed-hero">
            <div className="adm-ed-media-strip">
              {draft.media.map((item, idx) => (
                <button
                  key={`${item.path}-${idx}`}
                  type="button"
                  className={`adm-ed-media-tile${idx === 0 && item.kind === "image" ? " is-featured" : ""}`}
                  title={item.alt || "Edit media"}
                  onClick={() => setMediaDrawerOpen(true)}
                >
                  {item.kind === "video" ? (
                    <video src={item.path} muted playsInline />
                  ) : (
                    <Image src={item.path} alt={item.alt || "Product media"} fill sizes="120px" unoptimized />
                  )}
                  {item.variantOptionValue && (
                    <span className="adm-ed-tile-tag">{item.variantOptionValue}</span>
                  )}
                </button>
              ))}

              <input
                ref={quickFileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime"
                multiple
                hidden
                onChange={(e) => {
                  void handleQuickUpload(e.target.files);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                className="adm-ed-media-add"
                disabled={quickUploading}
                onClick={() => quickFileInputRef.current?.click()}
                title="Upload product images"
              >
                {quickUploading ? "…" : "+"}
                <span>{draft.media.length === 0 ? "Add media" : "Upload"}</span>
              </button>

              <button
                type="button"
                className="adm-ed-media-manage"
                onClick={() => setMediaDrawerOpen((v) => !v)}
              >
                {mediaDrawerOpen ? "Close manager" : draft.media.length ? "Manage media" : "Library"}
              </button>
            </div>

            {mediaDrawerOpen && (
              <div className="adm-ed-media-drawer">
                <MediaManager
                  media={draft.media}
                  metalColorOptions={variantColors}
                  variants={draft.variants}
                  onChange={(media) => update("media", media)}
                  canUpload={canPersist}
                />
              </div>
            )}

            {/* Subtle inline link strip for base SKU and default pricing */}
            <div className="adm-ed-sublinks">
              <button
                type="button"
                className="adm-ed-subtle-btn"
                onClick={() => setBaseSkuOpen((v) => !v)}
              >
                {baseSkuOpen ? "− Hide base SKU" : "+ Base SKU"}
              </button>
              <button
                type="button"
                className="adm-ed-subtle-btn"
                onClick={() => setPricingOpen((v) => !v)}
              >
                {pricingOpen ? "− Hide default pricing & stock" : `Default price: ${draft.price ? formatUsd(Number(draft.price)) : "Not set"}`}
              </button>
              {variantColors.length > 0 && (
                <button
                  type="button"
                  className="adm-ed-subtle-btn"
                  onClick={() => setColorMediaOpen((v) => !v)}
                >
                  {colorMediaStatus.missing > 0
                    ? `⚠ Colour galleries (${colorMediaStatus.covered}/${colorMediaStatus.total})`
                    : `Colour galleries (${colorMediaStatus.covered}/${colorMediaStatus.total})`}
                </button>
              )}
            </div>

            {baseSkuOpen && (
              <div className="adm-ed-expand-box">
                <div className="adm-field-grid">
                  <AdminFormField label="Base SKU prefix" htmlFor="product-sku">
                    <AdminInput
                      id="product-sku"
                      placeholder="001"
                      value={draft.sku}
                      onChange={(e) => update("sku", e.target.value)}
                    />
                  </AdminFormField>
                </div>
              </div>
            )}

            {pricingOpen && (
              <div className="adm-ed-expand-box">
                <div className="adm-pricing-grid">
                  <AdminFormField label="Default price" htmlFor="product-price">
                    <AdminInput
                      id="product-price"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={draft.price}
                      onChange={(e) => update("price", e.target.value)}
                    />
                  </AdminFormField>
                  <AdminFormField label="Compare-at" htmlFor="product-compare">
                    <AdminInput
                      id="product-compare"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={draft.compareAtPrice}
                      onChange={(e) => update("compareAtPrice", e.target.value)}
                    />
                  </AdminFormField>
                  <AdminFormField label="Cost per item" htmlFor="product-cost">
                    <AdminInput
                      id="product-cost"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={draft.costPerItem}
                      onChange={(e) => update("costPerItem", e.target.value)}
                    />
                  </AdminFormField>
                  <AdminFormField label="Single-item qty" htmlFor="product-qty">
                    <AdminInput
                      id="product-qty"
                      type="number"
                      min="0"
                      step="1"
                      value={draft.inventoryQuantity}
                      onChange={(e) => update("inventoryQuantity", e.target.value)}
                    />
                  </AdminFormField>
                </div>
                <div className="adm-profit-row">
                  <div>
                    <span className="adm-eyebrow">Profit</span>
                    <strong>{pricingStats.profit}</strong>
                  </div>
                  <div>
                    <span className="adm-eyebrow">Margin</span>
                    <strong>{pricingStats.margin}</strong>
                  </div>
                  <label className="adm-check-label">
                    <input
                      type="checkbox"
                      checked={draft.taxable}
                      onChange={(e) => update("taxable", e.target.checked)}
                    />
                    Charge tax
                  </label>
                  <label className="adm-check-label">
                    <input
                      type="checkbox"
                      checked={draft.trackInventory}
                      onChange={(e) => update("trackInventory", e.target.checked)}
                    />
                    Track inventory
                  </label>
                  {draft.variants.length > 0 && (
                    <button type="button" className="adm-secondary-button" onClick={applyBasePriceToAllVariants}>
                      Apply to all variants
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* 2. Split-Pane Options & Variants (exact Shopify reference layout) */}
          <section className="adm-ed-variants-block">
            <VariantEditor
              productTitle={draft.title}
              rows={draft.variants}
              initialAxes={draft.variantOptions.axes}
              onChange={(rows) => update("variants", rows)}
              onAxesChange={handleAxesChange}
              attributes={PRODUCT_ATTRIBUTE_REGISTRY.filter((def) => def.supportsVariants)}
              jewelleryType={draft.jewelleryType}
              category={draft.category}
              prefix={draft.sku}
              price={draft.price}
              compareAtPrice={draft.compareAtPrice}
              costPerItem={draft.costPerItem}
              taxable={draft.taxable}
              onTaxableChange={(val) => update("taxable", val)}
              baseProduct={{
                sku: draft.sku,
                barcode: draft.barcode,
                trackInventory: draft.trackInventory,
                inventoryQuantity: draft.inventoryQuantity,
                continueSelling: draft.continueSelling,
                onPatch: (p) => {
                  setDraft((prev) => ({
                    ...prev,
                    ...(p.price !== undefined ? { price: p.price } : {}),
                    ...(p.compareAtPrice !== undefined ? { compareAtPrice: p.compareAtPrice } : {}),
                    ...(p.costPerItem !== undefined ? { costPerItem: p.costPerItem } : {}),
                    ...(p.sku !== undefined ? { sku: p.sku } : {}),
                    ...(p.barcode !== undefined ? { barcode: p.barcode } : {}),
                    ...(p.trackInventory !== undefined ? { trackInventory: p.trackInventory } : {}),
                    ...(p.inventoryQuantity !== undefined ? { inventoryQuantity: p.inventoryQuantity } : {}),
                    ...(p.continueSelling !== undefined ? { continueSelling: p.continueSelling } : {}),
                  }));
                  setDirty(true);
                },
              }}
              shipping={{
                requiresShipping: draft.requiresShipping,
                weight: draft.shippingWeight,
                weightUnit: draft.shippingWeightUnit,
                length: draft.shippingDimensions?.length,
                width: draft.shippingDimensions?.width,
                height: draft.shippingDimensions?.height,
              }}
              onShippingChange={(patch) => {
                setDraft((prev) => ({
                  ...prev,
                  ...(patch.requiresShipping !== undefined ? { requiresShipping: patch.requiresShipping } : {}),
                  ...(patch.weight !== undefined ? { shippingWeight: patch.weight } : {}),
                  ...(patch.weightUnit !== undefined ? { shippingWeightUnit: patch.weightUnit } : {}),
                  shippingDimensions: {
                    ...prev.shippingDimensions,
                    ...(patch.length !== undefined ? { length: patch.length } : {}),
                    ...(patch.width !== undefined ? { width: patch.width } : {}),
                    ...(patch.height !== undefined ? { height: patch.height } : {}),
                  },
                }));
                setDirty(true);
              }}
              media={draft.media}
              onAxesColorsChange={handleAxesColorsChange}
              onJumpToVariantMedia={() => {
                setColorMediaOpen(true);
                window.setTimeout(() => {
                  document.getElementById("ohiraa-variant-media-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }, 40);
              }}
            />
          </section>

          {/* Colour-specific multi-image galleries (collapsible, open when toggled or when missing images) */}
          {(colorMediaOpen || (variantColors.length > 0 && colorMediaStatus.missing > 0)) && (
            <section id="ohiraa-variant-media-section" className="adm-ed-card">
              <button
                type="button"
                className="adm-ed-card-head"
                onClick={() => setColorMediaOpen((v) => !v)}
              >
                <div className="adm-ed-card-head-left">
                  <h2>Colour-specific media galleries</h2>
                  <span className={`adm-summary-pill${colorMediaStatus.missing > 0 ? " is-warn" : " is-ok"}`}>
                    {colorMediaStatus.covered}/{colorMediaStatus.total} assigned
                  </span>
                </div>
                <span className="adm-ed-caret">{colorMediaOpen ? "⌃" : "⌄"}</span>
              </button>
              <div className="adm-ed-card-body">
                <ColorMediaManager
                  media={draft.media}
                  colors={variantColors}
                  variants={draft.variants}
                  productTitle={draft.title}
                  onChange={(media) => update("media", media)}
                  canUpload={canPersist}
                />
              </div>
            </section>
          )}

          {/* 3. Category Metafields Card (exact horizontal pill rows from screenshot) */}
          <section className="adm-ed-card">
            <button
              type="button"
              className="adm-ed-card-head"
              aria-expanded={catMetaOpen}
              onClick={() => setCatMetaOpen((v) => !v)}
            >
              <div className="adm-ed-card-head-left">
                <h2>Category metafields</h2>
                <span className="adm-ed-head-sub">
                  {draft.category ? `${collectionLabels[draft.category]} in Jewellery` : "Select category in sidebar"}
                </span>
              </div>
              <span className="adm-ed-caret" style={{ transform: catMetaOpen ? "rotate(0deg)" : "rotate(180deg)" }}>⌃</span>
            </button>

            {catMetaOpen && (
              <div className="adm-ed-meta-table">
                {CATEGORY_META_ROWS.map((row) => {
                  const currentVal = String((draft.specifications as Record<string, unknown>)[row.key] ?? "");
                  const isColorRow = Boolean(row.isColor);
                  const isPurityRow = Boolean(row.isPurity);
                  const isMulti = Boolean(row.multiSelect);
                  const isReadOnly = Boolean(row.readOnlyFromVariants);
                  const isOpen = !isReadOnly && editingCatMetaKey === row.key;
                  const matchToken = (a: string, b: string) =>
                    isPurityRow ? normalizePurityToken(a) === normalizePurityToken(b) : normalizeToken(a) === normalizeToken(b);

                  const specValues = parseMultiSpec(currentVal);
                  const syncedValues = isColorRow
                    ? variantColors
                    : isPurityRow
                      ? extractPuritiesFromDraft(draft)
                      : [];

                  const selectedValues: string[] = [];
                  const sourcePool = isReadOnly ? syncedValues : [...syncedValues, ...specValues];
                  for (const val of sourcePool) {
                    if (!selectedValues.some((existing) => matchToken(existing, val))) {
                      selectedValues.push(isPurityRow ? formatPurityLabel(val) : val);
                    }
                  }

                  function toggleMetaOption(opt: string) {
                    if (isReadOnly) return;
                    if (!isMulti) {
                      updateSpec(row.key, matchToken(currentVal, opt) ? "" : opt);
                      return;
                    }
                    const existsInSpec = specValues.some((v) => matchToken(v, opt));
                    const nextSpec = existsInSpec
                      ? specValues.filter((v) => !matchToken(v, opt))
                      : [...specValues, opt];
                    updateSpec(row.key, nextSpec.join(", "));
                  }

                  return (
                    <div
                      className={`adm-ed-meta-row${isReadOnly ? "" : " is-clickable"}${isOpen ? " is-editing" : ""}`}
                      key={row.key}
                      onClick={() => !isReadOnly && !isOpen && setEditingCatMetaKey(row.key)}
                    >
                      <span className="adm-ed-meta-key">{row.label}</span>
                      <div className="adm-ed-pill-choices">
                        {isReadOnly ? (
                          selectedValues.length > 0 ? (
                            <>
                              {selectedValues.map((val) => {
                                const swatch = isColorRow ? getMetalSwatchStyle(val) : null;
                                return (
                                  <span key={val} className="adm-ed-meta-chip is-selected-plain">
                                    {swatch && (
                                      <span
                                        className="adm-swatch-dot"
                                        style={{ width: 14, height: 14, background: swatch.background, borderColor: swatch.borderColor }}
                                      />
                                    )}
                                    <span>{val}</span>
                                  </span>
                                );
                              })}
                              <span className="adm-ed-empty-val" style={{ marginLeft: 4 }}>
                                Synced from variants above
                              </span>
                            </>
                          ) : (
                            <span className="adm-ed-empty-val">Set in options above</span>
                          )
                        ) : isOpen ? (
                          <>
                            {row.options.map((opt) => {
                              const isSelected = selectedValues.some((v) => matchToken(v, opt));
                              const isSyncedFromVariant = syncedValues.some((v) => matchToken(v, opt));
                              const swatch = isColorRow ? getMetalSwatchStyle(opt) : null;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  aria-pressed={isSelected}
                                  title={
                                    isSyncedFromVariant
                                      ? "Synced from product variants above"
                                      : isSelected
                                        ? "Click to remove"
                                        : "Click to select"
                                  }
                                  className={`adm-ed-meta-chip${isSelected ? " is-active" : ""}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleMetaOption(opt);
                                  }}
                                >
                                  {swatch && (
                                    <span
                                      className="adm-swatch-dot"
                                      style={{ width: 13, height: 13, background: swatch.background, borderColor: swatch.borderColor }}
                                    />
                                  )}
                                  <span>{opt}</span>
                                  {isSelected && <span className="adm-ed-chip-check" aria-hidden="true">✓</span>}
                                </button>
                              );
                            })}
                            <button
                              type="button"
                              className="adm-link-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingCatMetaKey(null);
                              }}
                            >
                              Done
                            </button>
                          </>
                        ) : selectedValues.length > 0 ? (
                          <>
                            {selectedValues.map((val) => {
                              const swatch = isColorRow ? getMetalSwatchStyle(val) : null;
                              return (
                                <span key={val} className="adm-ed-meta-chip is-selected-plain">
                                  {swatch && (
                                    <span
                                      className="adm-swatch-dot"
                                      style={{ width: 14, height: 14, background: swatch.background, borderColor: swatch.borderColor }}
                                    />
                                  )}
                                  <span>{val}</span>
                                </span>
                              );
                            })}
                            <button
                              type="button"
                              className="adm-ed-meta-add-btn"
                              aria-label={`Add or edit ${row.label}`}
                              title={`Add or edit ${row.label}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingCatMetaKey(row.key);
                              }}
                            >
                              +
                            </button>
                          </>
                        ) : (
                          <>
                            <span className="adm-ed-empty-val">Select…</span>
                            <button
                              type="button"
                              className="adm-ed-meta-add-btn"
                              aria-label={`Add ${row.label}`}
                              title={`Add ${row.label}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingCatMetaKey(row.key);
                              }}
                            >
                              +
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div
                  className={`adm-ed-meta-row is-clickable${editingCatMetaKey === "additional_categories" ? " is-editing" : ""}`}
                  onClick={() => editingCatMetaKey !== "additional_categories" && setEditingCatMetaKey("additional_categories")}
                >
                  <span className="adm-ed-meta-key">Additional categories</span>
                  <div className="adm-ed-pill-choices">
                    {editingCatMetaKey === "additional_categories" ? (
                      <>
                        {Object.entries(collectionLabels)
                          .filter(([key]) => key !== draft.category)
                          .map(([key, label]) => {
                            const checked = draft.additionalCategories.includes(key as CollectionSlug);
                            return (
                              <button
                                key={key}
                                type="button"
                                aria-pressed={checked}
                                className={`adm-ed-meta-chip${checked ? " is-active" : ""}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  update(
                                    "additionalCategories",
                                    checked
                                      ? draft.additionalCategories.filter((v) => v !== key)
                                      : [...draft.additionalCategories, key as CollectionSlug],
                                  );
                                }}
                              >
                                <span>{label}</span>
                                {checked && <span className="adm-ed-chip-check" aria-hidden="true">✓</span>}
                              </button>
                            );
                          })}
                        <button
                          type="button"
                          className="adm-link-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingCatMetaKey(null);
                          }}
                        >
                          Done
                        </button>
                      </>
                    ) : draft.additionalCategories.length > 0 ? (
                      <>
                        {draft.additionalCategories.map((slug) => (
                          <span key={slug} className="adm-ed-meta-chip is-selected-plain">
                            {collectionLabels[slug]}
                          </span>
                        ))}
                        <button
                          type="button"
                          className="adm-ed-meta-add-btn"
                          aria-label="Add or edit additional categories"
                          title="Add or edit additional categories"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingCatMetaKey("additional_categories");
                          }}
                        >
                          +
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="adm-ed-empty-val">None</span>
                        <button
                          type="button"
                          className="adm-ed-meta-add-btn"
                          aria-label="Add additional categories"
                          title="Add additional categories"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingCatMetaKey("additional_categories");
                          }}
                        >
                          +
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 4. Product Metafields Card (common core attributes shared by all jewellery) */}
          <section className="adm-ed-card">
            <button
              type="button"
              className="adm-ed-card-head"
              aria-expanded={prodMetaOpen}
              onClick={() => setProdMetaOpen((v) => !v)}
            >
              <h2>Product metafields</h2>
              <span className="adm-ed-caret" style={{ transform: prodMetaOpen ? "rotate(0deg)" : "rotate(180deg)" }}>⌃</span>
            </button>

            {prodMetaOpen && (
              <div className="adm-ed-meta-table">
                {PRODUCT_META_FIELDS.map(renderMetaFieldRow)}
                <div className="adm-ed-meta-row">
                  <span className="adm-ed-meta-key">Contains diamonds</span>
                  <label className="adm-check-label">
                    <input
                      type="checkbox"
                      checked={draft.hasDiamonds}
                      onChange={(e) => update("hasDiamonds", e.target.checked)}
                    />
                    <span>{draft.hasDiamonds ? "Yes" : "No"}</span>
                  </label>
                </div>
              </div>
            )}
          </section>

          {/* 4b. Additional Product Metafields (dynamic per selected category / jewellery type) */}
          <section className="adm-ed-card">
            <button
              type="button"
              className="adm-ed-card-head"
              aria-expanded={additionalMetaOpen}
              onClick={() => setAdditionalMetaOpen((v) => !v)}
            >
              <div className="adm-ed-card-head-left">
                <h2>Additional product metafields</h2>
                <span className="adm-ed-head-sub">
                  {activeMetaTypeLabel ? `${activeMetaTypeLabel} attributes` : "Select category in sidebar"}
                </span>
              </div>
              <span className="adm-ed-caret" style={{ transform: additionalMetaOpen ? "rotate(0deg)" : "rotate(180deg)" }}>⌃</span>
            </button>

            {additionalMetaOpen && (
              additionalMetaFields.length > 0 ? (
                <div className="adm-ed-meta-table">
                  {additionalMetaFields.map(renderMetaFieldRow)}
                </div>
              ) : (
                <div className="adm-ed-card-body">
                  <p className="adm-editor-note">
                    Select a category or jewellery type in the right sidebar to see category-specific fields (e.g. Ring Size &amp; Width for Rings, Necklace Length &amp; Chain Type for Necklaces, Bracelet Length for Bracelets, or Earring Style &amp; Backing for Earrings).
                  </p>
                </div>
              )
            )}
          </section>

          {/* 5. Search Engine Listing Card (exact Google preview + right thumbnail) */}
          <section className="adm-ed-card">
            <div className="adm-ed-card-head">
              <h2>Search engine listing</h2>
              <button
                type="button"
                className="adm-ed-head-link"
                onClick={() => setSeoEditing((v) => !v)}
              >
                {seoEditing ? "Done" : "Edit"}
              </button>
            </div>
            <div className="adm-ed-card-body">
              <div className="adm-ed-seo-card" onClick={() => !seoEditing && setSeoEditing(true)}>
                <div className="adm-ed-seo-copy">
                  <strong>{seoTitleText}</strong>
                  <p>{seoMetaText}</p>
                  <div className="adm-ed-seo-domain">
                    <span className="adm-ed-seo-favicon">O</span>
                    <div>
                      <span className="adm-ed-seo-site">{draft.vendor || "OHIRAA"}</span>
                      <span className="adm-ed-seo-url">https://ohiraa.com/products/{draft.slug || "product-slug"}</span>
                    </div>
                  </div>
                </div>
                {featuredImg && (
                  <div className="adm-ed-seo-thumb">
                    <Image src={featuredImg} alt="" fill sizes="108px" unoptimized />
                  </div>
                )}
              </div>

              {seoEditing && (
                <div className="adm-ed-expand-box" style={{ marginTop: 12 }}>
                  <AdminFormField label={`SEO page title (${draft.seoTitle.length}/70)`} htmlFor="product-seo-title">
                    <AdminInput
                      id="product-seo-title"
                      maxLength={70}
                      placeholder={draft.title || "Aurora Oval Halo Ring | OHIRAA"}
                      value={draft.seoTitle}
                      onChange={(e) => update("seoTitle", e.target.value)}
                    />
                  </AdminFormField>
                  <AdminFormField label={`Meta description (${draft.metaDescription.length}/160)`} htmlFor="product-seo-meta">
                    <AdminTextarea
                      id="product-seo-meta"
                      rows={3}
                      maxLength={160}
                      placeholder="Write a concise summary for search engines."
                      value={draft.metaDescription}
                      onChange={(e) => update("metaDescription", e.target.value)}
                    />
                  </AdminFormField>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* ==================== RIGHT SIDEBAR (~30%) ==================== */}
        <aside className="adm-ed-side">
          {/* Status + Publishing */}
          <section className="adm-ed-side-block">
            <div className="adm-ed-status-row">
              <span className={`adm-ed-status-dot ${statusTone}`} />
              <select
                aria-label="Product status"
                className="adm-ed-status-select"
                value={draft.status ?? "draft"}
                onChange={(e) => update("status", e.target.value as ProductStatus)}
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <label className="adm-ed-channel-row">
              <input
                type="checkbox"
                checked={draft.onlineStorePublished}
                onChange={(e) => update("onlineStorePublished", e.target.checked)}
              />
              <span>Online Store</span>
            </label>

            <p className="adm-ed-side-note">
              {publishChecklist.ready
                ? "Ready to publish to OHIRAA."
                : `${publishChecklist.issues.length} item${publishChecklist.issues.length === 1 ? "" : "s"} needed to publish: ${publishChecklist.issues[0]}`}
            </p>
          </section>

          {/* Compact Organization Key-Value Block */}
          <section className="adm-ed-side-block adm-ed-kv-list">
            <div className="adm-ed-kv-row">
              <span>Category</span>
              <select
                aria-label="Category"
                value={draft.category}
                onChange={(e) => handleCategoryChange(e.target.value as CollectionSlug | "")}
              >
                <option value="">None</option>
                {taxonomy.categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
            {draft.category && (
              <div className="adm-ed-kv-row">
                <span>Subcategory</span>
                <select
                  aria-label="Subcategory"
                  value={draft.subcategory}
                  onChange={(e) => {
                    const sub = e.target.value;
                    setDraft((prev) => ({
                      ...prev,
                      subcategory: sub,
                      jewelleryType:
                        resolveJewelleryTypeFromHierarchy(prev.category || undefined, sub) ?? prev.jewelleryType,
                    }));
                    setDirty(true);
                  }}
                >
                  <option value="">None</option>
                  {subcategoriesForSelected.map((s) => (
                    <option key={s.slug} value={s.slug}>{s.name}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="adm-ed-kv-row">
              <span>Type</span>
              <select
                aria-label="Jewellery type"
                value={draft.jewelleryType}
                onChange={(e) => update("jewelleryType", e.target.value as JewelleryType | "")}
              >
                <option value="">None</option>
                {jewelleryTypes.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="adm-ed-kv-row">
              <span>Vendor</span>
              <input
                aria-label="Vendor"
                value={draft.vendor}
                onChange={(e) => update("vendor", e.target.value)}
              />
            </div>
          </section>

          {/* Collections */}
          <section className="adm-ed-side-block">
            <div className="adm-ed-side-head">
              <h3>Collections</h3>
              <button
                type="button"
                className="adm-ed-plus-btn"
                aria-label="Manage collections"
                onClick={() => setColPickerOpen((v) => !v)}
              >
                +
              </button>
            </div>
            {draft.collectionSlugs.length > 0 ? (
              <div className="adm-ed-chip-wrap">
                {draft.collectionSlugs.map((slug) => {
                  const col = taxonomy.collections.find((c) => c.slug === slug);
                  return (
                    <span className="adm-ed-side-chip" key={slug}>
                      {col?.title ?? slug}
                      <button
                        type="button"
                        aria-label={`Remove ${slug}`}
                        onClick={() => update("collectionSlugs", draft.collectionSlugs.filter((s) => s !== slug))}
                      >
                        ×
                      </button>
                    </span>
                  );
                })}
              </div>
            ) : (
              <p className="adm-ed-side-note">No collections assigned</p>
            )}
            {colPickerOpen && (
              <div className="adm-ed-side-picker">
                <AdminInput
                  placeholder="Search collections..."
                  value={colQuery}
                  onChange={(e) => setColQuery(e.target.value)}
                />
                <div className="adm-scroll-checklist">
                  {filteredCollections.map((col) => (
                    <label key={col.slug} className="adm-check-label">
                      <input
                        type="checkbox"
                        checked={draft.collectionSlugs.includes(col.slug)}
                        onChange={(e) =>
                          update(
                            "collectionSlugs",
                            e.target.checked
                              ? [...draft.collectionSlugs, col.slug]
                              : draft.collectionSlugs.filter((s) => s !== col.slug),
                          )
                        }
                      />
                      {col.title}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Tags */}
          <section className="adm-ed-side-block">
            <div className="adm-ed-side-head">
              <h3>Tags</h3>
              <button
                type="button"
                className="adm-ed-plus-btn"
                aria-label="Add tags"
                onClick={() => setTagPickerOpen((v) => !v)}
              >
                +
              </button>
            </div>
            {draft.tags.length > 0 ? (
              <div className="adm-ed-chip-wrap">
                {draft.tags.map((tag) => (
                  <span className="adm-ed-side-chip" key={tag}>
                    {tag}
                    <button
                      type="button"
                      aria-label={`Remove tag ${tag}`}
                      onClick={() => update("tags", draft.tags.filter((t) => t !== tag))}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="adm-ed-side-note">No tags yet</p>
            )}
            {tagPickerOpen && (
              <div className="adm-ed-side-picker">
                <div className="adm-inline-add">
                  <AdminInput
                    placeholder="Add tag & Enter"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag(tagInput);
                      }
                    }}
                  />
                  <button type="button" className="adm-secondary-button" onClick={() => addTag(tagInput)}>
                    Add
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Compact Storefront Preview */}
          <section className="adm-ed-side-block">
            <div className="adm-ed-side-head">
              <h3>Storefront preview</h3>
              <span className="adm-ed-side-note" style={{ margin: 0 }}>
                {activeVariants.length > 0 ? `${activeVariants.length} var` : "Single"}
              </span>
            </div>
            <div className="adm-draft-preview" style={{ marginTop: 8 }}>
              {previewImg ? (
                <div className="adm-preview-thumb">
                  <Image src={previewImg} alt={draft.title || "Product"} fill sizes="260px" unoptimized />
                </div>
              ) : (
                <div className="adm-preview-empty">No image yet</div>
              )}
              {variantColors.length > 0 && (
                <div className="adm-swatch-row">
                  {variantColors.map((color) => {
                    const swatch = getMetalSwatchStyle(color);
                    const isActive = normalizeToken(color) === normalizeToken(previewColor);
                    return (
                      <button
                        key={color}
                        type="button"
                        title={color}
                        className={`adm-swatch-btn${isActive ? " is-active" : ""}`}
                        onClick={() => {
                          setPreviewColor(color);
                          setPreviewThumbIdx(0);
                        }}
                      >
                        <span className="adm-swatch-inner" style={{ background: swatch.background }} />
                      </button>
                    );
                  })}
                  <span className="adm-field-hint" style={{ margin: 0 }}>{previewColor}</span>
                </div>
              )}
              <span className="adm-preview-price">
                {previewPrice ? formatUsd(Number(previewPrice)) : "Price not set"}
                {previewCompare && Number(previewCompare) > Number(previewPrice) && (
                  <del>{formatUsd(Number(previewCompare))}</del>
                )}
              </span>
              <button
                type="button"
                className="adm-ed-pill-btn"
                style={{ width: "100%", justifyContent: "center" }}
                onClick={() => setPreviewOpen(true)}
              >
                Open full preview
              </button>
            </div>
          </section>
        </aside>
      </div>

      {/* Private Storefront Preview Modal */}
      {previewOpen && (
        <div
          className="adm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Storefront product preview"
          onClick={() => setPreviewOpen(false)}
        >
          <div className="adm-modal-card adm-modal-storefront" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <div>
                <span className="adm-eyebrow">
                  Private storefront preview ({draft.status ?? "draft"}
                  {!draft.onlineStorePublished ? " · not public" : ""})
                </span>
                <h3>{draft.title || "Untitled product"}</h3>
              </div>
              <button type="button" className="adm-secondary-button" onClick={() => setPreviewOpen(false)}>
                Close preview
              </button>
            </div>

            <div className="adm-storefront-preview-grid">
              <div className="adm-storefront-preview-gallery">
                <div className="adm-storefront-preview-media">
                  {previewImg ? (
                    <Image src={previewImg} alt={draft.title || "Preview"} fill sizes="460px" unoptimized />
                  ) : (
                    <div className="adm-preview-empty">Upload an image to preview</div>
                  )}
                </div>
                {previewGallery.items.length > 1 && (
                  <div className="adm-preview-thumbs">
                    {previewGallery.items.map((img, i) => (
                      <button
                        key={`${img.url}-${i}`}
                        type="button"
                        className={i === previewThumbIdx ? "is-active" : ""}
                        onClick={() => setPreviewThumbIdx(i)}
                      >
                        <Image src={img.url} alt="" fill sizes="56px" unoptimized />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="adm-storefront-preview-info">
                <p className="adm-preview-crumb">
                  Home › {draft.category ? collectionLabels[draft.category] : "Category"}
                  {draft.subcategory ? ` › ${draft.subcategory.replace(/-/g, " ")}` : ""} › {draft.title || "Product"}
                </p>
                <h2>{draft.title || "Untitled product"}</h2>
                <p className="adm-preview-price-lg">
                  {formatUsd(Number(previewPrice) || 0)}
                  {previewCompare && Number(previewCompare) > Number(previewPrice) && (
                    <del>{formatUsd(Number(previewCompare))}</del>
                  )}
                </p>
                <p className={previewInStock ? "adm-inline-success" : "adm-inline-error"} style={{ margin: 0 }}>
                  {previewInStock ? "In stock" : "Out of stock"}
                  {activePreviewVariant?.sku ? ` · SKU: ${activePreviewVariant.sku}` : ""}
                </p>
                {draft.shortDescription && <p className="adm-rte-preview">{draft.shortDescription}</p>}

                {variantColors.length > 0 && (
                  <div>
                    <span className="adm-field-label" style={{ marginBottom: 8 }}>
                      Metal Colour: {previewColor}
                    </span>
                    <div className="adm-swatch-row">
                      {variantColors.map((color) => {
                        const swatch = getMetalSwatchStyle(color);
                        const isActive = normalizeToken(color) === normalizeToken(previewColor);
                        return (
                          <button
                            key={color}
                            type="button"
                            className={`adm-swatch-btn${isActive ? " is-active" : ""}`}
                            onClick={() => {
                              setPreviewColor(color);
                              setPreviewThumbIdx(0);
                            }}
                            title={color}
                          >
                            <span className="adm-swatch-inner" style={{ background: swatch.background }} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {draft.variants.length > 0 && (
                  <AdminFormField label="Preview variant" htmlFor="preview-variant-select">
                    <AdminSelect
                      id="preview-variant-select"
                      value={String(draft.variants.indexOf(activePreviewVariant ?? draft.variants[0]))}
                      onChange={(e) => {
                        const idx = Number(e.target.value);
                        setPreviewVariantIdx(idx);
                        const v = draft.variants[idx];
                        if (v) {
                          const cEntry = Object.entries(v.options).find(([k]) => isColorOptionKey(k));
                          if (cEntry) setPreviewColor(cEntry[1]);
                        }
                        setPreviewThumbIdx(0);
                      }}
                    >
                      {draft.variants.map((v, i) => (
                        <option key={v.sku || i} value={i}>
                          {Object.values(v.options).join(" / ")} — {v.sku} ({formatUsd(Number(v.price) || 0)})
                        </option>
                      ))}
                    </AdminSelect>
                  </AdminFormField>
                )}

                {draft.description && (
                  <div
                    className="adm-rte-preview"
                    dangerouslySetInnerHTML={{ __html: sanitizeRichTextHtml(draft.description) }}
                  />
                )}

                <dl className="adm-preview-specs">
                  {Object.entries(draft.specifications)
                    .filter(([, val]) => val !== null && val !== undefined && String(val).trim() !== "")
                    .map(([k, val]) => (
                      <div key={k}>
                        <dt>{k.replace(/_/g, " ")}</dt>
                        <dd>{String(val)}</dd>
                      </div>
                    ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
