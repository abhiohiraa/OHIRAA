"use client";

import { useMemo, useState } from "react";
import { getAttributeLabel, type ProductAttributeDefinition, type JewelleryType } from "@/lib/product-attributes";
import type { ProductVariantDraft } from "@/lib/admin/services/products";
import { adjustPrice, combinationCount, combinationKey, generateCombinations, planVariants, sizeRange, validateVariant, variantSku, type VariantAxis } from "@/lib/admin/services/product-variants";
import { exportVariants, importVariants } from "@/lib/admin/services/product-variant-csv";
import { AdminInput, AdminSelect } from "../admin-ui";

type Props = {
  rows: ProductVariantDraft[];
  onChange: (rows: ProductVariantDraft[]) => void;
  attributes: readonly ProductAttributeDefinition[];
  jewelleryType: JewelleryType | "";
  prefix: string;
  price: string;
};

export function VariantEditor({ rows, onChange, attributes, jewelleryType, prefix, price }: Props) {
  const [axes, setAxes] = useState<VariantAxis[]>(() => {
    const values = new Map<string, string[]>();
    rows.forEach(row => Object.entries(row.options).forEach(([key, value]) => {
      if (!attributes.some(attribute => attribute.key === key)) return;
      const list = values.get(key) ?? [];
      if (!list.includes(value)) values.set(key, [...list, value]);
    }));
    return Array.from(values, ([key, values]) => ({ key, values }));
  });
  const [optionKey, setOptionKey] = useState("");
  const [range, setRange] = useState({ start: "", end: "", step: "1", axis: "" });
  const [template, setTemplate] = useState("{product}-{options}");
  const [preview, setPreview] = useState(false);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [group, setGroup] = useState("");
  const [bulkValue, setBulkValue] = useState("");
  const [bulkAction, setBulkAction] = useState("fixed");
  const [detail, setDetail] = useState("");
  const [csvText, setCsvText] = useState("");
  const [csvOpen, setCsvOpen] = useState(false);
  const keyOf = (row: ProductVariantDraft) => combinationKey(row.options);
  const available = attributes.filter(a => !axes.some(axis => axis.key === a.key));
  const count = useMemo(() => {
    try { return { value: combinationCount(axes), error: "" }; }
    catch (error) { return { value: 0, error: (error as Error).message }; }
  }, [axes]);
  const combinations = useMemo(() => count.error ? [] : generateCombinations(axes), [axes, count.error]);
  function changeAxes(next: VariantAxis[]) { setAxes(next); setPreview(false); setExcluded([]); setMessage(""); }
  function run(action: () => void) {
    try { setMessage(""); action(); } catch (error) { setMessage((error as Error).message); }
  }
  function getPlan() { return planVariants(rows, axes, prefix, template, price, excluded); }
  function applyPlan() {
    run(() => {
      const plan = getPlan();
      if (plan.removed.length && !window.confirm("Disable " + plan.removed.length + " existing variants? Their data will be retained.")) return;
      onChange(plan.rows); setPreview(false); setSelected([]); setMessage("Variant plan applied to this draft.");
    });
  }
  const planSummary = useMemo(() => {
    if (!preview) return null;
    try { return { plan: planVariants(rows, axes, prefix, template, price, excluded), error: "" }; }
    catch (error) { return { plan: null, error: (error as Error).message }; }
  }, [preview, rows, axes, prefix, template, price, excluded]);
  const filtered = rows.map((row, index) => ({ row, index, key: keyOf(row) })).filter(({ row }) =>
    (!query || [row.sku, ...Object.values(row.options)].join(" ").toLowerCase().includes(query.toLowerCase())) &&
    (!filter || Object.entries(row.options).some(([k, v]) => k + ":" + v === filter)));
  if (group) filtered.sort((a, b) => (a.row.options[group] ?? "").localeCompare(b.row.options[group] ?? ""));
  function patch(index: number, value: Partial<ProductVariantDraft>) {
    onChange(rows.map((row, i) => i === index ? { ...row, ...value } : row));
  }
  function bulk() {
    run(() => {
      if (!selected.length) throw new Error("Select variants first.");
      const next = rows.map(row => {
        if (!selected.includes(keyOf(row))) return row;
        switch (bulkAction) {
          case "fixed": case "percent": return { ...row, price: adjustPrice(row.price, bulkValue, bulkAction) };
          case "inventory":
            if (!/^\d+$/.test(bulkValue)) throw new Error("Enter a nonnegative whole quantity.");
            return { ...row, trackInventory: true, inventoryQuantity: bulkValue };
          case "sku": return { ...row, sku: variantSku(bulkValue, row.options, template) };
          case "image":
            if (!rows.length || !bulkValue.trim()) throw new Error("Enter an image path.");
            return { ...row, imagePaths: [bulkValue.trim()] };
          case "enable": return { ...row, enabled: true };
          case "disable": return { ...row, enabled: false };
          default: return row;
        }
      });
      if (bulkAction === "sku" && new Set(next.map(r => r.sku.toLowerCase())).size !== next.length)
        throw new Error("The generated SKUs are not unique.");
      onChange(next); setSelected([]);
    });
  }
  function removeSelected() {
    if (!selected.length || !window.confirm("Remove selected new draft variants? Existing variants will be disabled.")) return;
    onChange(rows.flatMap(row => !selected.includes(keyOf(row)) ? [row] :
      row.id?.startsWith("draft:") && row.orderReferences === undefined ? [] : [{ ...row, enabled: false }]));
    setSelected([]); setDetail("");
  }
  function download() {
    const url = URL.createObjectURL(new Blob([exportVariants(rows)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "product-variants.csv"; link.click();
    URL.revokeObjectURL(url);
  }
  function applyCsv() {
    run(() => {
      const imported = importVariants(csvText);
      const next = [...rows];
      for (const row of imported) {
        const index = next.findIndex(existing => row.id ? existing.id === row.id : keyOf(existing) === keyOf(row));
        if (row.id && index < 0) throw new Error("Unknown variant ID. Export the current draft before importing.");
        if (index < 0) next.push({ ...row, id: "draft:" + keyOf(row) });
        else {
          if (keyOf(next[index]) !== keyOf(row)) throw new Error("CSV cannot change an existing combination.");
          next[index] = { ...next[index], ...row, id: next[index].id };
        }
      }
      if (new Set(next.map(keyOf)).size !== next.length || new Set(next.map(r => r.sku.trim().toLowerCase())).size !== next.length)
        throw new Error("Import would create duplicate combinations or SKUs.");
      if (!window.confirm("Apply imported values to this draft?")) return;
      onChange(next); setCsvOpen(false); setCsvText("");
    });
  }
  const activeDetail = rows.findIndex(row => keyOf(row) === detail);
  const detailFields = ["barcode", "compareAtPrice", "grossWeight", "netGoldWeight", "diamondWeight", "diamondCount", "makingCharges", "otherCharges"] as const;
  return <div className="adm-variant-editor">
    <p className="adm-editor-note">Changes stay in this page until a product repository is connected. Existing variant data is retained when options change.</p>
    <div className="adm-field-grid">
      <label>Option to add<AdminSelect value={optionKey} onChange={e => setOptionKey(e.target.value)}>
        <option value="">Choose option</option>{available.map(a => <option key={a.key} value={a.key}>{getAttributeLabel(a, jewelleryType || undefined)}</option>)}
      </AdminSelect></label>
      <button type="button" className="adm-secondary-button" disabled={!optionKey || !available.some(a => a.key === optionKey)}
        onClick={() => { changeAxes([...axes, { key: optionKey, values: [] }]); setOptionKey(""); }}>Add option</button>
    </div>
    {axes.map((axis, index) => <div className="adm-editor-subrow" key={axis.key}>
      <div className="adm-subrow-head"><strong>{attributes.find(a => a.key === axis.key)?.label ?? axis.key}</strong>
        <button type="button" onClick={() => changeAxes(axes.filter((_, i) => i !== index))}>Remove option</button></div>
      <label>Values, separated by commas<AdminInput value={axis.values.join(", ")} onChange={e =>
        changeAxes(axes.map((a, i) => i === index ? { ...a, values: e.target.value.split(",").map(v => v.trimStart()) } : a))} /></label>
    </div>)}
    {axes.length > 0 && <details><summary>Generate a numeric range</summary><div className="adm-field-grid">
      <label>Option<AdminSelect value={range.axis} onChange={e => setRange({ ...range, axis: e.target.value })}><option value="">Choose option</option>
        {axes.map(a => <option key={a.key} value={a.key}>{a.key}</option>)}</AdminSelect></label>
      {(["start", "end", "step"] as const).map(k => <label key={k}>{k}<AdminInput value={range[k]} onChange={e => setRange({ ...range, [k]: e.target.value })} /></label>)}
      <button type="button" className="adm-secondary-button" onClick={() => run(() => {
        if (!axes.some(a => a.key === range.axis)) throw new Error("Choose an option.");
        const values = sizeRange(range.start, range.end, range.step);
        changeAxes(axes.map(a => a.key === range.axis ? { ...a, values: [...new Set([...a.values.filter(Boolean), ...values])] } : a));
      })}>Add range values</button></div></details>}
    <label>SKU template<AdminInput value={template} onChange={e => { setTemplate(e.target.value); setPreview(false); }} /></label>
    <p className="adm-editor-note">Use {"{product}"} and {"{options}"}. The product SKU is the prefix. {count.error || count.value + " possible combinations."}</p>
    <button type="button" className="adm-secondary-button" disabled={!jewelleryType || !!count.error || !prefix.trim() || !price.trim()}
      onClick={() => { setPreview(true); setExcluded([]); setMessage(""); }}>Preview variant changes</button>
    {preview && <div className="adm-editor-subrow">
      <strong>Review combinations</strong>
      <p>Uncheck combinations to exclude them. Existing removed combinations will be disabled.</p>
      <div className="adm-variant-options">{combinations.map(options => {
        const key = combinationKey(options);
        return <label key={key}><input type="checkbox" checked={!excluded.includes(key)} onChange={e =>
          setExcluded(e.target.checked ? excluded.filter(v => v !== key) : [...excluded, key])} /> {Object.values(options).join(" / ") || "Default variant"}</label>;
      })}</div>
      {planSummary?.error && <p role="alert">{planSummary.error}</p>}
      {planSummary?.plan && <><p>{planSummary.plan.added.length} added, {planSummary.plan.removed.length} disabled, {planSummary.plan.retained.length} retained.</p>
        <button type="button" className="adm-button" onClick={applyPlan}>Apply to draft</button></>}
      <button type="button" className="adm-secondary-button" onClick={() => setPreview(false)}>Cancel</button>
    </div>}
    {rows.length > 0 && <>
      <div className="adm-field-grid">
        <label>Search variants<AdminInput type="search" value={query} onChange={e => setQuery(e.target.value)} /></label>
        <label>Filter option<AdminSelect value={filter} onChange={e => setFilter(e.target.value)}><option value="">All options</option>
          {[...new Set(rows.flatMap(r => Object.entries(r.options).map(([k, v]) => k + ":" + v)))].map(v => <option key={v}>{v}</option>)}</AdminSelect></label>
        <label>Group by<AdminSelect value={group} onChange={e => setGroup(e.target.value)}><option value="">None</option>
          {[...new Set(rows.flatMap(r => Object.keys(r.options)))].map(k => <option key={k}>{k}</option>)}</AdminSelect></label>
      </div>
      <div className="adm-field-grid">
        <label>Bulk action<AdminSelect value={bulkAction} onChange={e => setBulkAction(e.target.value)}>
          {[["fixed", "Adjust price by amount"], ["percent", "Adjust price by percent"], ["inventory", "Set inventory"], ["sku", "Generate SKUs"], ["image", "Assign image path"], ["enable", "Enable"], ["disable", "Disable"]].map(([v, label]) => <option key={v} value={v}>{label}</option>)}
        </AdminSelect></label>
        <label>Value<AdminInput value={bulkValue} onChange={e => setBulkValue(e.target.value)} /></label>
        <button type="button" className="adm-secondary-button" disabled={!selected.length} onClick={bulk}>Apply to selected</button>
        <button type="button" className="adm-secondary-button" disabled={!selected.length} onClick={removeSelected}>Remove selected</button>
      </div>
      <div className="adm-variant-table"><table><thead><tr>
        <th><input type="checkbox" aria-label="Select visible variants" checked={!!filtered.length && filtered.every(r => selected.includes(r.key))}
          onChange={e => setSelected(e.target.checked ? [...new Set([...selected, ...filtered.map(r => r.key)])] : selected.filter(k => !filtered.some(r => r.key === k)))} /></th>
        <th>Combination</th><th>SKU</th><th>Price</th><th>Inventory</th><th>Enabled</th><th>Details</th>
      </tr></thead><tbody>{filtered.map(({ row, index, key }, n) => <FragmentRow key={key} groupLabel={group && (n === 0 || filtered[n - 1].row.options[group] !== row.options[group]) ? row.options[group] : undefined}>
        <td><input type="checkbox" aria-label="Select variant" checked={selected.includes(key)} onChange={e => setSelected(e.target.checked ? [...selected, key] : selected.filter(k => k !== key))} /></td>
        <td>{Object.values(row.options).join(" / ") || "Default"}</td>
        <td><AdminInput aria-label="SKU" value={row.sku} onChange={e => patch(index, { sku: e.target.value })} /></td>
        <td><AdminInput aria-label="Price" value={row.price} onChange={e => patch(index, { price: e.target.value })} /></td>
        <td><label><input type="checkbox" checked={!!row.trackInventory} onChange={e => patch(index, { trackInventory: e.target.checked })} /> Track</label>
          <AdminInput aria-label="Inventory quantity" disabled={!row.trackInventory} value={row.inventoryQuantity ?? ""} onChange={e => patch(index, { inventoryQuantity: e.target.value })} /></td>
        <td><input type="checkbox" aria-label="Enabled" checked={row.enabled !== false} onChange={e => patch(index, { enabled: e.target.checked })} /></td>
        <td><button type="button" onClick={() => setDetail(detail === key ? "" : key)}>Edit</button></td>
      </FragmentRow>)}</tbody></table></div>
      {activeDetail >= 0 && <div className="adm-editor-subrow"><strong>Variant details</strong><div className="adm-field-grid">
        {detailFields.map(field => <label key={field}>{field}<AdminInput value={rows[activeDetail][field] ?? ""} onChange={e => patch(activeDetail, { [field]: e.target.value })} /></label>)}
        <label>Image paths, one per line<textarea className="adm-input" value={(rows[activeDetail].imagePaths ?? []).join("\n")} onChange={e => patch(activeDetail, { imagePaths: e.target.value.split("\n").filter(Boolean) })} /></label>
      </div><button type="button" onClick={() => setDetail("")}>Close details</button></div>}
      <button type="button" className="adm-secondary-button" onClick={() => run(() => {
        const errors = rows.flatMap((row, i) => validateVariant(row).map(error => "Variant " + (i + 1) + ": " + error));
        if (errors.length) throw new Error(errors.join(" "));
        setMessage("All variant fields are valid.");
      })}>Validate variants</button>
      <button type="button" className="adm-secondary-button" onClick={download}>Export CSV</button>
    </>}
    <button type="button" className="adm-secondary-button" onClick={() => setCsvOpen(!csvOpen)}>Import CSV</button>
    {csvOpen && <div className="adm-editor-subrow"><label>Paste exported CSV<textarea className="adm-input" rows={5} value={csvText} onChange={e => setCsvText(e.target.value)} /></label>
      <button type="button" className="adm-secondary-button" onClick={applyCsv}>Validate and apply</button></div>}
    {message && <p role="status" className="adm-product-notice">{message}</p>}
  </div>;
}

import { Fragment } from "react";
function FragmentRow({ groupLabel, children }: { groupLabel?: string; children: React.ReactNode }) {
  return <Fragment>{groupLabel && <tr><th colSpan={7}>{groupLabel}</th></tr>}<tr>{children}</tr></Fragment>;
}
