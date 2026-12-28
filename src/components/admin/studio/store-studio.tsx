"use client";
import { useState } from "react";
import { AdminEmptyState, AdminFormField, AdminInput, AdminPageHeader, AdminSelect, AdminStatusBadge } from "../admin-ui";

type Entry = { id: string; label: string; target: string; enabled: boolean };
export function NavigationStudio({ links, initial }: { links: { label: string; target: string }[]; initial: { label: string; target: string }[] }) {
  const [entries,setEntries] = useState<Entry[]>(initial.map((l,i) => ({ ...l,id:String(i),enabled:true })));
  const [target,setTarget] = useState("");
  const [message,setMessage] = useState("");
  function move(index: number, offset: number) {
    setEntries(old => { const next = [...old]; const [item] = next.splice(index,1); next.splice(index+offset,0,item); return next; });
  }
  return <>
    <AdminPageHeader title="Navigation" description="Review and arrange existing storefront links." icon="attributes" />
    <p className="adm-product-notice">Local navigation preview · Changes do not update the storefront menus.</p>
    <section className="adm-panel"><div className="adm-panel-head"><h2>Link list preview</h2></div><div className="adm-editor-body">
      <AdminFormField label="Add an existing page" htmlFor="nav-target"><AdminSelect id="nav-target" value={target} onChange={e => setTarget(e.target.value)}>
        <option value="">Choose page</option>{links.filter(l => !entries.some(e => e.target === l.target)).map(l => <option key={l.target} value={l.target}>{l.label} · {l.target}</option>)}
      </AdminSelect></AdminFormField>
      <button className="adm-secondary-button" disabled={!target} onClick={() => {
        const link = links.find(l => l.target === target);
        if (link) setEntries(old => [...old,{ ...link,id:crypto.randomUUID(),enabled:true }]);
        setTarget(""); setMessage("Link added to preview.");
      }}>Add link</button>
      {entries.map((entry,i) => <div className="adm-editor-subrow" key={entry.id}>
        <AdminFormField label="Link label" htmlFor={`nav-label-${entry.id}`}><AdminInput id={`nav-label-${entry.id}`} value={entry.label} onChange={e => setEntries(old => old.map(x => x.id === entry.id ? { ...x,label:e.target.value } : x))} /></AdminFormField>
        <span>{entry.target}</span><label className="adm-check-label"><input type="checkbox" checked={entry.enabled} onChange={e => setEntries(old => old.map(x => x.id === entry.id ? { ...x,enabled:e.target.checked } : x))} /> Include in preview</label>
        <div className="adm-row-actions"><button disabled={!i} onClick={() => move(i,-1)}>Up</button><button disabled={i === entries.length-1} onClick={() => move(i,1)}>Down</button>
          <button onClick={() => { if (window.confirm("Remove this link from the preview?")) setEntries(old => old.filter(x => x.id !== entry.id)); }}>Remove</button></div>
      </div>)}
      {message && <p role="status">{message}</p>}
    </div></section>
    <section className="adm-panel adm-studio-detail"><div className="adm-panel-head"><h2>Enabled links</h2></div><div className="adm-editor-body">
      {entries.filter(e => e.enabled).map(e => <span key={e.id}>{e.label} · {e.target}</span>)}
    </div></section>
  </>;
}

type Redirect = { id: string; from: string; to: string; permanent: boolean };
export function RedirectStudio() {
  const [rows,setRows] = useState<Redirect[]>([]);
  const [from,setFrom] = useState("");
  const [to,setTo] = useState("");
  const [permanent,setPermanent] = useState(true);
  const [message,setMessage] = useState("");
  function add() {
    const localPath = (v: string) => /^\/[a-z0-9][a-z0-9\/-]*$/.test(v) && !v.includes("//");
    if (!localPath(from) || !localPath(to) || from === to || rows.some(r => r.from === from)) { setMessage("Enter distinct local paths with a unique source."); return; }
    const visited = new Set([from]); let next = to;
    while (true) {
      if (visited.has(next)) { setMessage("These preview redirects would form a loop."); return; }
      visited.add(next);
      const row = rows.find(r => r.from === next);
      if (!row) break;
      next = row.to;
    }
    setRows(old => [...old,{ id:crypto.randomUUID(),from,to,permanent }]); setFrom(""); setTo(""); setMessage("Redirect added to preview only.");
  }
  return <>
    <AdminPageHeader title="Redirects" description="Prepare URL redirects for review." icon="link" />
    <p className="adm-product-notice">Local preview · No redirect rules are applied to the storefront.</p>
    <section className="adm-panel"><div className="adm-panel-head"><h2>New redirect</h2></div><div className="adm-editor-body">
      <AdminFormField label="Source path" htmlFor="redirect-from"><AdminInput id="redirect-from" value={from} onChange={e => setFrom(e.target.value)} placeholder="/old-path" /></AdminFormField>
      <AdminFormField label="Destination path" htmlFor="redirect-to"><AdminInput id="redirect-to" value={to} onChange={e => setTo(e.target.value)} placeholder="/new-path" /></AdminFormField>
      <AdminFormField label="Type" htmlFor="redirect-type"><AdminSelect id="redirect-type" value={permanent ? "permanent" : "temporary"} onChange={e => setPermanent(e.target.value === "permanent")}><option value="permanent">Permanent</option><option value="temporary">Temporary</option></AdminSelect></AdminFormField>
      <button className="adm-button" onClick={add}>Add to preview</button>{message && <p role="status">{message}</p>}
    </div></section>
    <section className="adm-panel adm-studio-detail"><div className="adm-panel-head"><h2>Preview redirects</h2></div>
      {!rows.length ? <AdminEmptyState title="No preview redirects" description="Add a source and destination to prepare a rule." /> : <div className="adm-editor-body">{rows.map(r => <div className="adm-editor-subrow" key={r.id}><span>{r.from} → {r.to}</span><AdminStatusBadge>{r.permanent ? "Permanent" : "Temporary"}</AdminStatusBadge><button className="adm-secondary-button" onClick={() => setRows(old => old.filter(x => x.id !== r.id))}>Remove preview</button></div>)}</div>}
    </section>
  </>;
}

export function SettingsStudio() {
  const [name,setName] = useState("OHIRAA");
  const [url,setUrl] = useState("https://ohiraa.com");
  const [message,setMessage] = useState("");
  return <>
    <AdminPageHeader title="Settings" description="Review the store details used by the storefront." icon="settings" />
    <p className="adm-product-notice">Local settings preview · Changes do not update store configuration.</p>
    <section className="adm-panel"><div className="adm-panel-head"><h2>Store details</h2></div><div className="adm-editor-body">
      <AdminFormField label="Store name" htmlFor="store-name"><AdminInput id="store-name" value={name} onChange={e => { setName(e.target.value); setMessage(""); }} /></AdminFormField>
      <AdminFormField label="Store URL" htmlFor="store-url"><AdminInput id="store-url" value={url} onChange={e => { setUrl(e.target.value); setMessage(""); }} /></AdminFormField>
      <p>Catalog display currency · USD</p><p className="adm-editor-note">Shipping, tax, payment and notification settings are not connected.</p>
      <button className="adm-button" onClick={() => { if (!name.trim() || !/^https?:\/\/[^\s/]+/.test(url)) { setMessage("Enter a name and valid store URL."); return; } setMessage("Store details validated for this preview only."); }}>Validate preview</button>
      {message && <p role="status">{message}</p>}
    </div></section>
  </>;
}
