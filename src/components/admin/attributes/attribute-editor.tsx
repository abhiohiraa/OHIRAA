"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { AdminFormField, AdminInput, AdminPageHeader, AdminSelect, AdminTextarea } from "../admin-ui";
import { attributeKey, effectiveAssignments, validateAttribute, type AttributeKind, type AttributeWorkspace, type ManagedAttribute } from "@/lib/admin/attributes/model";

export function AttributeEditor({ workspace, initial, copying = false }: { workspace: AttributeWorkspace; initial?: ManagedAttribute; copying?: boolean }) {
  const [draft, setDraft] = useState<ManagedAttribute>(() => initial ? structuredClone(initial) : {
    key: "", label: "", description: "", kind: "text", active: false, order: 0,
    detailVisible: true, values: [], assignments: [], usedBy: 0, source: "preview",
  });
  const [manual, setManual] = useState(Boolean(initial) && !copying);
  const [feedback, setFeedback] = useState<string[]>([]);
  const [validated, setValidated] = useState(false);
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) { event.preventDefault(); event.returnValue = ""; }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function update(patch: Partial<ManagedAttribute>) { setDraft(old => ({ ...old, ...patch })); setDirty(true); setFeedback([]); setValidated(false); }
  function move(index: number, offset: number) {
    const values = [...draft.values];
    const [item] = values.splice(index, 1);
    values.splice(index + offset, 0, item);
    update({ values });
  }
  function valueChange(index: number, patch: Partial<ManagedAttribute["values"][number]>) {
    update({ values: draft.values.map((v,i) => i === index ? { ...v, ...patch } : v) });
  }
  function toggleAssignment(category: AttributeWorkspace["categories"][number]["key"], subcategory: string) {
    const existing = draft.assignments.find(a => a.category === category && a.subcategory === subcategory);
    update({ assignments: existing ? draft.assignments.filter(a => a !== existing) : [...draft.assignments, {
      category, subcategory, required: false, filterEnabled: false, detailVisible: draft.detailVisible, order: draft.order,
    }] });
  }
  function assignmentChange(index: number, patch: Partial<ManagedAttribute["assignments"][number]>) {
    update({ assignments: draft.assignments.map((a,i) => i === index ? { ...a, ...patch } : a) });
  }
  function validate(event: FormEvent) {
    event.preventDefault();
    setFeedback(validateAttribute(draft, workspace.attributes, initial && !copying ? initial.key : undefined));
    setValidated(true);
  }
  return <>
    <AdminPageHeader title={copying ? "Duplicate attribute" : initial ? "Edit attribute preview" : "Add attribute"} description="Prepare attribute settings for review." icon="attributes" />
    <p className="adm-product-notice">Preview only · Changes are temporary and cannot be published.</p>
    <form className="adm-attribute-form" onSubmit={validate}>
      <section className="adm-panel"><div className="adm-panel-head"><h2>General information</h2></div>
        <div className="adm-editor-body">
          <AdminFormField label="Attribute name" htmlFor="attr-name"><AdminInput id="attr-name" value={draft.label} onChange={e => update({ label: e.target.value, ...(!manual ? { key: attributeKey(e.target.value) } : {}) })} /></AdminFormField>
          <AdminFormField label="Internal key" htmlFor="attr-key"><AdminInput id="attr-key" value={draft.key} disabled={Boolean(initial && !copying)} onChange={e => { setManual(true); update({ key: e.target.value }); }} /></AdminFormField>
          <AdminFormField label="Description" htmlFor="attr-description"><AdminTextarea id="attr-description" value={draft.description} onChange={e => update({ description: e.target.value })} /></AdminFormField>
          <div className="adm-field-grid">
            <AdminFormField label="Type" htmlFor="attr-kind"><AdminSelect id="attr-kind" value={draft.kind} onChange={e => update({ kind: e.target.value as AttributeKind })}>
              {["single","multiple","text","number","measurement","boolean"].map(k => <option key={k} value={k}>{k}</option>)}
            </AdminSelect></AdminFormField>
            <AdminFormField label="Display order" htmlFor="attr-order"><AdminInput id="attr-order" type="number" min="0" value={draft.order} onChange={e => update({ order: Number(e.target.value) })} /></AdminFormField>
          </div>
          {draft.kind === "measurement" && <AdminFormField label="Unit (existing business convention)" htmlFor="attr-unit"><AdminInput id="attr-unit" value={draft.unit ?? ""} onChange={e => update({ unit: e.target.value })} /></AdminFormField>}
          <label className="adm-check-label"><input type="checkbox" checked={draft.active} onChange={e => update({ active: e.target.checked })} /> Active in preview</label>
          <label className="adm-check-label"><input type="checkbox" checked={draft.detailVisible} onChange={e => update({ detailVisible: e.target.checked })} /> Show in product details</label>
        </div>
      </section>
      {(draft.kind === "single" || draft.kind === "multiple" || draft.values.length > 0) && <section className="adm-panel">
        <div className="adm-panel-head"><h2>Values</h2></div><div className="adm-editor-body">
          {draft.usedBy > 0 && <p className="adm-editor-note">This attribute is used by {draft.usedBy} local products. Existing value keys and removal are locked until individual usage is reconciled.</p>}
          {draft.values.map((v,i) => <div className="adm-editor-subrow" key={i}>
            <div className="adm-field-grid">
              <AdminFormField label="Label" htmlFor={`value-label-${i}`}><AdminInput id={`value-label-${i}`} value={v.label} onChange={e => valueChange(i,{ label: e.target.value })} /></AdminFormField>
              <AdminFormField label="Value key" htmlFor={`value-key-${i}`}><AdminInput id={`value-key-${i}`} value={v.value} disabled={draft.usedBy > 0} onChange={e => valueChange(i,{ value: e.target.value })} /></AdminFormField>
            </div>
            <label className="adm-check-label"><input type="checkbox" checked={v.active} onChange={e => valueChange(i,{ active: e.target.checked })} /> Active in preview</label>
            <div className="adm-row-actions"><button type="button" disabled={!i} onClick={() => move(i,-1)}>Move up</button><button type="button" disabled={i === draft.values.length-1} onClick={() => move(i,1)}>Move down</button>
              <button type="button" disabled={draft.usedBy > 0} onClick={() => { if (window.confirm("Remove this preview value?")) update({ values: draft.values.filter((_,n) => n !== i) }); }}>Remove</button></div>
          </div>)}
          <button type="button" className="adm-secondary-button" onClick={() => update({ values: [...draft.values, { value: "", label: "", active: true }] })}>Add value</button>
        </div></section>}
      <section className="adm-panel"><div className="adm-panel-head"><h2>Category assignments</h2></div><div className="adm-editor-body">
        {workspace.categories.map(c => <div className="adm-editor-subrow" key={c.key}>
          <label className="adm-check-label"><input type="checkbox" checked={draft.assignments.some(a => a.category === c.key && !a.subcategory)} onChange={() => toggleAssignment(c.key,"")} /> {c.label}</label>
          <details><summary>Subcategories</summary>{c.children.map(sub => {
            const effective = effectiveAssignments(draft,c.key,sub.key);
            return <label className="adm-check-label" key={sub.key}><input type="checkbox" checked={draft.assignments.some(a => a.category === c.key && a.subcategory === sub.key)} onChange={() => toggleAssignment(c.key,sub.key)} /> {sub.label}{effective.inherited ? " · inherited (check to override)" : ""}</label>;
          })}</details>
        </div>)}
        {draft.assignments.map((a,i) => <div className="adm-editor-subrow" key={`${a.category}/${a.subcategory}`}>
          <strong>{workspace.categories.find(c => c.key === a.category)?.label} {a.subcategory && `/ ${a.subcategory}`}</strong>
          {(["required","filterEnabled","detailVisible"] as const).map(key => <label key={key} className="adm-check-label"><input type="checkbox" checked={a[key]} onChange={e => assignmentChange(i,{ [key]: e.target.checked })} /> {key === "required" ? "Required" : key === "filterEnabled" ? "Storefront filter" : "Product detail visible"}</label>)}
          <AdminFormField label="Display order" htmlFor={`assignment-order-${i}`}><AdminInput id={`assignment-order-${i}`} type="number" min="0" value={a.order} onChange={e => assignmentChange(i,{ order: Number(e.target.value) })} /></AdminFormField>
        </div>)}
      </div></section>
      {feedback.length > 0 && <p role="alert" className="adm-product-notice">{feedback.join(" ")}</p>}
      {validated && !feedback.length && <p role="status" className="adm-product-notice">Preview is valid. No changes were saved.</p>}
      <div className="adm-row-actions"><button className="adm-button" type="submit">Validate preview</button><Link className="adm-secondary-button" href="/admin/attributes" onClick={e => { if (dirty && !window.confirm("Discard unsaved preview changes?")) e.preventDefault(); }}>Back to attributes</Link></div>
    </form>
  </>;
}

