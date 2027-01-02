"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  getAttributeLabel,
  type JewelleryType,
  type ProductAttributeDefinition,
  type ProductOptionAxisMeta,
} from "@/lib/product-attributes";
import type { ProductMedia, ProductVariantDraft } from "@/lib/admin/services/products";
import {
  adjustPrice,
  combinationCount,
  combinationKey,
  DEFAULT_SKU_TEMPLATE,
  generateCombinations,
  planVariants,
  sizeRange,
  validateVariant,
  variantSku,
  type VariantAxis,
} from "@/lib/admin/services/product-variants";
import { exportVariants, importVariants } from "@/lib/admin/services/product-variant-csv";
import { formatUsd } from "@/lib/currency";
import {
  formatOptionDisplayLabel,
  getMetalSwatchStyle,
  isColorOptionKey,
  normalizeToken,
  resolveVariantMediaGallery,
} from "@/lib/product-media-resolver";
import { AdminInput, AdminSelect } from "../admin-ui";

type ShippingSnapshot = {
  requiresShipping: boolean;
  weight: string;
  weightUnit: "g" | "kg" | "oz" | "lb";
  length?: string;
  width?: string;
  height?: string;
};

type Props = {
  productTitle?: string;
  rows: ProductVariantDraft[];
  initialAxes?: ProductOptionAxisMeta[];
  onChange: (rows: ProductVariantDraft[]) => void;
  onAxesChange?: (axes: ProductOptionAxisMeta[]) => void;
  attributes: readonly ProductAttributeDefinition[];
  jewelleryType: JewelleryType | "";
  category: string;
  prefix: string;
  price: string;
  compareAtPrice?: string;
  costPerItem?: string;
  taxable?: boolean;
  onTaxableChange?: (value: boolean) => void;
  baseProduct?: {
    sku: string;
    barcode: string;
    trackInventory: boolean;
    inventoryQuantity: string;
    continueSelling: boolean;
    onPatch: (patch: {
      price?: string;
      compareAtPrice?: string;
      costPerItem?: string;
      sku?: string;
      barcode?: string;
      trackInventory?: boolean;
      inventoryQuantity?: string;
      continueSelling?: boolean;
    }) => void;
  };
  shipping?: ShippingSnapshot;
  onShippingChange?: (patch: Partial<ShippingSnapshot>) => void;
  media: ProductMedia[];
  onAxesColorsChange?: (colors: string[]) => void;
  onJumpToVariantMedia?: () => void;
};

type PresetDef = {
  key: string;
  label: string;
  suggested: string[];
  types: Array<JewelleryType | "all">;
};

const QUICK_OPTION_PRESETS: PresetDef[] = [
  { key: "metal_color", label: "Metal Colour", suggested: ["Yellow Gold", "White Gold", "Rose Gold", "Platinum", "Silver"], types: ["all"] },
  { key: "metal_purity", label: "Gold Karat", suggested: ["9KT", "12KT", "14KT", "18KT", "22KT", "Platinum 950", "925 Silver"], types: ["all"] },
];

const BULK_VARIANT_COLUMNS = [
  { key: "price", label: "Price", section: "Pricing", defaultVisible: true },
  { key: "compareAtPrice", label: "Compare-at price", section: "Pricing", defaultVisible: false },
  { key: "costPerItem", label: "Cost per item", section: "Pricing", defaultVisible: false },
  { key: "taxable", label: "Charge taxes", section: "Pricing", defaultVisible: false },
  { key: "sku", label: "SKU", section: "Inventory", defaultVisible: true },
  { key: "barcode", label: "Barcodes", section: "Inventory", defaultVisible: false },
  { key: "continueSelling", label: "Continue selling when out of stock", section: "Inventory", defaultVisible: false },
  { key: "trackInventory", label: "Track quantity", section: "Inventory", defaultVisible: false },
  { key: "available", label: "Shop location — Available", section: "Quantities by location", defaultVisible: true },
  { key: "status", label: "Status", section: "Publishing", defaultVisible: false },
] as const;

const PACKAGE_PRESETS = [
  { id: "default", label: "Store default · OHIRAA Gift Box — 22 × 13.7 × 4.2 cm", length: "22", width: "13.7", height: "4.2" },
  { id: "ring-box", label: "Ring Velvet Box — 8 × 8 × 6 cm", length: "8", width: "8", height: "6" },
  { id: "necklace-box", label: "Necklace Presentation Case — 24 × 18 × 5 cm", length: "24", width: "18", height: "5" },
  { id: "custom", label: "Custom dimensions", length: "", width: "", height: "" },
];

const PAGE_SIZE = 25;

type EditableAxis = VariantAxis & { label?: string };

function PlaceholderImageIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="M21 15l-4.5-4.5L7 20" />
    </svg>
  );
}

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`adm-sp-switch${checked ? " is-on" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span className="adm-sp-switch-thumb" />
    </button>
  );
}

export function VariantEditor({
  productTitle,
  rows,
  initialAxes,
  onChange,
  onAxesChange,
  attributes,
  jewelleryType,
  category,
  prefix,
  price,
  compareAtPrice,
  costPerItem,
  taxable = true,
  onTaxableChange,
  baseProduct,
  shipping,
  onShippingChange,
  media,
  onAxesColorsChange,
  onJumpToVariantMedia,
}: Props) {
  const [axes, setAxes] = useState<EditableAxis[]>(() => {
    if (initialAxes?.length) {
      return initialAxes.map((a) => ({ key: a.key, label: a.label, values: [...a.values] }));
    }
    const map = new Map<string, string[]>();
    rows.forEach((row) =>
      Object.entries(row.options).forEach(([k, v]) => {
        const list = map.get(k) ?? [];
        if (!list.includes(v)) map.set(k, [...list, v]);
      }),
    );
    return Array.from(map, ([key, values]) => ({ key, values }));
  });

  const [viewMode, setViewMode] = useState<"grouped" | "table">("grouped");
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [columnQuery, setColumnQuery] = useState("");
  const [visibleBulkColumns, setVisibleBulkColumns] = useState<string[]>(
    BULK_VARIANT_COLUMNS.filter((column) => column.defaultVisible).map((column) => column.key),
  );
  const [optionsBuilderOpen, setOptionsBuilderOpen] = useState(false);
  const [groupByKey, setGroupByKey] = useState<string>(() => {
    const colorAxis = axes.find((a) => isColorOptionKey(a.key));
    return colorAxis?.key ?? axes[0]?.key ?? "";
  });
  const [allExpanded, setAllExpanded] = useState(true);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [activeOptionFilter, setActiveOptionFilter] = useState<{ key: string; value: string } | null>(null);
  const [showFilterSelect, setShowFilterSelect] = useState(false);

  // Right pane progressive disclosure state (mirrors reference screenshot cleanly)
  const [showCompareAt, setShowCompareAt] = useState(false);
  const [showCostInput, setShowCostInput] = useState(false);
  const [showBarcodeInput, setShowBarcodeInput] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [metafieldsOpen, setMetafieldsOpen] = useState(true);
  const [editingMetaKey, setEditingMetaKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"order" | "price-asc" | "price-desc" | "sku">("order");
  const [groupPriceValue, setGroupPriceValue] = useState("");
  const [showGroupPriceBar, setShowGroupPriceBar] = useState(false);

  const [newAxisKey, setNewAxisKey] = useState("");
  const [optionDropdownKey, setOptionDropdownKey] = useState<string | null>(null);
  const [customAxisName, setCustomAxisName] = useState("");
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [editingAxisKey, setEditingAxisKey] = useState<string | null>(null);
  const [range, setRange] = useState({ start: "5", end: "10", step: "1", axis: "metal_purity" });
  const [template, setTemplate] = useState(DEFAULT_SKU_TEMPLATE);
  const [preview, setPreview] = useState(false);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [bulkAction, setBulkAction] = useState("set-price");
  const [bulkValue, setBulkValue] = useState("");
  const [detailKey, setDetailKey] = useState<string>(() =>
    rows[0] ? combinationKey(rows[0].options) : "",
  );
  const [csvOpen, setCsvOpen] = useState(false);
  const [csvText, setCsvText] = useState("");

  const keyOf = (row: ProductVariantDraft) => combinationKey(row.options);

  const labelForAxis = (key: string) => {
    const found = axes.find((a) => a.key === key);
    if (found?.label?.trim()) return found.label.trim();
    const preset = QUICK_OPTION_PRESETS.find((p) => p.key === key);
    if (preset) return preset.label;
    const attr = attributes.find((a) => a.key === key);
    if (attr) return getAttributeLabel(attr, jewelleryType || undefined);
    return formatOptionDisplayLabel(key);
  };

  function syncAxes(next: EditableAxis[]) {
    setAxes(next);
    setPreview(false);
    setExcluded([]);
    setMessage("");
    setErrorMsg("");
    if (onAxesChange) {
      onAxesChange(next.map((a) => ({ key: a.key, label: a.label, values: a.values })));
    }
    const colorAxis = next.find((a) => isColorOptionKey(a.key));
    if (onAxesColorsChange) onAxesColorsChange(colorAxis?.values ?? []);
    if (!next.some((a) => a.key === groupByKey)) {
      setGroupByKey(colorAxis?.key ?? next[0]?.key ?? "");
    }
  }

  function addPresetAxis(key: string, label?: string, defaultValues: string[] = []) {
    if (!key || axes.some((a) => a.key === key)) return;
    syncAxes([...axes, { key, label, values: [...defaultValues] }]);
    setNewAxisKey("");
  }

  function addCustomAxis() {
    const rawName = customAxisName.trim();
    const cleaned = rawName.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    if (!cleaned || axes.some((a) => a.key === cleaned)) {
      if (cleaned) setErrorMsg(`Option "${rawName}" already exists.`);
      return;
    }
    syncAxes([...axes, { key: cleaned, label: rawName, values: [] }]);
    setCustomAxisName("");
  }

  function renameAxis(index: number, nextLabel: string) {
    syncAxes(axes.map((a, idx) => (idx === index ? { ...a, label: nextLabel } : a)));
  }

  function removeAxis(index: number) {
    const axis = axes[index];
    if (
      rows.length > 0 &&
      !window.confirm(`Remove option "${labelForAxis(axis.key)}"? Regenerate variants afterwards to update combinations.`)
    ) {
      return;
    }
    syncAxes(axes.filter((_, i) => i !== index));
  }

  function addValuesToAxis(axisIndex: number, raw: string) {
    const additions = raw.split(",").map((s) => s.trim()).filter(Boolean);
    if (!additions.length) return;
    const duplicates: string[] = [];
    const next = axes.map((axis, idx) => {
      if (idx !== axisIndex) return axis;
      const merged = [...axis.values];
      for (const val of additions) {
        if (merged.some((v) => v.toLowerCase() === val.toLowerCase())) duplicates.push(val);
        else merged.push(val);
      }
      return { ...axis, values: merged };
    });
    syncAxes(next);
    setDraftValues((prev) => ({ ...prev, [axes[axisIndex].key]: "" }));
    if (duplicates.length) setErrorMsg(`Skipped duplicate value(s): ${duplicates.join(", ")}.`);
  }

  function removeValue(axisIndex: number, valueIndex: number) {
    const axis = axes[axisIndex];
    const value = axis.values[valueIndex];
    const affected = rows.filter(
      (r) => r.enabled !== false && normalizeToken(r.options[axis.key]) === normalizeToken(value),
    ).length;
    if (
      affected > 0 &&
      !window.confirm(`Remove "${value}" from ${labelForAxis(axis.key)}? ${affected} active variant(s) will be disabled when you regenerate.`)
    ) {
      return;
    }
    syncAxes(
      axes.map((a, idx) =>
        idx === axisIndex ? { ...a, values: a.values.filter((_, vIdx) => vIdx !== valueIndex) } : a,
      ),
    );
  }

  function moveValue(axisIndex: number, valueIndex: number, dir: -1 | 1) {
    const target = valueIndex + dir;
    syncAxes(
      axes.map((axis, idx) => {
        if (idx !== axisIndex || target < 0 || target >= axis.values.length) return axis;
        const values = [...axis.values];
        const [item] = values.splice(valueIndex, 1);
        values.splice(target, 0, item);
        return { ...axis, values };
      }),
    );
  }

  function moveAxis(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= axes.length) return;
    const next = [...axes];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    syncAxes(next);
  }

  const relevantPresets = useMemo(() => {
    const activeType =
      jewelleryType ||
      (category === "rings" ? "ring" : category === "necklaces" ? "necklace" : category === "bracelets" ? "bracelet" : category === "earrings" ? "earring" : "");
    return QUICK_OPTION_PRESETS.filter(
      (p) =>
        !axes.some((a) => a.key === p.key) &&
        (p.types.includes("all") || !activeType || p.types.includes(activeType as JewelleryType)),
    );
  }, [axes, jewelleryType, category]);

  const count = useMemo(() => {
    if (!axes.length) return { value: 0, error: "" };
    try {
      return { value: combinationCount(axes), error: "" };
    } catch (err) {
      return { value: 0, error: (err as Error).message };
    }
  }, [axes]);

  const combinations = useMemo(
    () => (!axes.length || count.error ? [] : generateCombinations(axes)),
    [axes, count.error],
  );

  const planSummary = useMemo(() => {
    if (!preview || !axes.length) return null;
    try {
      return {
        plan: planVariants(
          rows,
          axes,
          prefix || "001",
          template,
          price || "0.00",
          excluded,
          jewelleryType || category || "ring",
          {
            compareAtPrice,
            costPerItem,
            trackInventory: true,
            inventoryQuantity: "0",
          },
        ),
        error: "",
      };
    } catch (err) {
      return { plan: null, error: (err as Error).message };
    }
  }, [preview, rows, axes, prefix, template, price, excluded, jewelleryType, category, compareAtPrice, costPerItem]);

  function commitGeneratedPlan(plan: ReturnType<typeof planVariants>) {
    if (
      plan.removed.length > 0 &&
      !window.confirm(
        `Disable ${plan.removed.length} existing variant(s) no longer matching these options? Their prices, SKUs, inventory, and history will be preserved.`,
      )
    ) {
      return;
    }
    const hydrated = plan.rows.map((r) => ({
      ...r,
      requiresShipping: r.requiresShipping ?? (shipping?.requiresShipping ?? true),
    }));
    onChange(hydrated);
    setPreview(false);
    setOptionsBuilderOpen(false);
    setSelected([]);
    setPage(1);
    setErrorMsg("");
    if (hydrated[0]) {
      setDetailKey(combinationKey(hydrated[0].options));
    }
    setMessage(
      `${plan.added.length} new variant(s) created · ${plan.retained.length} preserved · ${plan.removed.length} disabled.`,
    );
  }

  function applyQuickGenerate() {
    try {
      const plan = planVariants(
        rows,
        axes,
        prefix || "001",
        template,
        price || "0.00",
        excluded,
        jewelleryType || category || "ring",
        {
          compareAtPrice,
          costPerItem,
          trackInventory: true,
          inventoryQuantity: "0",
        },
      );
      commitGeneratedPlan(plan);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  function setPresetValues(preset: PresetDef, selectedValues: string[]) {
    const nextAxes = selectedValues.length
      ? axes.some((axis) => axis.key === preset.key)
        ? axes.map((axis) => axis.key === preset.key ? { ...axis, label: preset.label, values: selectedValues } : axis)
        : [...axes, { key: preset.key, label: preset.label, values: selectedValues }]
      : axes.filter((axis) => axis.key !== preset.key);

    syncAxes(nextAxes);
    setOptionDropdownKey(preset.key);

    if (
      activeOptionFilter?.key === preset.key &&
      !selectedValues.some((v) => normalizeToken(v) === normalizeToken(activeOptionFilter.value))
    ) {
      setActiveOptionFilter(null);
    }

    if (!nextAxes.length) {
      onChange([]);
      setDetailKey("");
      return;
    }

    try {
      const plan = planVariants(
        rows,
        nextAxes,
        prefix || "001",
        template,
        price || "0.00",
        [],
        jewelleryType || category || "ring",
        { compareAtPrice, costPerItem, trackInventory: true, inventoryQuantity: "0" },
      );

      // Build lookup of desired option combinations so re-checking a previously unchecked
      // saved variant cleanly re-enables it instead of leaving it stuck as Off.
      const desiredKeys = new Set([
        ...plan.retained.map(keyOf),
        ...plan.added.map(keyOf),
      ]);

      const hydrated = plan.rows.flatMap((row) => {
        const key = keyOf(row);
        const isDesired = desiredKeys.has(key);
        if (!isDesired) {
          // Drop unsaved draft-only variants cleanly; keep DB/order-referenced variants disabled for history.
          const isUnsavedDraft = !row.id || row.id.startsWith("draft:");
          if (isUnsavedDraft && !row.orderReferences) return [];
          return [{ ...row, enabled: false, requiresShipping: row.requiresShipping ?? (shipping?.requiresShipping ?? true) }];
        }
        return [
          {
            ...row,
            enabled: true,
            requiresShipping: row.requiresShipping ?? (shipping?.requiresShipping ?? true),
          },
        ];
      });

      onChange(hydrated);
      setPage(1);
      setSelected([]);
      const stillValidDetail = hydrated.find((r) => r.enabled !== false && keyOf(r) === detailKey);
      const firstActive = hydrated.find((r) => r.enabled !== false) ?? hydrated[0];
      setDetailKey(stillValidDetail ? keyOf(stillValidDetail) : firstActive ? keyOf(firstActive) : "");
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  const allOptionKeys = useMemo(
    () => [
      ...new Set([
        ...axes.map((a) => a.key),
        ...rows.filter((r) => r.enabled !== false).flatMap((r) => Object.keys(r.options)),
      ]),
    ],
    [axes, rows],
  );

  // Build pill chip bar axes from explicit axes first, and only active rows for keys not in axes.
  // Never re-read unchecked values back out of disabled (enabled: false) rows!
  const pillAxes = useMemo(() => {
    const map = new Map<string, string[]>();
    const explicitKeys = new Set<string>();
    for (const ax of axes) {
      explicitKeys.add(ax.key);
      map.set(ax.key, [...ax.values]);
    }
    for (const r of rows) {
      if (r.enabled === false) continue;
      for (const [k, v] of Object.entries(r.options)) {
        if (explicitKeys.has(k)) continue;
        const list = map.get(k) ?? [];
        if (v && !list.includes(v)) list.push(v);
        map.set(k, list);
      }
    }
    return Array.from(map, ([key, values]) => ({ key, label: labelForAxis(key), values })).filter((a) => a.values.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [axes, rows]);

  const effectiveGroupBy = allOptionKeys.includes(groupByKey)
    ? groupByKey
    : allOptionKeys.find((k) => isColorOptionKey(k)) ?? allOptionKeys[0] ?? "";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows
      .map((row, index) => ({ row, index, key: keyOf(row) }))
      .filter(({ row }) => {
        const matchQuery =
          !q || [row.sku, ...Object.values(row.options)].join(" ").toLowerCase().includes(q);
        const matchChip =
          !activeOptionFilter ||
          normalizeToken(row.options[activeOptionFilter.key]) === normalizeToken(activeOptionFilter.value);
        return matchQuery && matchChip;
      });

    if (sortDir === "price-asc") {
      list.sort((a, b) => (Number(a.row.price) || 0) - (Number(b.row.price) || 0));
    } else if (sortDir === "price-desc") {
      list.sort((a, b) => (Number(b.row.price) || 0) - (Number(a.row.price) || 0));
    } else if (sortDir === "sku") {
      list.sort((a, b) => a.row.sku.localeCompare(b.row.sku));
    }
    return list;
  }, [rows, query, activeOptionFilter, sortDir]);

  const groupedEntries = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const item of filtered) {
      const groupVal = effectiveGroupBy ? (item.row.options[effectiveGroupBy] || "Other") : "All Variants";
      const list = map.get(groupVal) ?? [];
      list.push(item);
      map.set(groupVal, list);
    }
    return Array.from(map, ([groupValue, items]) => ({ groupValue, items }));
  }, [filtered, effectiveGroupBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function patch(index: number, value: Partial<ProductVariantDraft>) {
    onChange(rows.map((row, i) => (i === index ? { ...row, ...value } : row)));
  }

  function applyGroupPrice(groupValue: string) {
    try {
      const formatted = adjustPrice("0", groupPriceValue, "set");
      const targetKeys = new Set(
        rows
          .filter((r) => effectiveGroupBy && normalizeToken(r.options[effectiveGroupBy]) === normalizeToken(groupValue))
          .map(keyOf),
      );
      onChange(rows.map((r) => (targetKeys.has(keyOf(r)) ? { ...r, price: formatted } : r)));
      setShowGroupPriceBar(false);
      setGroupPriceValue("");
      setErrorMsg("");
      setMessage(`Applied ${formatUsd(Number(formatted))} to all ${targetKeys.size} "${groupValue}" variants.`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  function applyBulk() {
    setErrorMsg("");
    setMessage("");
    try {
      if (!selected.length) throw new Error("Select at least one variant first.");
      if (
        bulkAction === "sku" &&
        rows.some((r) => selected.includes(keyOf(r)) && r.sku.trim()) &&
        !window.confirm("Overwrite existing SKUs on the selected variants?")
      ) {
        return;
      }

      const next = rows.map((row) => {
        if (!selected.includes(keyOf(row))) return row;
        switch (bulkAction) {
          case "set-price":
            return { ...row, price: adjustPrice(row.price, bulkValue, "set") };
          case "compare-at":
            return { ...row, compareAtPrice: bulkValue.trim() ? adjustPrice("0", bulkValue, "set") : "" };
          case "fixed":
            return { ...row, price: adjustPrice(row.price, bulkValue, "fixed") };
          case "percent":
            return { ...row, price: adjustPrice(row.price, bulkValue, "percent") };
          case "inventory":
            if (!/^\d+$/.test(bulkValue.trim())) throw new Error("Enter a nonnegative whole quantity.");
            return { ...row, trackInventory: true, inventoryQuantity: bulkValue.trim() };
          case "weight":
            if (!/^\d+(?:\.\d{1,6})?$/.test(bulkValue.trim())) throw new Error("Enter a valid decimal weight.");
            return { ...row, grossWeight: bulkValue.trim() };
          case "sku":
            return {
              ...row,
              sku: variantSku(bulkValue.trim() || prefix || "001", row.options, template, jewelleryType || category || "ring"),
            };
          case "image":
            return { ...row, imagePaths: bulkValue.trim() ? [bulkValue.trim()] : [] };
          case "enable":
            return { ...row, enabled: true };
          case "disable":
            return { ...row, enabled: false };
          default:
            return row;
        }
      });

      if (bulkAction === "sku") {
        const skus = next.map((r) => r.sku.trim().toLowerCase()).filter(Boolean);
        if (new Set(skus).size !== skus.length) {
          throw new Error("Generated SKUs contain duplicates. Adjust prefix or template.");
        }
      }
      onChange(next);
      setMessage(`Updated ${selected.length} selected variant(s).`);
      setSelected([]);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  function removeSelected() {
    if (!selected.length) return;
    if (
      !window.confirm(
        `Remove ${selected.length} selected variant(s)? Variants saved in the database or linked to orders will be disabled instead of deleted.`,
      )
    ) {
      return;
    }
    onChange(
      rows.flatMap((row) =>
        !selected.includes(keyOf(row))
          ? [row]
          : row.id?.startsWith("draft:") && !row.orderReferences
            ? []
            : [{ ...row, enabled: false }],
      ),
    );
    setSelected([]);
    setDetailKey("");
    setMessage("Selected variants updated.");
  }

  function downloadCsv() {
    const url = URL.createObjectURL(new Blob([exportVariants(rows)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "product-variants.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function applyCsv() {
    try {
      const imported = importVariants(csvText);
      const next = [...rows];
      for (const row of imported) {
        const idx = next.findIndex((existing) =>
          row.id ? existing.id === row.id : keyOf(existing) === keyOf(row),
        );
        if (idx < 0) next.push({ ...row, id: "draft:" + keyOf(row) });
        else next[idx] = { ...next[idx], ...row, id: next[idx].id };
      }
      if (new Set(next.map(keyOf)).size !== next.length) {
        throw new Error("CSV import would create duplicate combinations.");
      }
      onChange(next);
      setCsvOpen(false);
      setCsvText("");
      setMessage(`Imported ${imported.length} variant row(s).`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  const resolvableMedia = useMemo(
    () =>
      media.map((m) => ({
        url: m.path,
        alt: m.alt,
        kind: m.kind,
        isFeatured: m.isFeatured,
        variantOptionKey: m.variantOptionKey,
        variantOptionValue: m.variantOptionValue,
      })),
    [media],
  );

  function resolveThumb(row: ProductVariantDraft) {
    return resolveVariantMediaGallery(resolvableMedia, {
      selectedOptions: row.options,
      variantComboKey: keyOf(row),
      variantImageUrl: row.imagePaths?.[0],
    });
  }

  const activeDetailIndex = (() => {
    const found = rows.findIndex((r) => keyOf(r) === detailKey);
    return found >= 0 ? found : rows.length > 0 ? 0 : -1;
  })();
  const activeDetailRow = activeDetailIndex >= 0 ? rows[activeDetailIndex] : null;
  const activeDetailMedia = activeDetailRow ? resolveThumb(activeDetailRow) : null;
  const activeDetailKey = activeDetailRow ? keyOf(activeDetailRow) : "";
  const isBaseMode = !activeDetailRow && Boolean(baseProduct);

  const inspectorPrice = activeDetailRow ? activeDetailRow.price : price;
  const inspectorCompare = activeDetailRow ? (activeDetailRow.compareAtPrice ?? "") : (compareAtPrice ?? "");
  const inspectorCost = activeDetailRow ? (activeDetailRow.costPerItem ?? "") : (costPerItem ?? "");
  const inspectorSku = activeDetailRow ? activeDetailRow.sku : (baseProduct?.sku ?? prefix);
  const inspectorBarcode = activeDetailRow ? (activeDetailRow.barcode ?? "") : (baseProduct?.barcode ?? "");
  const inspectorTrack = activeDetailRow ? Boolean(activeDetailRow.trackInventory) : Boolean(baseProduct?.trackInventory);
  const inspectorQty = activeDetailRow ? (activeDetailRow.inventoryQuantity ?? "0") : (baseProduct?.inventoryQuantity ?? "0");
  const inspectorContinue = activeDetailRow ? Boolean(activeDetailRow.continueSelling) : Boolean(baseProduct?.continueSelling);
  const inspectorRequiresShip = activeDetailRow
    ? (activeDetailRow.requiresShipping ?? shipping?.requiresShipping ?? true)
    : (shipping?.requiresShipping ?? true);
  const inspectorWeight = activeDetailRow
    ? (activeDetailRow.grossWeight || shipping?.weight || "")
    : (shipping?.weight ?? "");

  function patchInspector(fields: {
    price?: string;
    compareAtPrice?: string;
    costPerItem?: string;
    sku?: string;
    barcode?: string;
    trackInventory?: boolean;
    inventoryQuantity?: string;
    continueSelling?: boolean;
    requiresShipping?: boolean;
    grossWeight?: string;
  }) {
    if (activeDetailRow && activeDetailIndex >= 0) {
      patch(activeDetailIndex, fields);
      return;
    }
    if (fields.requiresShipping !== undefined) {
      onShippingChange?.({ requiresShipping: fields.requiresShipping });
    }
    if (fields.grossWeight !== undefined) {
      onShippingChange?.({ weight: fields.grossWeight });
    }
    baseProduct?.onPatch({
      price: fields.price,
      compareAtPrice: fields.compareAtPrice,
      costPerItem: fields.costPerItem,
      sku: fields.sku,
      barcode: fields.barcode,
      trackInventory: fields.trackInventory,
      inventoryQuantity: fields.inventoryQuantity,
      continueSelling: fields.continueSelling,
    });
  }

  // Live duplicate SKU count (matches Shopify warning banner!)
  const duplicateSkuCount = useMemo(() => {
    if (!activeDetailRow?.sku.trim()) return 0;
    const target = activeDetailRow.sku.trim().toLowerCase();
    return rows.filter((r) => r.sku.trim().toLowerCase() === target).length - 1;
  }, [activeDetailRow, rows]);

  const sampleSku = useMemo(() => {
    const sampleOpts = axes.reduce<Record<string, string>>((acc, a) => {
      if (a.values[0]) acc[a.key] = a.values[0];
      return acc;
    }, {});
    return variantSku(prefix || "001", sampleOpts, template, jewelleryType || category || "ring");
  }, [axes, prefix, template, jewelleryType, category]);

  const countBreakdown =
    axes.length > 0 && !count.error
      ? `${axes.map((a) => `${a.values.length} ${labelForAxis(a.key)}`).join(" × ")} = ${count.value} variant${count.value === 1 ? "" : "s"}`
      : count.error;

  const imageOptions = media.filter((m) => m.kind === "image" && m.path.trim());
  const allFilteredSelected = filtered.length > 0 && filtered.every((f) => selected.includes(f.key));

  const currentPackageId = useMemo(() => {
    const match = PACKAGE_PRESETS.find(
      (p) =>
        p.id !== "custom" &&
        p.length === (shipping?.length ?? "") &&
        p.width === (shipping?.width ?? "") &&
        p.height === (shipping?.height ?? ""),
    );
    if (match) return match.id;
    if (shipping?.length || shipping?.width || shipping?.height) return "custom";
    return "default";
  }, [shipping?.length, shipping?.width, shipping?.height]);

  function cycleSort() {
    setSortDir((prev) =>
      prev === "order" ? "price-asc" : prev === "price-asc" ? "price-desc" : prev === "price-desc" ? "sku" : "order",
    );
  }

  function childRowLabel(row: ProductVariantDraft): string {
    const parts = Object.entries(row.options)
      .filter(([k]) => k !== effectiveGroupBy)
      .map(([, v]) => v);
    return parts.length > 0 ? parts.join(" · ") : Object.values(row.options).join(" · ");
  }

  return (
    <div className="adm-variant-editor">
      {/* Option Builder Drawer (opens only when user clicks Edit options / +) */}
      {optionsBuilderOpen && (
        <div className="adm-sp-builder">
          <div className="adm-subrow-head">
            <div>
              <strong>Manage product options</strong>
              <p className="adm-card-sub" style={{ marginTop: 2 }}>
                Add Metal Colour and Gold Karat values, then generate the matching variants.
              </p>
            </div>
            {rows.length > 0 && (
              <button type="button" className="adm-secondary-button" onClick={() => setOptionsBuilderOpen(false)}>
                Done
              </button>
            )}
          </div>

          <div className="adm-variant-presets">
            <span className="adm-eyebrow">Quick add options {jewelleryType ? `for ${jewelleryType}s` : ""}</span>
            <div className="adm-preset-row">
              {relevantPresets.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  className="adm-preset-pill"
                  onClick={() => addPresetAxis(preset.key, preset.label, preset.suggested)}
                >
                  + {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="adm-field-grid">
            <label className="adm-field-label">
              Add from jewellery attributes
              <AdminSelect
                value={newAxisKey}
                onChange={(e) => {
                  if (e.target.value) addPresetAxis(e.target.value);
                }}
              >
                <option value="">Choose option...</option>
                {attributes
                  .filter((a) => !axes.some((ax) => ax.key === a.key))
                  .map((a) => (
                    <option key={a.key} value={a.key}>
                      {getAttributeLabel(a, jewelleryType || undefined)}
                    </option>
                  ))}
              </AdminSelect>
            </label>
            <label className="adm-field-label">
              Or custom option name
              <div className="adm-inline-add">
                <AdminInput
                  placeholder="e.g. Finish, Stone Cut"
                  value={customAxisName}
                  onChange={(e) => setCustomAxisName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomAxis();
                    }
                  }}
                />
                <button type="button" className="adm-secondary-button" onClick={addCustomAxis}>
                  Add option
                </button>
              </div>
            </label>
          </div>

          {axes.map((axis, index) => {
            const isEditing = editingAxisKey === axis.key;
            const isColor = isColorOptionKey(axis.key);
            return (
              <div className="adm-editor-subrow adm-axis-card" key={axis.key}>
                <div className="adm-subrow-head">
                  {isEditing ? (
                    <div className="adm-inline-add">
                      <AdminInput
                        className="adm-input adm-axis-name-input"
                        aria-label="Option name"
                        value={axis.label ?? labelForAxis(axis.key)}
                        onChange={(e) => renameAxis(index, e.target.value)}
                      />
                      <button type="button" className="adm-secondary-button" onClick={() => setEditingAxisKey(null)}>
                        Done
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <strong>{labelForAxis(axis.key)}</strong>
                      <span className="adm-summary-pill">{axis.values.length} value{axis.values.length === 1 ? "" : "s"}</span>
                    </div>
                  )}
                  <div className="adm-row-actions">
                    <button type="button" onClick={() => setEditingAxisKey(isEditing ? null : axis.key)}>
                      {isEditing ? "Cancel" : "Edit name"}
                    </button>
                    <button type="button" disabled={index === 0} onClick={() => moveAxis(index, -1)} aria-label="Move up">↑</button>
                    <button type="button" disabled={index === axes.length - 1} onClick={() => moveAxis(index, 1)} aria-label="Move down">↓</button>
                    <button type="button" className="is-danger" onClick={() => removeAxis(index)}>Delete</button>
                  </div>
                </div>

                <div className="adm-chip-list">
                  {axis.values.map((val, vIdx) => {
                    const swatch = isColor ? getMetalSwatchStyle(val) : null;
                    return (
                      <span className="adm-value-chip" key={`${val}-${vIdx}`}>
                        <button type="button" disabled={vIdx === 0} onClick={() => moveValue(index, vIdx, -1)} aria-label={`Move ${val} left`}>‹</button>
                        {swatch && (
                          <span className="adm-swatch-dot" style={{ width: 14, height: 14, background: swatch.background, borderColor: swatch.borderColor }} />
                        )}
                        <span>{val}</span>
                        <button type="button" disabled={vIdx === axis.values.length - 1} onClick={() => moveValue(index, vIdx, 1)} aria-label={`Move ${val} right`}>›</button>
                        <button type="button" className="adm-chip-remove" onClick={() => removeValue(index, vIdx)} aria-label={`Remove ${val}`}>×</button>
                      </span>
                    );
                  })}
                </div>

                <div className="adm-inline-add">
                  <AdminInput
                    placeholder="Add values separated by commas (press Enter)"
                    value={draftValues[axis.key] ?? ""}
                    onChange={(e) => setDraftValues((prev) => ({ ...prev, [axis.key]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addValuesToAxis(index, draftValues[axis.key] ?? "");
                      }
                    }}
                  />
                  <button type="button" className="adm-secondary-button" onClick={() => addValuesToAxis(index, draftValues[axis.key] ?? "")}>
                    Add value
                  </button>
                </div>
              </div>
            );
          })}

          {axes.length > 0 && (
            <details className="adm-range-box">
              <summary>Generate numeric option values</summary>
              <div className="adm-range-grid">
                <label className="adm-field-label">
                  Option
                  <AdminSelect value={range.axis} onChange={(e) => setRange({ ...range, axis: e.target.value })}>
                    {axes.map((a) => (
                      <option key={a.key} value={a.key}>{labelForAxis(a.key)}</option>
                    ))}
                  </AdminSelect>
                </label>
                <label className="adm-field-label">Start<AdminInput value={range.start} onChange={(e) => setRange({ ...range, start: e.target.value })} /></label>
                <label className="adm-field-label">End<AdminInput value={range.end} onChange={(e) => setRange({ ...range, end: e.target.value })} /></label>
                <label className="adm-field-label">Step<AdminInput value={range.step} onChange={(e) => setRange({ ...range, step: e.target.value })} /></label>
                <button
                  type="button"
                  className="adm-secondary-button"
                  onClick={() => {
                    try {
                      const targetKey = axes.some((a) => a.key === range.axis) ? range.axis : axes[0].key;
                      const generated = sizeRange(range.start, range.end, range.step);
                      syncAxes(axes.map((a) => (a.key === targetKey ? { ...a, values: [...new Set([...a.values, ...generated])] } : a)));
                    } catch (err) {
                      setErrorMsg((err as Error).message);
                    }
                  }}
                >
                  Add range
                </button>
              </div>
            </details>
          )}

          {axes.length > 0 && (
            <div className="adm-generate-bar">
              <div className="adm-field-grid">
                <label className="adm-field-label">
                  SKU template
                  <AdminInput value={template} onChange={(e) => { setTemplate(e.target.value); setPreview(false); }} />
                </label>
                <div className="adm-sku-sample">
                  <span className="adm-eyebrow">Sample SKU</span>
                  <code>{sampleSku}</code>
                  <small>Tokens: {"{CAT}"} {"{NUM}"} {"{SIZE}"} {"{KARAT}"} {"{COLOR}"}</small>
                </div>
              </div>
              <div className="adm-generate-actions">
                <span className={count.error ? "adm-inline-error" : "adm-count-pill"}>
                  {countBreakdown || "Add values to generate variants"}
                </span>
                <div className="adm-row-actions">
                  <button type="button" className="adm-secondary-button" disabled={!!count.error || count.value === 0} onClick={() => { setPreview((p) => !p); setExcluded([]); }}>
                    {preview ? "Hide combinations" : "Exclude combinations"}
                  </button>
                  <button type="button" className="adm-button" disabled={!!count.error || count.value === 0} onClick={applyQuickGenerate}>
                    Generate {count.value || ""} variants
                  </button>
                </div>
              </div>
            </div>
          )}

          {preview && combinations.length > 0 && (
            <div className="adm-editor-subrow">
              <strong>Review &amp; exclude unavailable combinations</strong>
              <div className="adm-variant-options">
                {combinations.map((options) => {
                  const key = combinationKey(options);
                  return (
                    <label key={key}>
                      <input type="checkbox" checked={!excluded.includes(key)} onChange={(e) => setExcluded(e.target.checked ? excluded.filter((v) => v !== key) : [...excluded, key])} />
                      {Object.values(options).join(" / ")}
                    </label>
                  );
                })}
              </div>
              {planSummary?.error && <p role="alert" className="adm-inline-error">{planSummary.error}</p>}
              {planSummary?.plan && (
                <div className="adm-row-actions">
                  <span className="adm-editor-note">
                    {planSummary.plan.added.length} new · {planSummary.plan.retained.length} preserved · {planSummary.plan.removed.length} disabled
                  </span>
                  <button type="button" className="adm-button" onClick={() => commitGeneratedPlan(planSummary.plan!)}>
                    Apply selection
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {errorMsg && <p role="alert" className="adm-inline-error">{errorMsg}</p>}
      {message && <p role="status" className="adm-inline-success">{message}</p>}

      {/* SHOPIFY-STYLE UNIFIED SPLIT-PANE VARIANT WORKSPACE (ALWAYS VISIBLE) */}
      <div className="adm-sp-shell">
          {/* Top Option Chip Filter Strip: [Color | Yellow Gold White Gold] [Metal | 14K 18K] */}
          <div className="adm-sp-option-bar">
            {QUICK_OPTION_PRESETS.map((preset) => {
              const axis = pillAxes.find((item) => item.key === preset.key);
              const isOpen = optionDropdownKey === preset.key;
              return (
                <div
                  className="adm-sp-option-picker"
                  key={preset.key}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOptionDropdownKey(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setOptionDropdownKey(null);
                  }}
                >
                  <button
                    type="button"
                    className={`adm-sp-option-pill adm-sp-option-trigger${axis ? " has-values" : ""}${isOpen ? " is-open" : ""}`}
                    aria-expanded={isOpen}
                    aria-haspopup="dialog"
                    onClick={() => setOptionDropdownKey(isOpen ? null : preset.key)}
                  >
                    <span className="adm-sp-option-pill-name">{axis ? preset.label : `+ ${preset.label}`}</span>
                    {axis?.values.length ? (
                      <span className="adm-sp-option-pill-values">{axis.values.join(", ")}</span>
                    ) : null}
                    <svg aria-hidden="true" width="13" height="13" viewBox="0 0 20 20" fill="none">
                      <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  {isOpen && (
                    <div className="adm-sp-option-popover" role="dialog" aria-label={`${preset.label} values`}>
                      <strong>{preset.label}</strong>
                      {preset.suggested.map((value) => {
                        const checked = Boolean(axis?.values.some((item) => normalizeToken(item) === normalizeToken(value)));
                        return (
                          <label className="adm-sp-option-choice" key={value}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => setPresetValues(
                                preset,
                                checked
                                  ? (axis?.values ?? []).filter((item) => normalizeToken(item) !== normalizeToken(value))
                                  : [...(axis?.values ?? []), value],
                              )}
                            />
                            {isColorOptionKey(preset.key) && (
                              <span className="adm-sp-option-swatch" style={getMetalSwatchStyle(value)} />
                            )}
                            <span>{value}</span>
                          </label>
                        );
                      })}
                      {axis?.values.length ? (
                        <button type="button" className="adm-sp-option-clear" onClick={() => setPresetValues(preset, [])}>
                          Clear {preset.label.toLowerCase()}
                        </button>
                      ) : null}
                    </div>
                  )}
                </div>
              );
            })}
            <button
              type="button"
              className="adm-sp-bulk-variants-btn"
              aria-pressed={viewMode === "table"}
              onClick={() => {
                setViewMode((mode) => mode === "table" ? "grouped" : "table");
                setColumnsOpen(false);
              }}
            >
              {viewMode === "table" ? "Variant details" : "Bulk variants"}
            </button>
            {activeOptionFilter && (
              <button type="button" className="adm-link-btn" onClick={() => setActiveOptionFilter(null)}>
                Clear filter
              </button>
            )}
          </div>

          {selected.length > 0 && (
            <div className="adm-sp-bulk-strip">
              <strong>{selected.length} selected</strong>
              <AdminSelect aria-label="Bulk action" value={bulkAction} onChange={(e) => { setBulkAction(e.target.value); setBulkValue(""); }}>
                <option value="set-price">Set price</option>
                <option value="compare-at">Set compare-at</option>
                <option value="fixed">Adjust (+/- $)</option>
                <option value="percent">Adjust (+/- %)</option>
                <option value="inventory">Set stock qty</option>
                <option value="weight">Set weight (g)</option>
                <option value="sku">Regenerate SKUs</option>
                <option value="image">Assign image override</option>
                <option value="enable">Enable selected</option>
                <option value="disable">Disable selected</option>
              </AdminSelect>
              {!["enable", "disable"].includes(bulkAction) && (
                bulkAction === "image" && imageOptions.length > 0 ? (
                  <AdminSelect value={bulkValue} onChange={(e) => setBulkValue(e.target.value)}>
                    <option value="">Use colour / product default</option>
                    {imageOptions.map((img, i) => (
                      <option key={`${img.path}-${i}`} value={img.path}>
                        {img.variantOptionValue ? `${img.variantOptionValue} — ` : ""}{img.alt || `Image ${i + 1}`}
                      </option>
                    ))}
                  </AdminSelect>
                ) : (
                  <AdminInput
                    placeholder={bulkAction === "sku" ? prefix || "001" : "Value"}
                    value={bulkValue}
                    onChange={(e) => setBulkValue(e.target.value)}
                  />
                )
              )}
              <button type="button" className="adm-button" onClick={applyBulk}>Apply</button>
              <button type="button" className="adm-secondary-button is-danger" onClick={removeSelected}>Remove</button>
              <button type="button" className="adm-link-btn" onClick={() => setSelected([])}>Clear</button>
            </div>
          )}

          {/* VIEW MODE A: Unified Split-Pane (Exact Reference Layout) */}
          {viewMode === "grouped" ? (
            <div className="adm-sp-split">
              {/* LEFT SIDEBAR: Search + Tree */}
              <div className="adm-sp-left">
                <div className="adm-sp-left-toolbar">
                  <div className="adm-sp-icon-switch" role="tablist" aria-label="Variant view">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={true}
                      aria-label="Split details view"
                      title="Split details view"
                      className="is-active"
                      onClick={() => setViewMode("grouped")}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M9.5 4v16" /></svg>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={false}
                      aria-label="Bulk table view"
                      title="Bulk table view"
                      onClick={() => setViewMode("table")}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 10h18M3 15h18" /></svg>
                    </button>
                  </div>

                  <div className="adm-sp-left-icons">
                    <button
                      type="button"
                      className="adm-sp-icon-btn"
                      onClick={cycleSort}
                      title={`Sort: ${sortDir}`}
                      aria-label={`Sort variants (current: ${sortDir})`}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M7 15V5m0 0L4 8m3-3l3 3M17 9v10m0 0l-3-3m3 3l3-3" /></svg>
                    </button>
                    <button
                      type="button"
                      className="adm-sp-icon-btn"
                      onClick={() => {
                        const nextPreset = QUICK_OPTION_PRESETS.find((preset) => !axes.some((axis) => axis.key === preset.key));
                        setOptionDropdownKey(nextPreset?.key ?? QUICK_OPTION_PRESETS[0].key);
                      }}
                      title="Add product options"
                      aria-label="Add product options"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                    </button>
                  </div>
                </div>

                <div className="adm-sp-search-wrap">
                  <svg className="adm-sp-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" strokeLinecap="round" /></svg>
                  <input
                    type="search"
                    className="adm-sp-search-input"
                    placeholder="Search"
                    aria-label="Search variants"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setPage(1);
                    }}
                  />
                  <button
                    type="button"
                    className="adm-sp-filter-btn"
                    title="Group by option"
                    aria-label="Change grouping"
                    onClick={() => setShowFilterSelect((v) => !v)}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M7 12h10M10 18h4" /></svg>
                  </button>
                </div>

                {showFilterSelect && allOptionKeys.length > 0 && (
                  <div style={{ padding: "0 14px 10px" }}>
                    <AdminSelect
                      aria-label="Group by option"
                      value={effectiveGroupBy}
                      onChange={(e) => {
                        setGroupByKey(e.target.value);
                        setShowFilterSelect(false);
                      }}
                    >
                      {allOptionKeys.map((k) => (
                        <option key={k} value={k}>Group by: {labelForAxis(k)}</option>
                      ))}
                    </AdminSelect>
                  </div>
                )}

                {/* Master Select All / Collapse All Row */}
                <div className="adm-sp-master-row">
                  <label className="adm-sp-check-label">
                    <input
                      type="checkbox"
                      checked={allFilteredSelected}
                      onChange={(e) =>
                        setSelected(
                          e.target.checked
                            ? [...new Set([...selected, ...filtered.map((f) => f.key)])]
                            : selected.filter((k) => !filtered.some((f) => f.key === k)),
                        )
                      }
                    />
                    <span>{filtered.length} variant{filtered.length === 1 ? "" : "s"}</span>
                  </label>
                  <button
                    type="button"
                    className="adm-sp-chevron-btn"
                    aria-label={allExpanded ? "Collapse all groups" : "Expand all groups"}
                    onClick={() => {
                      const next = !allExpanded;
                      setAllExpanded(next);
                      const updated: Record<string, boolean> = {};
                      groupedEntries.forEach((g) => {
                        updated[g.groupValue] = next;
                      });
                      setExpandedGroups(updated);
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ transform: allExpanded ? "rotate(0deg)" : "rotate(180deg)", transition: "transform 160ms ease" }}><path d="M6 15l6-6 6 6" /></svg>
                  </button>
                </div>

                {/* Grouped Variant Tree */}
                <div className="adm-sp-tree">
                  {groupedEntries.length === 0 ? (
                    <div className="adm-sp-child-row is-active" style={{ marginTop: 4 }}>
                      <input type="checkbox" disabled aria-label="Default product" />
                      <span className="adm-sp-thumb-box is-sm">
                        {imageOptions[0]?.path ? (
                          <Image src={imageOptions[0].path} alt="" width={32} height={32} unoptimized />
                        ) : (
                          <PlaceholderImageIcon size={15} />
                        )}
                      </span>
                      <span className="adm-sp-child-text">
                        <strong>Default product</strong>
                        <small>{price ? formatUsd(Number(price)) : "$0.00"}</small>
                      </span>
                    </div>
                  ) : groupedEntries.map(({ groupValue, items }) => {
                    const isExpanded = expandedGroups[groupValue] ?? true;
                    const groupThumb = items[0] ? resolveThumb(items[0].row).items[0]?.url : undefined;
                    const groupSelected = items.length > 0 && items.every((i) => selected.includes(i.key));
                    const isColorGroup = isColorOptionKey(effectiveGroupBy);
                    const swatch = isColorGroup ? getMetalSwatchStyle(groupValue) : null;

                    return (
                      <div className="adm-sp-group" key={groupValue}>
                        <div className="adm-sp-parent-row">
                          <input
                            type="checkbox"
                            aria-label={`Select all ${groupValue} variants`}
                            checked={groupSelected}
                            onChange={(e) => {
                              const keys = items.map((i) => i.key);
                              setSelected(
                                e.target.checked
                                  ? [...new Set([...selected, ...keys])]
                                  : selected.filter((k) => !keys.includes(k)),
                              );
                            }}
                          />
                          <button
                            type="button"
                            className="adm-sp-parent-btn"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedGroups((prev) => ({ ...prev, [groupValue]: !isExpanded }))
                            }
                          >
                            <span className="adm-sp-thumb-box">
                              {groupThumb ? (
                                <Image src={groupThumb} alt="" width={36} height={36} unoptimized />
                              ) : (
                                <PlaceholderImageIcon size={17} />
                              )}
                            </span>
                            <span className="adm-sp-parent-text">
                              <strong>
                                {swatch && (
                                  <span
                                    className="adm-swatch-dot"
                                    style={{ width: 12, height: 12, background: swatch.background, borderColor: swatch.borderColor }}
                                  />
                                )}
                                {groupValue}
                              </strong>
                              <small>{items.length} variant{items.length === 1 ? "" : "s"}</small>
                            </span>
                            <svg className="adm-sp-row-caret" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ transform: isExpanded ? "rotate(0deg)" : "rotate(180deg)" }}><path d="M6 15l6-6 6 6" /></svg>
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="adm-sp-children">
                            {items.map(({ row, key }) => {
                              const thumb = resolveThumb(row).items[0]?.url;
                              const isActive = key === activeDetailKey;
                              return (
                                <div
                                  key={key}
                                  className={`adm-sp-child-row${isActive ? " is-active" : ""}${row.enabled === false ? " is-disabled" : ""}`}
                                  onClick={() => {
                                    setDetailKey(key);
                                    setShowMoreMenu(false);
                                    setShowImagePicker(false);
                                    setEditingMetaKey(null);
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    aria-label={`Select ${row.sku || key}`}
                                    checked={selected.includes(key)}
                                    onClick={(e) => e.stopPropagation()}
                                    onChange={(e) =>
                                      setSelected(
                                        e.target.checked
                                          ? [...selected, key]
                                          : selected.filter((k) => k !== key),
                                      )
                                    }
                                  />
                                  <span className="adm-sp-thumb-box is-sm">
                                    {thumb ? (
                                      <Image src={thumb} alt="" width={32} height={32} unoptimized />
                                    ) : (
                                      <PlaceholderImageIcon size={15} />
                                    )}
                                  </span>
                                  <span className="adm-sp-child-text">
                                    <strong>{childRowLabel(row)}</strong>
                                    <small>{row.price ? formatUsd(Number(row.price)) : "$0.00"}{row.enabled === false ? " · Off" : ""}</small>
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT PANE: Open Variant Inspector (also edits Base Product when 0 variants) */}
              <div className="adm-sp-right">
                {(activeDetailRow && activeDetailIndex >= 0) || isBaseMode ? (
                  <>
                    {/* Variant Header */}
                    <div className="adm-sp-header">
                      <button
                        type="button"
                        className="adm-sp-hero-thumb"
                        title={activeDetailRow ? "Assign or change variant image" : "Manage product images"}
                        onClick={() => activeDetailRow && setShowImagePicker((v) => !v)}
                      >
                        {(activeDetailMedia?.items[0]?.url || imageOptions[0]?.path) ? (
                          <Image src={activeDetailMedia?.items[0]?.url || imageOptions[0].path} alt="" fill sizes="56px" unoptimized />
                        ) : (
                          <PlaceholderImageIcon size={22} />
                        )}
                      </button>

                      <div className="adm-sp-header-copy">
                        <h3>
                          {activeDetailRow
                            ? Object.values(activeDetailRow.options).join(" | ")
                            : "Default product"}
                        </h3>
                        <p className="adm-sp-header-meta">
                          <span>
                            {activeDetailRow
                              ? activeDetailRow.enabled !== false ? "Online Store" : "Disabled"
                              : "Online Store"}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {activeDetailRow
                              ? activeDetailMedia?.source === "variant"
                                ? "Custom image override"
                                : activeDetailMedia?.source === "color"
                                  ? `${activeDetailMedia.colorMatched} gallery`
                                  : "No colour gallery"
                              : "Add options above for multiple variants"}
                          </span>
                        </p>
                      </div>

                      {activeDetailRow && (
                      <div className="adm-sp-more-wrap">
                        <button
                          type="button"
                          className="adm-sp-icon-btn"
                          aria-label="Variant actions"
                          onClick={() => setShowMoreMenu((v) => !v)}
                        >
                          •••
                        </button>
                        {showMoreMenu && (
                          <div className="adm-sp-popover">
                            <button
                              type="button"
                              onClick={() => {
                                patch(activeDetailIndex, { enabled: activeDetailRow.enabled === false });
                                setShowMoreMenu(false);
                              }}
                            >
                              {activeDetailRow.enabled === false ? "Enable variant" : "Disable variant"}
                            </button>
                            {effectiveGroupBy && activeDetailRow.options[effectiveGroupBy] && (
                              <button
                                type="button"
                                onClick={() => {
                                  setShowGroupPriceBar(true);
                                  setShowMoreMenu(false);
                                }}
                              >
                                Apply price to all {activeDetailRow.options[effectiveGroupBy]}
                              </button>
                            )}
                            {onJumpToVariantMedia && (
                              <button
                                type="button"
                                onClick={() => {
                                  setShowMoreMenu(false);
                                  onJumpToVariantMedia();
                                }}
                              >
                                Manage colour galleries
                              </button>
                            )}
                            {activeDetailRow.imagePaths?.[0] && (
                              <button
                                type="button"
                                onClick={() => {
                                  patch(activeDetailIndex, { imagePaths: [] });
                                  setShowMoreMenu(false);
                                }}
                              >
                                Reset image to colour gallery
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                      )}
                    </div>

                    {activeDetailRow && showGroupPriceBar && effectiveGroupBy && activeDetailRow.options[effectiveGroupBy] && (
                      <div className="adm-sp-inline-banner">
                        <span>Set price for all <strong>{activeDetailRow.options[effectiveGroupBy]}</strong> variants:</span>
                        <div className="adm-inline-add">
                          <AdminInput
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder={activeDetailRow.price || "0.00"}
                            value={groupPriceValue}
                            onChange={(e) => setGroupPriceValue(e.target.value)}
                          />
                          <button type="button" className="adm-button" onClick={() => applyGroupPrice(activeDetailRow.options[effectiveGroupBy])}>Apply</button>
                          <button type="button" className="adm-link-btn" onClick={() => setShowGroupPriceBar(false)}>Cancel</button>
                        </div>
                      </div>
                    )}

                    {activeDetailRow && showImagePicker && (
                      <div className="adm-sp-inline-banner">
                        <div className="adm-subrow-head">
                          <strong>Choose image override for this variant</strong>
                          <button type="button" className="adm-link-btn" onClick={() => setShowImagePicker(false)}>Close</button>
                        </div>
                        <div className="adm-sp-picker-strip">
                          <button
                            type="button"
                            className={`adm-sp-picker-btn${!activeDetailRow.imagePaths?.[0] ? " is-active" : ""}`}
                            onClick={() => {
                              patch(activeDetailIndex, { imagePaths: [] });
                              setShowImagePicker(false);
                            }}
                          >
                            <span>Inherit</span>
                          </button>
                          {imageOptions.map((img, i) => (
                            <button
                              key={`${img.path}-${i}`}
                              type="button"
                              title={img.variantOptionValue || img.alt || `Image ${i + 1}`}
                              className={`adm-sp-picker-btn${activeDetailRow.imagePaths?.[0] === img.path ? " is-active" : ""}`}
                              onClick={() => {
                                patch(activeDetailIndex, { imagePaths: [img.path] });
                                setShowImagePicker(false);
                              }}
                            >
                              <Image src={img.path} alt="" fill sizes="52px" unoptimized />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* PRICE SECTION */}
                    <section className="adm-sp-section">
                      <h4>Price</h4>
                      <label className="adm-sp-sublabel" htmlFor="sp-variant-price">Price in USD</label>
                      <div className="adm-sp-price-row">
                        <div className="adm-sp-money-box">
                          <span className="adm-sp-currency">$</span>
                          <input
                            id="sp-variant-price"
                            type="number"
                            min="0"
                            step="0.01"
                            value={inspectorPrice}
                            onChange={(e) => patchInspector({ price: e.target.value })}
                          />
                        </div>
                        <button
                          type="button"
                          className="adm-sp-chevron-btn"
                          title="Compare-at price"
                          aria-label="Toggle compare-at price"
                          onClick={() => setShowCompareAt((v) => !v)}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ transform: showCompareAt ? "rotate(180deg)" : "rotate(0deg)" }}><path d="M6 9l6 6 6-6" /></svg>
                        </button>
                      </div>

                      {(showCompareAt || inspectorCompare) && (
                        <div className="adm-sp-money-box" style={{ maxWidth: 280, marginTop: 8 }}>
                          <span className="adm-sp-currency">Compare-at price $</span>
                          <input
                            aria-label="Compare-at price"
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="0.00"
                            value={inspectorCompare}
                            onChange={(e) => patchInspector({ compareAtPrice: e.target.value })}
                          />
                        </div>
                      )}

                      <div className="adm-sp-chip-controls">
                        {showCostInput || inspectorCost ? (
                          <div className="adm-sp-money-box" style={{ maxWidth: 200 }}>
                            <span className="adm-sp-currency">Cost $</span>
                            <input
                              aria-label="Cost per item"
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="0.00"
                              value={inspectorCost}
                              onChange={(e) => patchInspector({ costPerItem: e.target.value })}
                            />
                          </div>
                        ) : (
                          <button type="button" className="adm-sp-dashed-pill" onClick={() => setShowCostInput(true)}>
                            + Cost per item
                          </button>
                        )}

                        <div className="adm-sp-toggle-inline">
                          <span>Charge tax</span>
                          <ToggleSwitch
                            checked={taxable}
                            onChange={(val) => onTaxableChange?.(val)}
                            label="Charge tax"
                          />
                        </div>
                      </div>
                    </section>

                    {/* INVENTORY SECTION */}
                    <section className="adm-sp-section">
                      <div className="adm-sp-section-head">
                        <h4>Inventory</h4>
                        <ToggleSwitch
                          checked={inspectorTrack}
                          onChange={(val) => patchInspector({ trackInventory: val })}
                          label="Track inventory quantity"
                        />
                      </div>

                      {inspectorTrack ? (
                        <div className="adm-sp-qty-row">
                          <label htmlFor="sp-variant-qty">Available quantity</label>
                          <input
                            id="sp-variant-qty"
                            type="number"
                            min="0"
                            step="1"
                            className="adm-sp-qty-input"
                            value={inspectorQty}
                            onChange={(e) => patchInspector({ inventoryQuantity: e.target.value })}
                          />
                        </div>
                      ) : (
                        <p className="adm-sp-muted-note">Inventory quantities aren&apos;t tracked for this item.</p>
                      )}

                      <div className="adm-sp-chip-controls">
                        <div className="adm-sp-inline-field">
                          <span className="adm-sp-inline-tag">SKU</span>
                          <input
                            aria-label="Variant SKU"
                            value={inspectorSku}
                            onChange={(e) => patchInspector({ sku: e.target.value })}
                            placeholder="OH-RNG-001"
                          />
                        </div>

                        {showBarcodeInput || inspectorBarcode ? (
                          <div className="adm-sp-inline-field">
                            <span className="adm-sp-inline-tag">Barcode</span>
                            <input
                              aria-label="Variant barcode"
                              value={inspectorBarcode}
                              onChange={(e) => patchInspector({ barcode: e.target.value })}
                              placeholder="UPC / EAN"
                            />
                          </div>
                        ) : (
                          <button type="button" className="adm-sp-dashed-pill" onClick={() => setShowBarcodeInput(true)}>
                            + Barcodes
                          </button>
                        )}

                        <div className="adm-sp-toggle-inline">
                          <span>Sell when out of stock</span>
                          <ToggleSwitch
                            checked={inspectorContinue}
                            onChange={(val) => patchInspector({ continueSelling: val })}
                            label="Sell when out of stock"
                          />
                        </div>
                      </div>

                      {activeDetailRow && duplicateSkuCount > 0 && (
                        <p className="adm-sp-warn-line" role="alert">
                          <span aria-hidden="true">⚠</span> SKU in use by {duplicateSkuCount} other variant{duplicateSkuCount === 1 ? "" : "s"}.{" "}
                          <button
                            type="button"
                            className="adm-sp-underline-btn"
                            onClick={() => {
                              setQuery(activeDetailRow.sku);
                              setViewMode("table");
                            }}
                          >
                            View in bulk editor
                          </button>
                        </p>
                      )}
                    </section>

                    {/* SHIPPING SECTION */}
                    <section className="adm-sp-section">
                      <div className="adm-sp-section-head">
                        <h4>Shipping</h4>
                        <ToggleSwitch
                          checked={inspectorRequiresShip}
                          onChange={(val) => patchInspector({ requiresShipping: val })}
                          label="Requires shipping"
                        />
                      </div>

                      {inspectorRequiresShip && (
                        <>
                          <div className="adm-sp-ship-grid">
                            <div>
                              <label className="adm-sp-sublabel" htmlFor="sp-weight">Product weight</label>
                              <div className="adm-sp-combo-input">
                                <input
                                  id="sp-weight"
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  placeholder="0.0"
                                  value={inspectorWeight}
                                  onChange={(e) => patchInspector({ grossWeight: e.target.value })}
                                />
                                <select
                                  aria-label="Weight unit"
                                  value={shipping?.weightUnit ?? "g"}
                                  onChange={(e) =>
                                    onShippingChange?.({ weightUnit: e.target.value as ShippingSnapshot["weightUnit"] })
                                  }
                                >
                                  <option value="g">g</option>
                                  <option value="kg">kg</option>
                                  <option value="oz">oz</option>
                                  <option value="lb">lb</option>
                                </select>
                              </div>
                            </div>

                            <div>
                              <span className="adm-sp-sublabel">Packed dimensions</span>
                              <div className="adm-sp-dim-box">
                                <span>L</span>
                                <input
                                  aria-label="Length in cm"
                                  placeholder="0.0"
                                  value={shipping?.length ?? ""}
                                  onChange={(e) => onShippingChange?.({ length: e.target.value })}
                                />
                                <span>×</span>
                                <span>W</span>
                                <input
                                  aria-label="Width in cm"
                                  placeholder="0.0"
                                  value={shipping?.width ?? ""}
                                  onChange={(e) => onShippingChange?.({ width: e.target.value })}
                                />
                                <span>×</span>
                                <span>H</span>
                                <input
                                  aria-label="Height in cm"
                                  placeholder="0.0"
                                  value={shipping?.height ?? ""}
                                  onChange={(e) => onShippingChange?.({ height: e.target.value })}
                                />
                                <span className="adm-sp-dim-unit">cm</span>
                              </div>
                            </div>
                          </div>

                          <div style={{ marginTop: 12 }}>
                            <label className="adm-sp-sublabel" htmlFor="sp-package">Package for one product</label>
                            <select
                              id="sp-package"
                              className="adm-sp-package-select"
                              value={currentPackageId}
                              onChange={(e) => {
                                const preset = PACKAGE_PRESETS.find((p) => p.id === e.target.value);
                                if (preset && preset.id !== "custom") {
                                  onShippingChange?.({
                                    length: preset.length,
                                    width: preset.width,
                                    height: preset.height,
                                  });
                                }
                              }}
                            >
                              {PACKAGE_PRESETS.map((p) => (
                                <option key={p.id} value={p.id}>{p.label}</option>
                              ))}
                            </select>
                          </div>
                        </>
                      )}
                    </section>

                    {/* VARIANT METAFIELDS SECTION */}
                    {activeDetailRow && activeDetailIndex >= 0 && (
                    <section className="adm-sp-section adm-sp-meta-section">
                      <div className="adm-sp-section-head">
                        <h4>Variant metafields</h4>
                        <button
                          type="button"
                          className="adm-sp-view-all"
                          onClick={() => setMetafieldsOpen((v) => !v)}
                        >
                          <span>{metafieldsOpen ? "Hide" : "View all"}</span>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ transform: metafieldsOpen ? "rotate(0deg)" : "rotate(180deg)" }}><path d="M6 15l6-6 6 6" /></svg>
                        </button>
                      </div>

                      {metafieldsOpen && (
                        <div className="adm-sp-meta-list">
                          {[
                            { key: "netGoldWeight" as const, label: "Metal Weight (g)", placeholder: "e.g. 3.8" },
                            { key: "diamondWeight" as const, label: "Diamond Weight (ct)", placeholder: "e.g. 1.25" },
                            { key: "diamondCount" as const, label: "Diamond Count", placeholder: "e.g. 18" },
                            { key: "makingCharges" as const, label: "Making Charges ($)", placeholder: "e.g. 120.00" },
                            { key: "otherCharges" as const, label: "Other Charges ($)", placeholder: "e.g. 45.00" },
                          ].map((meta) => {
                            const val = activeDetailRow[meta.key] ?? "";
                            const isEditing = editingMetaKey === meta.key;
                            return (
                              <div className="adm-sp-meta-row" key={meta.key}>
                                <span className="adm-sp-meta-key">{meta.label}</span>
                                {isEditing ? (
                                  <div className="adm-inline-add" style={{ flex: 1, maxWidth: 240 }}>
                                    <AdminInput
                                      autoFocus
                                      placeholder={meta.placeholder}
                                      value={val}
                                      onChange={(e) => patch(activeDetailIndex, { [meta.key]: e.target.value })}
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
                                    onClick={() => setEditingMetaKey(meta.key)}
                                  >
                                    {val || "No value"}
                                  </button>
                                )}
                              </div>
                            );
                          })}

                          <div className="adm-sp-meta-row">
                            <span className="adm-sp-meta-key">variant_image</span>
                            <button
                              type="button"
                              className={`adm-sp-meta-val${!activeDetailMedia?.items[0]?.url ? " is-empty" : ""}`}
                              onClick={() => setShowImagePicker(true)}
                            >
                              {activeDetailMedia?.items[0]?.url
                                ? activeDetailMedia.source === "variant"
                                  ? activeDetailMedia.items[0].url
                                  : `Inherited (${activeDetailMedia.colorMatched || "product default"})`
                                : "No value"}
                            </button>
                          </div>
                        </div>
                      )}
                    </section>
                    )}
                  </>
                ) : (
                  <p className="adm-editor-note" style={{ padding: 24 }}>
                    Select a variant on the left to inspect and edit its details.
                  </p>
                )}
              </div>
            </div>
          ) : (
            /* VIEW MODE B: Compact Bulk Table View */
            <div className="adm-sp-bulk-view">
              <div className="adm-variant-toolbar">
                <div className="adm-sp-icon-switch" role="tablist" aria-label="Variant view">
                  <button type="button" role="tab" aria-selected={false} aria-label="Split details view" onClick={() => setViewMode("grouped")}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M9.5 4v16" /></svg>
                  </button>
                  <button type="button" role="tab" aria-selected={true} aria-label="Bulk table view" className="is-active" onClick={() => setViewMode("table")}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 10h18M3 15h18" /></svg>
                  </button>
                </div>
                <AdminInput
                  type="search"
                  placeholder="Search SKU or option..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                />
                <button type="button" className="adm-sp-columns-btn" aria-expanded={columnsOpen} onClick={() => setColumnsOpen((open) => !open)}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M9 4v16" /></svg>
                  Columns
                </button>
                <button type="button" className="adm-secondary-button" onClick={downloadCsv}>Export CSV</button>
                <button type="button" className="adm-secondary-button" onClick={() => setCsvOpen((v) => !v)}>Import CSV</button>
              </div>

              <div className="adm-sp-bulk-body">
              <div className="adm-variant-table">
                <table>
                  <thead>
                    <tr>
                      <th>
                        <input
                          type="checkbox"
                          aria-label="Select all visible variants"
                          checked={pageItems.length > 0 && pageItems.every((r) => selected.includes(r.key))}
                          onChange={(e) =>
                            setSelected(
                              e.target.checked
                                ? [...new Set([...selected, ...filtered.map((r) => r.key)])]
                                : selected.filter((k) => !filtered.some((r) => r.key === k)),
                            )
                          }
                        />
                      </th>
                      <th>Title</th>
                      {BULK_VARIANT_COLUMNS.filter((column) => visibleBulkColumns.includes(column.key)).map((column) => <th key={column.key}>{column.label}</th>)}
                      <th aria-label="Actions" />
                    </tr>
                  </thead>
                  <tbody>
                    {pageItems.map(({ row, index, key }) => {
                      const thumb = resolveThumb(row).items[0]?.url;
                      const isSel = selected.includes(key);
                      return (
                        <tr key={key} className={`${row.enabled === false ? "is-disabled-row" : ""} ${isSel ? "is-selected-row" : ""}`}>
                          <td>
                            <input
                              type="checkbox"
                              aria-label={`Select variant ${row.sku || key}`}
                              checked={isSel}
                              onChange={(e) =>
                                setSelected(
                                  e.target.checked
                                    ? [...selected, key]
                                    : selected.filter((k) => k !== key),
                                )
                              }
                            />
                          </td>
                          <td>
                            <div className="adm-bulk-variant-title">
                              <div className="adm-var-thumb">
                                {thumb ? <Image src={thumb} alt="" width={38} height={38} unoptimized /> : <PlaceholderImageIcon size={16} />}
                              </div>
                              <div>
                                <strong>{productTitle || "Product"}</strong>
                                <small>{Object.values(row.options).join(" / ") || "Default variant"}</small>
                              </div>
                            </div>
                          </td>
                          {BULK_VARIANT_COLUMNS.filter((column) => visibleBulkColumns.includes(column.key)).map((column) => (
                            <td key={column.key} data-column={column.key}>
                              {column.key === "price" && <AdminInput aria-label="Selling price" type="number" min="0" step="0.01" value={row.price} onChange={(e) => patch(index, { price: e.target.value })} />}
                              {column.key === "compareAtPrice" && <AdminInput aria-label="Compare-at price" type="number" min="0" step="0.01" value={row.compareAtPrice ?? ""} onChange={(e) => patch(index, { compareAtPrice: e.target.value })} />}
                              {column.key === "costPerItem" && <AdminInput aria-label="Cost per item" type="number" min="0" step="0.01" value={row.costPerItem ?? ""} onChange={(e) => patch(index, { costPerItem: e.target.value })} />}
                              {column.key === "taxable" && <input type="checkbox" aria-label="Charge taxes" checked={taxable} onChange={(e) => onTaxableChange?.(e.target.checked)} />}
                              {column.key === "sku" && <AdminInput aria-label="SKU" value={row.sku} onChange={(e) => patch(index, { sku: e.target.value })} />}
                              {column.key === "barcode" && <AdminInput aria-label="Barcode" value={row.barcode ?? ""} onChange={(e) => patch(index, { barcode: e.target.value })} />}
                              {column.key === "continueSelling" && <input type="checkbox" aria-label="Continue selling when out of stock" checked={Boolean(row.continueSelling)} onChange={(e) => patch(index, { continueSelling: e.target.checked })} />}
                              {column.key === "trackInventory" && <input type="checkbox" aria-label="Track quantity" checked={Boolean(row.trackInventory)} onChange={(e) => patch(index, { trackInventory: e.target.checked })} />}
                              {column.key === "available" && <AdminInput aria-label="Available quantity" type="number" min="0" step="1" value={row.inventoryQuantity ?? "0"} onChange={(e) => patch(index, { trackInventory: true, inventoryQuantity: e.target.value })} />}
                              {column.key === "status" && <label className="adm-check-label" style={{ fontSize: 12.5 }}><input type="checkbox" checked={row.enabled !== false} onChange={(e) => patch(index, { enabled: e.target.checked })} />{row.enabled !== false ? "Active" : "Off"}</label>}
                            </td>
                          ))}
                          <td>
                            <button
                              type="button"
                              className="adm-link-btn"
                              onClick={() => {
                                setDetailKey(key);
                                setViewMode("grouped");
                                const gVal = effectiveGroupBy ? row.options[effectiveGroupBy] : "";
                                if (gVal) setExpandedGroups((prev) => ({ ...prev, [gVal]: true }));
                              }}
                            >
                              Details
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {columnsOpen && (
                <aside className="adm-sp-columns-panel" aria-label="Variant table columns">
                  <input className="adm-sp-columns-search" type="search" placeholder="Search fields" aria-label="Search columns" value={columnQuery} onChange={(event) => setColumnQuery(event.target.value)} />
                  {[...new Set(BULK_VARIANT_COLUMNS.map((column) => column.section))].map((section) => (
                    <div className="adm-sp-column-section" key={section}>
                      <h4>{section}</h4>
                      {BULK_VARIANT_COLUMNS.filter((column) => column.section === section && column.label.toLowerCase().includes(columnQuery.trim().toLowerCase())).map((column) => (
                        <label key={column.key}>
                          <input
                            type="checkbox"
                            checked={visibleBulkColumns.includes(column.key)}
                            onChange={(event) => setVisibleBulkColumns((current) => event.target.checked
                              ? [...current, column.key]
                              : current.filter((key) => key !== column.key))}
                          />
                          {column.label}
                        </label>
                      ))}
                    </div>
                  ))}
                </aside>
              )}
              </div>

              <div className="adm-variant-footer">
                <span>Showing {pageItems.length} of {filtered.length} variant(s)</span>
                <div className="adm-pagination">
                  <button type="button" disabled={currentPage <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
                  <span>Page {currentPage} of {totalPages}</span>
                  <button type="button" disabled={currentPage >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
                </div>
              </div>
            </div>
          )}

          {csvOpen && (
            <div style={{ padding: 14, borderTop: "1px solid #ebe3da" }}>
              <label className="adm-field-label">
                Paste exported CSV
                <textarea className="adm-input" rows={5} value={csvText} onChange={(e) => setCsvText(e.target.value)} />
              </label>
              <div style={{ marginTop: 8 }}>
                <button type="button" className="adm-secondary-button" onClick={applyCsv}>Apply CSV</button>
              </div>
            </div>
          )}
        </div>

      {rows.length > 0 && (
        <div className="adm-variant-footer">
          <span>
            {rows.filter((r) => r.enabled !== false).length} active of {rows.length} variant(s)
          </span>
          <button
            type="button"
            className="adm-secondary-button"
            onClick={() => {
              const errs = rows.flatMap((row, i) =>
                validateVariant(row).map((err) => `Variant ${i + 1}: ${err}`),
              );
              if (errs.length) setErrorMsg(errs.slice(0, 4).join(" "));
              else {
                setErrorMsg("");
                setMessage(`All ${rows.length} variant(s) are valid.`);
              }
            }}
          >
            Validate variants
          </button>
        </div>
      )}
    </div>
  );
}
