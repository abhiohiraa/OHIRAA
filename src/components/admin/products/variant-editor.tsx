"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  getAttributeLabel,
  type JewelleryType,
  type ProductAttributeDefinition,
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
import { AdminInput, AdminSelect } from "../admin-ui";

type Props = {
  rows: ProductVariantDraft[];
  onChange: (rows: ProductVariantDraft[]) => void;
  attributes: readonly ProductAttributeDefinition[];
  jewelleryType: JewelleryType | "";
  category: string;
  prefix: string;
  price: string;
  compareAtPrice?: string;
  costPerItem?: string;
  media: ProductMedia[];
  onAxesColorsChange?: (colors: string[]) => void;
};

const QUICK_OPTION_PRESETS: { key: string; label: string; suggested: string[] }[] = [
  { key: "ring_size", label: "Ring Size", suggested: ["5", "6", "7", "8", "9", "10"] },
  { key: "metal_purity", label: "Gold Karat", suggested: ["12K", "14K", "18K"] },
  { key: "metal_color", label: "Metal Color", suggested: ["Yellow Gold", "White Gold", "Rose Gold"] },
  { key: "necklace_length", label: "Necklace Length", suggested: ["16 in", "18 in", "20 in"] },
  { key: "bracelet_length", label: "Bracelet Length", suggested: ["6.5 in", "7 in", "7.5 in"] },
  { key: "diamond_clarity", label: "Diamond Clarity", suggested: ["VVS", "VS", "SI"] },
];

const PAGE_SIZE = 20;

