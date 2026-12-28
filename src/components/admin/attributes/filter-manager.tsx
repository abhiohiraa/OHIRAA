"use client";
import { useState } from "react";
import { AdminFormField, AdminPageHeader, AdminInput, AdminSelect, AdminStatusBadge } from "../admin-ui";
import { compatiblePresentations, effectiveAssignments, type AttributeAssignment, type AttributeWorkspace, type FilterPresentation } from "@/lib/admin/attributes/model";

export function FilterManager({ workspace }: { workspace: AttributeWorkspace }) {
  const [attributes, setAttributes] = useState(workspace.attributes);
  const [category, setCategory] = useState(workspace.categories[0].key);
  const [subcategory, setSubcategory] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedKey, setSelectedKey] = useState("");
  const currentCategory = workspace.categories.find(c => c.key === category)!;
  const rows = attributes.flatMap(attribute => {
    const { assignment, inherited } = effectiveAssignments(attribute, category, subcategory);
    return assignment ? [{ attribute, assignment, inherited }] : [];
  }).sort((a,b) => a.assignment.order-b.assignment.order);
  function change(key: string, patch: Partial<AttributeAssignment>) {
    setAttributes(previous => previous.map(a => {
      if (a.key !== key) return a;
      const { assignment } = effectiveAssignments(a, category, subcategory);
      const next: AttributeAssignment = { required: false, detailVisible: a.detailVisible,
        filterEnabled: false, order: a.order, ...assignment, ...patch, category, subcategory };
      return { ...a, assignments: [...a.assignments.filter(s => !(s.category === category && s.subcategory === subcategory)), next] };
    }));
    setNotice("Preview updated locally. Storefront configuration is unchanged.");
  }
  function move(index: number, offset: number) {
    const ordered = [...rows];
    const [item] = ordered.splice(index,1);
    ordered.splice(index+offset,0,item);
    setAttributes(previous => previous.map(a => {
      const index = ordered.findIndex(row => row.attribute.key === a.key);
      if (index < 0) return a;
      const base = ordered[index].assignment;
      const next = { ...base, category, subcategory, order: (index+1)*10 };
      return { ...a, assignments: [...a.assignments.filter(s => !(s.category === category && s.subcategory === subcategory)), next] };
    }));
    setNotice("Preview order updated locally.");
  }
  return <>
    <AdminPageHeader title="Filters" description="Review category filter assignments and preview their order." icon="attributes" />
    <p className="adm-product-notice"><strong>Local configuration preview</strong> · Changes are temporary. Publishing requires a verified data integration.</p>
    <section className="adm-panel"><div className="adm-editor-body">
      <div className="adm-field-grid">
        <AdminFormField label="Main category" htmlFor="filter-category"><AdminSelect id="filter-category" value={category} onChange={e => { setCategory(e.target.value as typeof category); setSubcategory(""); setSelectedKey(""); setNotice(""); }}>
          {workspace.categories.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
        </AdminSelect></AdminFormField>
        <AdminFormField label="Subcategory" htmlFor="filter-subcategory"><AdminSelect id="filter-subcategory" value={subcategory} onChange={e => { setSubcategory(e.target.value); setSelectedKey(""); setNotice(""); }}>
          <option value="">All category filters</option>{currentCategory.children.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
        </AdminSelect></AdminFormField>
      </div>
      {notice && <p role="status" className="adm-editor-note">{notice}</p>}
      <h2>Available attributes</h2>
      <div className="adm-field-grid">
        <AdminFormField label="Add an attribute to this scope" htmlFor="filter-add-attribute">
          <AdminSelect id="filter-add-attribute" value={selectedKey} onChange={e => setSelectedKey(e.target.value)}>
            <option value="">Choose attribute</option>
            {attributes.filter(a => a.active && !effectiveAssignments(a, category, subcategory).assignment && compatiblePresentations(a.kind, a.key).length > 0).map(a => <option key={a.key} value={a.key}>{a.label}</option>)}
          </AdminSelect>
        </AdminFormField>
        <button type="button" className="adm-secondary-button" disabled={!selectedKey} onClick={() => {
          change(selectedKey, { filterEnabled: true });
          setSelectedKey("");
        }}>Add to preview</button>
      </div>
      {rows.length === 0 && <p>No attributes are configured for this scope.</p>}
      {rows.map(({ attribute: a, assignment: s, inherited }, index) => {
        const types = compatiblePresentations(a.kind, a.key);
        return <div className="adm-editor-subrow" key={a.key}>
          <div className="adm-subrow-head"><strong>{a.label}</strong><AdminStatusBadge>{inherited ? "Inherited" : "Direct"}</AdminStatusBadge></div>
          <label className="adm-check-label"><input type="checkbox" checked={s.filterEnabled} disabled={!types.length} onChange={e => change(a.key,{ filterEnabled: e.target.checked })} /> Enable filter</label>
          <label className="adm-check-label"><input type="checkbox" checked={s.showEmpty ?? false} onChange={e => change(a.key,{ showEmpty: e.target.checked })} /> Show empty values in preview</label>
          <label className="adm-check-label"><input type="checkbox" checked={s.multiple ?? (a.kind === "multiple")} disabled={a.kind !== "multiple"} onChange={e => change(a.key,{ multiple: e.target.checked })} /> Allow multiple selections</label>
          <div className="adm-field-grid">
            <AdminFormField label="Filter label" htmlFor={`label-${a.key}`}><AdminInput id={`label-${a.key}`} value={s.filterLabel ?? a.label} onChange={e => change(a.key,{ filterLabel: e.target.value })} /></AdminFormField>
            <AdminFormField label="Presentation preview" htmlFor={`type-${a.key}`}><AdminSelect id={`type-${a.key}`} disabled={!types.length} value={s.presentation ?? types[0] ?? ""} onChange={e => change(a.key,{ presentation: e.target.value as FilterPresentation })}>
              {!types.length && <option value="">Not supported</option>}{types.map(t => <option key={t} value={t}>{t}</option>)}
            </AdminSelect></AdminFormField>
          </div>
          <div className="adm-row-actions"><button type="button" disabled={index === 0} onClick={() => move(index,-1)}>Move up</button><button type="button" disabled={index === rows.length-1} onClick={() => move(index,1)}>Move down</button></div>
        </div>;
      })}
    </div></section>
    <section className="adm-panel adm-attribute-preview"><div className="adm-panel-head"><h2>Configured filter preview</h2></div><div className="adm-editor-body">
      {rows.filter(r => r.assignment.filterEnabled).map(({ attribute: a, assignment: s }) => <div key={a.key} className="adm-search-preview"><strong>{s.filterLabel ?? a.label}</strong><span>{a.values.length ? a.values.map(v => v.label).join(" · ") : a.unit ? `Numeric range (${a.unit})` : "No configured values"}</span></div>)}
      {!rows.some(r => r.assignment.filterEnabled) && <p>No filters enabled for this scope.</p>}
    </div></section>
  </>;
}

