"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { collectionLabels } from "@/lib/collection-catalogs";
import { subcategoryCatalogCategories } from "@/lib/subcategory-routes";
import { formatUsd } from "@/lib/currency";
import type { AdminProduct } from "@/lib/admin/services/products";
import type { AdminBackendStatus } from "@/lib/admin/services/supabase-products";
import {
  AdminDataTable,
  AdminEmptyState,
  AdminInput,
  AdminLinkButton,
  AdminPageHeader,
  AdminPagination,
  AdminSelect,
  AdminStatusBadge,
} from "../admin-ui";
import { AdminIcon } from "../admin-icon";

export function ProductList({
  products,
  backendStatus,
}: {
  products: AdminProduct[];
  backendStatus?: AdminBackendStatus;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("updated");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const canWrite = Boolean(backendStatus?.configured && backendStatus.schemaReady && backendStatus.isAdmin);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products
      .filter(
        (p) =>
          (!query || [p.title, p.slug, p.sku].some((v) => v.toLowerCase().includes(query))) &&
          (status === "all" || (p.status ?? "local") === status) &&
          (category === "all" || p.category === category),
      )
      .sort((a, b) => {
        if (sort === "price-asc") return Number(a.price) - Number(b.price);
        if (sort === "price-desc") return Number(b.price) - Number(a.price);
        if (sort === "updated") {
          return (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "") || a.title.localeCompare(b.title);
        }
        return a.title.localeCompare(b.title);
      });
  }, [products, search, status, category, sort]);

  const pageSize = 10;
  const total = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, total);
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize);
  const allChecked = visible.length > 0 && visible.every((p) => selected.includes(p.id));

  function toggle(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]));
  }

  function togglePage() {
    setSelected((prev) =>
      allChecked
        ? prev.filter((id) => !visible.some((p) => p.id === id))
        : [...new Set([...prev, ...visible.map((p) => p.id)])],
    );
  }

  async function archiveProduct(id: string, title: string) {
    if (!canWrite) return;
    if (!window.confirm(`Archive "${title}"? It will be hidden from the public storefront.`)) return;
    setBusyId(id);
    setMessage("");
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "archive" }),
      });
      const data = await res.json();
      if (!res.ok) setMessage(data.error || "Unable to archive product.");
      else {
        setMessage(`Archived "${title}".`);
        router.refresh();
      }
    } catch {
      setMessage("Network error while archiving product.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Products"
        description="Manage your OHIRAA fine jewellery catalog."
        icon="products"
        action={
          <AdminLinkButton href="/admin/products/new">
            <AdminIcon name="plus" /> Add product
          </AdminLinkButton>
        }
      />

      {backendStatus && !canWrite && (
        <div className="adm-product-notice" role="status">
          <strong>{!backendStatus.schemaReady ? "Database migration pending" : "Staff access required"}</strong>
          <span>
            {" "}{backendStatus.message}{" "}
            {backendStatus.schemaReady && !backendStatus.authenticated && (
              <Link href="/admin/login" className="adm-text-link">Sign in →</Link>
            )}
          </span>
        </div>
      )}

      {message && <div className="adm-success-banner" role="status">{message}</div>}

      <section className="adm-panel adm-product-panel">
        <div className="adm-product-toolbar">
          <label className="adm-product-search">
            <AdminIcon name="search" />
            <span className="adm-sr-only">Search products</span>
            <AdminInput
              type="search"
              placeholder="Search title, slug or SKU"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </label>
          <label>
            <span className="adm-sr-only">Filter by status</span>
            <AdminSelect value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
              <option value="local">Local catalog</option>
            </AdminSelect>
          </label>
          <label>
            <span className="adm-sr-only">Filter by category</span>
            <AdminSelect value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
              <option value="all">All categories</option>
              {Object.entries(collectionLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </AdminSelect>
          </label>
          <label>
            <span className="adm-sr-only">Sort products</span>
            <AdminSelect value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
              <option value="updated">Recently updated</option>
              <option value="title">Title A–Z</option>
              <option value="price-asc">Price low to high</option>
              <option value="price-desc">Price high to low</option>
            </AdminSelect>
          </label>
        </div>

        {selected.length > 0 && (
          <div className="adm-product-selection">
            <span>{selected.length} selected</span>
            <button type="button" onClick={() => setSelected([])}>Clear selection</button>
          </div>
        )}

        {visible.length ? (
          <AdminDataTable
            headings={[
              <input key="select" type="checkbox" aria-label="Select page" checked={allChecked} onChange={togglePage} />,
              "Product",
              "Status",
              "Category",
              "Price",
              "Inventory",
              "Variants",
              "SKU",
              "Updated",
              "Actions",
            ]}
          >
            {visible.map((p) => (
              <tr key={p.id}>
                <td>
                  <input
                    type="checkbox"
                    aria-label={`Select ${p.title}`}
                    checked={selected.includes(p.id)}
                    onChange={() => toggle(p.id)}
                  />
                </td>
                <td>
                  <div className="adm-product-cell">
                    {p.media[0] && (
                      <Image src={p.media[0].path} alt="" width={48} height={48} unoptimized />
                    )}
                    <div>
                      <Link href={`/admin/products/${encodeURIComponent(p.id)}`}>{p.title}</Link>
                      {p.source === "supabase" && <small className="adm-cell-sub">Database</small>}
                    </div>
                  </div>
                </td>
                <td data-label="Status">
                  <AdminStatusBadge>
                    {p.status === "active"
                      ? "Active"
                      : p.status === "draft"
                        ? "Draft"
                        : p.status === "archived"
                          ? "Archived"
                          : "Catalog"}
                  </AdminStatusBadge>
                </td>
                <td data-label="Category">
                  {p.category ? collectionLabels[p.category] : "—"}
                  {p.category && p.subcategory ? (
                    <small className="adm-cell-sub">
                      {subcategoryCatalogCategories[p.category]?.[p.subcategory] ?? p.subcategory}
                    </small>
                  ) : null}
                </td>
                <td data-label="Price">{p.price ? formatUsd(Number(p.price)) : "—"}</td>
                <td data-label="Inventory">{p.inventory === null ? "—" : p.inventory}</td>
                <td data-label="Variants">{p.variants.length || "—"}</td>
                <td data-label="SKU">{p.sku || "—"}</td>
                <td data-label="Updated">
                  {p.updatedAt ? new Date(p.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}
                </td>
                <td>
                  <div className="adm-row-actions">
                    <Link href={`/admin/products/${encodeURIComponent(p.id)}`}>Edit</Link>
                    <Link href={`/admin/products/${encodeURIComponent(p.id)}?duplicate=1`}>Duplicate</Link>
                    {p.source === "supabase" && canWrite && p.status !== "archived" && (
                      <button
                        type="button"
                        disabled={busyId === p.id}
                        onClick={() => void archiveProduct(p.id, p.title)}
                      >
                        {busyId === p.id ? "…" : "Archive"}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </AdminDataTable>
        ) : (
          <AdminEmptyState
            title="No matching products"
            description="Adjust your search or filters, or add a new product."
            icon="search"
          />
        )}

        <div className="adm-product-footer">
          <span>{filtered.length} product(s)</span>
          <AdminPagination page={current} total={total} onChange={setPage} />
        </div>
      </section>
    </>
  );
}