export function VariantEditor({
  rows,
  onChange,
  attributes,
  jewelleryType,
  category,
  prefix,
  price,
  compareAtPrice,
  costPerItem,
  media,
  onAxesColorsChange,
}: Props) {
  const [axes, setAxes] = useState<VariantAxis[]>(() => {
    const map = new Map<string, string[]>();
    rows.forEach((row) =>
      Object.entries(row.options).forEach(([k, v]) => {
        const list = map.get(k) ?? [];
        if (!list.includes(v)) map.set(k, [...list, v]);
      }),
    );
    return Array.from(map, ([key, values]) => ({ key, values }));
  });
  const [newAxisKey, setNewAxisKey] = useState("");
  const [customAxisName, setCustomAxisName] = useState("");
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [range, setRange] = useState({ start: "5", end: "10", step: "1", axis: "ring_size" });
  const [template, setTemplate] = useState(DEFAULT_SKU_TEMPLATE);
  const [preview, setPreview] = useState(false);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [filterOption, setFilterOption] = useState("");
  const [page, setPage] = useState(1);
  const [bulkAction, setBulkAction] = useState("set-price");
  const [bulkValue, setBulkValue] = useState("");
  const [detailKey, setDetailKey] = useState("");
  const [csvOpen, setCsvOpen] = useState(false);
  const [csvText, setCsvText] = useState("");

  const keyOf = (row: ProductVariantDraft) => combinationKey(row.options);

  const labelForAxis = (key: string) => {
    const preset = QUICK_OPTION_PRESETS.find((p) => p.key === key);
    if (preset) return preset.label;
    const attr = attributes.find((a) => a.key === key);
    return attr ? getAttributeLabel(attr, jewelleryType || undefined) : key.replace(/_/g, " ");
  };

  function syncAxes(next: VariantAxis[]) {
    setAxes(next);
    setPreview(false);
    setExcluded([]);
    setMessage("");
    setErrorMsg("");
    const colorAxis = next.find((a) => a.key.toLowerCase().includes("color"));
    if (onAxesColorsChange) onAxesColorsChange(colorAxis?.values ?? []);
  }

  function addPresetAxis(key: string, defaultValues: string[] = []) {
    if (!key || axes.some((a) => a.key === key)) return;
    syncAxes([...axes, { key, values: [...defaultValues] }]);
    setNewAxisKey("");
  }

  function addCustomAxis() {
    const cleaned = customAxisName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    if (!cleaned || axes.some((a) => a.key === cleaned)) return;
    syncAxes([...axes, { key: cleaned, values: [] }]);
    setCustomAxisName("");
  }

  function addValuesToAxis(axisIndex: number, raw: string) {
    const additions = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!additions.length) return;
    const next = axes.map((axis, idx) => {
      if (idx !== axisIndex) return axis;
      const merged = [...axis.values];
      for (const val of additions) {
        if (!merged.some((v) => v.toLowerCase() === val.toLowerCase())) merged.push(val);
      }
      return { ...axis, values: merged };
    });
    syncAxes(next);
    setDraftValues((prev) => ({ ...prev, [axes[axisIndex].key]: "" }));
  }

  function removeValue(axisIndex: number, valueIndex: number) {
    syncAxes(
      axes.map((axis, idx) =>
        idx === axisIndex ? { ...axis, values: axis.values.filter((_, vIdx) => vIdx !== valueIndex) } : axis,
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

  function applyPlan() {
    if (!planSummary?.plan) return;
    if (
      planSummary.plan.removed.length > 0 &&
      !window.confirm(
        `Disable ${planSummary.plan.removed.length} existing variant(s) no longer in these options? Their data and history will be preserved.`,
      )
    ) {
      return;
    }
    onChange(planSummary.plan.rows);
    setPreview(false);
    setSelected([]);
    setPage(1);
    setErrorMsg("");
    setMessage(
      `Generated ${planSummary.plan.added.length} new variant(s). Total active: ${planSummary.plan.rows.filter((r) => r.enabled !== false).length}.`,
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
      if (
        plan.removed.length > 0 &&
        !window.confirm(`Disable ${plan.removed.length} removed variant(s)? Existing data will be retained.`)
      ) {
        return;
      }
      onChange(plan.rows);
      setPreview(false);
      setSelected([]);
      setPage(1);
      setErrorMsg("");
      setMessage(
        `${plan.added.length} added, ${plan.retained.length} retained, ${plan.removed.length} disabled.`,
      );
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  const allOptionKeys = useMemo(
    () => [...new Set(rows.flatMap((r) => Object.keys(r.options)))],
    [rows],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .map((row, index) => ({ row, index, key: keyOf(row) }))
      .filter(({ row }) => {
        const matchQuery =
          !q || [row.sku, ...Object.values(row.options)].join(" ").toLowerCase().includes(q);
        const matchOpt =
          !filterOption ||
          Object.entries(row.options).some(([k, v]) => `${k}:${v}` === filterOption);
        return matchQuery && matchOpt;
      });
  }, [rows, query, filterOption]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function patch(index: number, value: Partial<ProductVariantDraft>) {
    onChange(rows.map((row, i) => (i === index ? { ...row, ...value } : row)));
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
            if (!bulkValue.trim()) throw new Error("Select or enter an image URL.");
            return { ...row, imagePaths: [bulkValue.trim()] };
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
        `Remove ${selected.length} selected variant(s)? Variants linked to orders or saved in the database will be disabled instead of permanently deleted.`,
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

  const activeDetailIndex = rows.findIndex((r) => keyOf(r) === detailKey);
  const sampleSku = useMemo(() => {
    const sampleOpts = axes.reduce<Record<string, string>>((acc, a) => {
      if (a.values[0]) acc[a.key] = a.values[0];
      return acc;
    }, {});
    return variantSku(prefix || "001", sampleOpts, template, jewelleryType || category || "ring");
  }, [axes, prefix, template, jewelleryType, category]);

  const countBreakdown =
    axes.length > 0 && !count.error
      ? `${axes.map((a) => `${a.values.length} ${labelForAxis(a.key).toLowerCase()}`).join(" × ")} = ${count.value} variant${count.value === 1 ? "" : "s"}`
      : count.error;

  const imageOptions = media.filter((m) => m.kind === "image" && m.path.trim());

  return (
    <div className="adm-variant-editor">
      {/* Quick Add Option Buttons */}
      <div className="adm-variant-presets">
        <span className="adm-eyebrow">Quick add options</span>
        <div className="adm-preset-row">
          {QUICK_OPTION_PRESETS.filter((p) => !axes.some((a) => a.key === p.key)).map((preset) => (
            <button
              key={preset.key}
              type="button"
              className="adm-preset-pill"
              onClick={() => addPresetAxis(preset.key, preset.suggested)}
            >
              + {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Add custom or attribute option */}
      <div className="adm-field-grid">
        <label className="adm-field-label">
          Add option from attributes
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

      {/* Option Axes Cards */}
      {axes.map((axis, index) => (
        <div className="adm-editor-subrow adm-axis-card" key={axis.key}>
          <div className="adm-subrow-head">
            <strong>{labelForAxis(axis.key)}</strong>
            <div className="adm-row-actions">
              <button type="button" disabled={index === 0} onClick={() => moveAxis(index, -1)} aria-label="Move option up">↑</button>
              <button type="button" disabled={index === axes.length - 1} onClick={() => moveAxis(index, 1)} aria-label="Move option down">↓</button>
              <button type="button" className="is-danger" onClick={() => syncAxes(axes.filter((_, i) => i !== index))}>Remove</button>
            </div>
          </div>

          <div className="adm-chip-list">
            {axis.values.map((val, vIdx) => (
              <span className="adm-value-chip" key={`${val}-${vIdx}`}>
                <button type="button" disabled={vIdx === 0} onClick={() => moveValue(index, vIdx, -1)} aria-label={`Move ${val} left`}>‹</button>
                <span>{val}</span>
                <button type="button" disabled={vIdx === axis.values.length - 1} onClick={() => moveValue(index, vIdx, 1)} aria-label={`Move ${val} right`}>›</button>
                <button type="button" className="adm-chip-remove" onClick={() => removeValue(index, vIdx)} aria-label={`Remove ${val}`}>×</button>
              </span>
            ))}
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
            <button
              type="button"
              className="adm-secondary-button"
              onClick={() => addValuesToAxis(index, draftValues[axis.key] ?? "")}
            >
              Add values
            </button>
          </div>
        </div>
      ))}

      {/* Numeric Range Generator */}
      {axes.length > 0 && (
        <details className="adm-range-box">
          <summary>Generate numeric range (e.g. Ring Sizes 5–10)</summary>
          <div className="adm-range-grid">
            <label className="adm-field-label">
              Option
              <AdminSelect value={range.axis} onChange={(e) => setRange({ ...range, axis: e.target.value })}>
                {axes.map((a) => (
                  <option key={a.key} value={a.key}>{labelForAxis(a.key)}</option>
                ))}
              </AdminSelect>
            </label>
            <label className="adm-field-label">
              Start
              <AdminInput value={range.start} onChange={(e) => setRange({ ...range, start: e.target.value })} />
            </label>
            <label className="adm-field-label">
              End
              <AdminInput value={range.end} onChange={(e) => setRange({ ...range, end: e.target.value })} />
            </label>
            <label className="adm-field-label">
              Step
              <AdminInput value={range.step} onChange={(e) => setRange({ ...range, step: e.target.value })} />
            </label>
            <button
              type="button"
              className="adm-secondary-button"
              onClick={() => {
                try {
                  const targetKey = axes.some((a) => a.key === range.axis) ? range.axis : axes[0].key;
                  const generated = sizeRange(range.start, range.end, range.step);
                  syncAxes(
                    axes.map((a) =>
                      a.key === targetKey
                        ? { ...a, values: [...new Set([...a.values, ...generated])] }
                        : a,
                    ),
                  );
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

      {/* SKU Template + Combination Counter + Generate Controls */}
      {axes.length > 0 && (
        <div className="adm-generate-bar">
          <div className="adm-field-grid">
            <label className="adm-field-label">
              SKU template
              <AdminInput
                value={template}
                onChange={(e) => {
                  setTemplate(e.target.value);
                  setPreview(false);
                }}
              />
            </label>
            <div className="adm-sku-sample">
              <span className="adm-eyebrow">Sample SKU</span>
              <code>{sampleSku}</code>
              <small>Tokens: {"{CAT}"} {"{NUM}"} {"{SIZE}"} {"{KARAT}"} {"{COLOR}"} {"{product}"} {"{options}"}</small>
            </div>
          </div>

          <div className="adm-generate-actions">
            <span className={count.error ? "adm-inline-error" : "adm-count-pill"}>
              {countBreakdown || "Add values to generate variants"}
            </span>
            <div className="adm-row-actions">
              <button
                type="button"
                className="adm-secondary-button"
                disabled={!!count.error || count.value === 0}
                onClick={() => {
                  setPreview((p) => !p);
                  setExcluded([]);
                }}
              >
                {preview ? "Hide combinations" : "Exclude combinations"}
              </button>
              <button
                type="button"
                className="adm-button"
                disabled={!!count.error || count.value === 0}
                onClick={applyQuickGenerate}
              >
                Generate {count.value || ""} variants
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exclusion Checklist */}
      {preview && combinations.length > 0 && (
        <div className="adm-editor-subrow">
          <strong>Review &amp; exclude unavailable combinations</strong>
          <div className="adm-variant-options">
            {combinations.map((options) => {
              const key = combinationKey(options);
              return (
                <label key={key}>
                  <input
                    type="checkbox"
                    checked={!excluded.includes(key)}
                    onChange={(e) =>
                      setExcluded(e.target.checked ? excluded.filter((v) => v !== key) : [...excluded, key])
                    }
                  />
                  {Object.values(options).join(" / ")}
                </label>
              );
            })}
          </div>
          {planSummary?.error && <p role="alert" className="adm-inline-error">{planSummary.error}</p>}
          {planSummary?.plan && (
            <div className="adm-row-actions">
              <span className="adm-editor-note">
                {planSummary.plan.added.length} new · {planSummary.plan.retained.length} kept · {planSummary.plan.removed.length} disabled
              </span>
              <button type="button" className="adm-button" onClick={applyPlan}>Apply selection</button>
            </div>
          )}
        </div>
      )}

      {errorMsg && <p role="alert" className="adm-inline-error">{errorMsg}</p>}
      {message && <p role="status" className="adm-inline-success">{message}</p>}

      {/* Shopify-style Variant Bulk Editor Table */}
      {rows.length > 0 && (
        <>
          <div className="adm-variant-toolbar">
            <AdminInput
              type="search"
              placeholder="Search SKU or option..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
            <AdminSelect
              aria-label="Filter variants by option value"
              value={filterOption}
              onChange={(e) => {
                setFilterOption(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All variants ({rows.length})</option>
              {[...new Set(rows.flatMap((r) => Object.entries(r.options).map(([k, v]) => `${k}:${v}`)))].map(
                (entry) => {
                  const [k, v] = entry.split(":");
                  return (
                    <option key={entry} value={entry}>
                      {labelForAxis(k)}: {v}
                    </option>
                  );
                },
              )}
            </AdminSelect>
            <button type="button" className="adm-secondary-button" onClick={downloadCsv}>Export CSV</button>
            <button type="button" className="adm-secondary-button" onClick={() => setCsvOpen((v) => !v)}>Import CSV</button>
          </div>

          {selected.length > 0 && (
            <div className="adm-bulk-bar">
              <strong>{selected.length} selected</strong>
              <AdminSelect
                aria-label="Bulk action"
                value={bulkAction}
                onChange={(e) => {
                  setBulkAction(e.target.value);
                  setBulkValue("");
                }}
              >
                <option value="set-price">Set selling price</option>
                <option value="fixed">Adjust price (+/- $)</option>
                <option value="percent">Adjust price (+/- %)</option>
                <option value="inventory">Set inventory qty</option>
                <option value="weight">Set gross weight (g)</option>
                <option value="sku">Regenerate SKUs</option>
                <option value="image">Assign variant image</option>
                <option value="enable">Enable selected</option>
                <option value="disable">Disable selected</option>
              </AdminSelect>
              {!["enable", "disable"].includes(bulkAction) && (
                bulkAction === "image" && imageOptions.length > 0 ? (
                  <AdminSelect value={bulkValue} onChange={(e) => setBulkValue(e.target.value)}>
                    <option value="">Choose image...</option>
                    {imageOptions.map((img, i) => (
                      <option key={img.path} value={img.path}>
                        {img.variantOptionValue ? `${img.variantOptionValue} — ` : ""}Image {i + 1}
                      </option>
                    ))}
                  </AdminSelect>
                ) : (
                  <AdminInput
                    placeholder={
                      bulkAction === "sku"
                        ? prefix || "001"
                        : bulkAction === "percent"
                          ? "e.g. 10 or -5"
                          : "Enter value"
                    }
                    value={bulkValue}
                    onChange={(e) => setBulkValue(e.target.value)}
                  />
                )
              )}
              <button type="button" className="adm-button" onClick={applyBulk}>Apply</button>
              <button type="button" className="adm-secondary-button is-danger" onClick={removeSelected}>Delete</button>
              <button type="button" className="adm-link-btn" onClick={() => setSelected([])}>Clear</button>
            </div>
          )}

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
                  <th>Img</th>
                  {allOptionKeys.map((k) => (
                    <th key={k}>{labelForAxis(k)}</th>
                  ))}
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Compare-at</th>
                  <th>Cost</th>
                  <th>Qty</th>
                  <th>Wt (g)</th>
                  <th>Active</th>
                  <th>More</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map(({ row, index, key }) => {
                  const thumb = row.imagePaths?.[0] || imageOptions[0]?.path;
                  return (
                    <tr key={key} className={row.enabled === false ? "is-disabled-row" : undefined}>
                      <td>
                        <input
                          type="checkbox"
                          aria-label={`Select variant ${row.sku || key}`}
                          checked={selected.includes(key)}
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
                        <div className="adm-var-thumb">
                          {thumb ? (
                            <Image src={thumb} alt="" width={34} height={34} unoptimized />
                          ) : (
                            <span>—</span>
                          )}
                        </div>
                      </td>
                      {allOptionKeys.map((k) => (
                        <td key={k}>{row.options[k] ?? "—"}</td>
                      ))}
                      <td>
                        <AdminInput
                          aria-label="SKU"
                          value={row.sku}
                          onChange={(e) => patch(index, { sku: e.target.value })}
                        />
                      </td>
                      <td>
                        <AdminInput
                          aria-label="Selling price"
                          type="number"
                          min="0"
                          step="0.01"
                          value={row.price}
                          onChange={(e) => patch(index, { price: e.target.value })}
                        />
                      </td>
                      <td>
                        <AdminInput
                          aria-label="Compare-at price"
                          type="number"
                          min="0"
                          step="0.01"
                          value={row.compareAtPrice ?? ""}
                          onChange={(e) => patch(index, { compareAtPrice: e.target.value })}
                        />
                      </td>
                      <td>
                        <AdminInput
                          aria-label="Cost"
                          type="number"
                          min="0"
                          step="0.01"
                          value={row.costPerItem ?? ""}
                          onChange={(e) => patch(index, { costPerItem: e.target.value })}
                        />
                      </td>
                      <td>
                        <AdminInput
                          aria-label="Inventory quantity"
                          type="number"
                          min="0"
                          step="1"
                          value={row.inventoryQuantity ?? "0"}
                          onChange={(e) =>
                            patch(index, { trackInventory: true, inventoryQuantity: e.target.value })
                          }
                        />
                      </td>
                      <td>
                        <AdminInput
                          aria-label="Gross weight"
                          value={row.grossWeight ?? ""}
                          onChange={(e) => patch(index, { grossWeight: e.target.value })}
                        />
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          aria-label="Available"
                          checked={row.enabled !== false}
                          onChange={(e) => patch(index, { enabled: e.target.checked })}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="adm-link-btn"
                          onClick={() => setDetailKey(detailKey === key ? "" : key)}
                        >
                          {detailKey === key ? "Close" : "Edit"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="adm-variant-footer">
            <span>
              Showing {pageItems.length} of {filtered.length} variant(s) · Total stock:{" "}
              {rows
                .filter((r) => r.enabled !== false)
                .reduce((sum, r) => sum + (Number.parseInt(r.inventoryQuantity || "0", 10) || 0), 0)}
            </span>
            <div className="adm-pagination">
              <button type="button" disabled={currentPage <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
              <span>Page {currentPage} of {totalPages}</span>
              <button type="button" disabled={currentPage >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          </div>

          {activeDetailIndex >= 0 && (
            <div className="adm-editor-subrow">
              <div className="adm-subrow-head">
                <strong>
                  Details: {Object.values(rows[activeDetailIndex].options).join(" / ")} ({rows[activeDetailIndex].sku})
                </strong>
                <button type="button" className="adm-link-btn" onClick={() => setDetailKey("")}>Close</button>
              </div>
              <div className="adm-field-grid">
                <label className="adm-field-label">Barcode<AdminInput value={rows[activeDetailIndex].barcode ?? ""} onChange={(e) => patch(activeDetailIndex, { barcode: e.target.value })} /></label>
                <label className="adm-field-label">Net Metal Weight (g)<AdminInput value={rows[activeDetailIndex].netGoldWeight ?? ""} onChange={(e) => patch(activeDetailIndex, { netGoldWeight: e.target.value })} /></label>
                <label className="adm-field-label">Diamond Weight (ct)<AdminInput value={rows[activeDetailIndex].diamondWeight ?? ""} onChange={(e) => patch(activeDetailIndex, { diamondWeight: e.target.value })} /></label>
                <label className="adm-field-label">Diamond Count<AdminInput value={rows[activeDetailIndex].diamondCount ?? ""} onChange={(e) => patch(activeDetailIndex, { diamondCount: e.target.value })} /></label>
                <label className="adm-field-label">Making Charges<AdminInput value={rows[activeDetailIndex].makingCharges ?? ""} onChange={(e) => patch(activeDetailIndex, { makingCharges: e.target.value })} /></label>
                <label className="adm-field-label">Other Charges<AdminInput value={rows[activeDetailIndex].otherCharges ?? ""} onChange={(e) => patch(activeDetailIndex, { otherCharges: e.target.value })} /></label>
                <label className="adm-field-label">
                  Variant image
                  <AdminSelect
                    value={rows[activeDetailIndex].imagePaths?.[0] ?? ""}
                    onChange={(e) =>
                      patch(activeDetailIndex, {
                        imagePaths: e.target.value ? [e.target.value] : [],
                      })
                    }
                  >
                    <option value="">Use featured image</option>
                    {imageOptions.map((img, i) => (
                      <option key={img.path} value={img.path}>
                        {img.alt || `Image ${i + 1}`}
                      </option>
                    ))}
                  </AdminSelect>
                </label>
                <label className="adm-field-label">
                  Selling Price Preview
                  <span className="adm-editor-note">{rows[activeDetailIndex].price ? formatUsd(Number(rows[activeDetailIndex].price)) : "—"}</span>
                </label>
              </div>
            </div>
          )}

          {csvOpen && (
            <div className="adm-editor-subrow">
              <label className="adm-field-label">
                Paste exported CSV
                <textarea className="adm-input" rows={5} value={csvText} onChange={(e) => setCsvText(e.target.value)} />
              </label>
              <button type="button" className="adm-secondary-button" onClick={applyCsv}>Apply CSV</button>
            </div>
          )}

          <div className="adm-row-actions">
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
        </>
      )}
    </div>
  );
}
