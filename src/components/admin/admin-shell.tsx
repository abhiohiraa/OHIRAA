"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { adminNavigation, findAdminItem } from "@/lib/admin/navigation";
import { AdminIcon } from "./admin-icon";
import { AdminBrand } from "./admin-brand";

const groupIcons: Record<string, string> = {
  Overview: "dashboard",
  Commerce: "orders",
  Catalog: "folder",
  Website: "content",
  Management: "settings",
};

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [account, setAccount] = useState(false);
  const [groupOverrides, setGroupOverrides] = useState<Record<string, boolean>>({});
  const item = findAdminItem(pathname);
  const title = item?.label ?? (pathname === "/admin/products/new" ? "Add product" : pathname.startsWith("/admin/products/") ? "Edit product" : "Workspace");
  const activeGroupLabel = adminNavigation.find(group =>
    group.items.some(link => link.path === pathname || (pathname.startsWith("/admin/products/") && link.path === "/admin/products"))
  )?.label;
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") { setDrawer(false); setAccount(false); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  function toggle() {
    if (window.matchMedia("(max-width: 900px)").matches) setDrawer(value => !value);
    else setCollapsed(value => !value);
  }
  function isGroupOpen(label: string) {
    if (label in groupOverrides) return groupOverrides[label];
    return label === activeGroupLabel;
  }
  function toggleGroup(label: string) {
    if (collapsed && !window.matchMedia("(max-width: 900px)").matches) {
      setCollapsed(false);
      setGroupOverrides(prev => ({ ...prev, [label]: true }));
      return;
    }
    const next = !isGroupOpen(label);
    setGroupOverrides(prev => ({ ...prev, [label]: next }));
  }
  return <div className={`adm-workspace${collapsed ? " adm-collapsed" : ""}${drawer ? " adm-drawer-open" : ""}`}>
    {drawer && <button className="adm-scrim" aria-label="Close navigation" onClick={() => setDrawer(false)} />}
    <aside className="adm-sidebar" aria-label="Admin navigation">
      <AdminBrand />
      <button className="adm-mobile-close adm-icon-button" onClick={() => setDrawer(false)} aria-label="Close navigation"><AdminIcon name="close" /></button>
      <nav className="adm-nav">
        {adminNavigation.map(group => {
          if (group.items.length === 1) {
            const link = group.items[0];
            const active = pathname === link.path;
            return <div className="adm-nav-group" key={group.label}>
              <Link href={link.path} title={link.label}
                aria-current={active ? "page" : undefined}
                className={`adm-nav-link adm-nav-top${active ? " adm-active" : ""}`}
                onClick={() => { setDrawer(false); setAccount(false); }}>
                <AdminIcon name={link.icon} /><span>{link.label}</span>
              </Link>
            </div>;
          }
          const hasActiveChild = group.label === activeGroupLabel;
          const open = isGroupOpen(group.label);
          const groupId = `adm-group-${group.label.toLowerCase()}`;
          return <div className={`adm-nav-group${open ? " adm-group-open" : ""}`} key={group.label}>
            <button type="button"
              className={`adm-nav-group-toggle${hasActiveChild ? " adm-group-active" : ""}`}
              aria-expanded={open}
              aria-controls={groupId}
              title={group.label}
              onClick={() => toggleGroup(group.label)}>
              <AdminIcon name={groupIcons[group.label] ?? "folder"} />
              <span>{group.label}</span>
              <AdminIcon name="down" className="adm-group-caret" />
            </button>
            <div className="adm-nav-sub-wrap" id={groupId}>
              <div className="adm-nav-sub">
                {group.items.map(link => {
                  const active = pathname === link.path || (pathname.startsWith("/admin/products/") && link.path === "/admin/products");
                  return <Link key={link.path} href={link.path} title={link.label}
                    aria-current={active ? "page" : undefined}
                    className={`adm-nav-sublink${active ? " adm-sub-active" : ""}`}
                    onClick={() => { setDrawer(false); setAccount(false); }}>
                    <AdminIcon name={link.icon} className="adm-nav-subicon" />
                    <span>{link.label}</span>
                    {active && <span className="adm-nav-dot" aria-hidden="true" />}
                  </Link>;
                })}
              </div>
            </div>
          </div>;
        })}
      </nav>
      <div className="adm-sidebar-profile"><span className="adm-avatar"><AdminIcon name="user" /></span><span className="adm-profile-text"><strong>Staff workspace</strong><small>Session unavailable</small></span></div>
    </aside>
    <div className="adm-main">
      <header className="adm-header">
        <button className="adm-icon-button" onClick={toggle} aria-label="Toggle sidebar"><AdminIcon name="menu" /></button>
        <nav className="adm-crumb" aria-label="Breadcrumb"><Link href="/admin">Workspace</Link><AdminIcon name="chevron" /><span aria-current="page">{title}</span></nav>
        <span className="adm-badge">Disconnected preview</span>
        <div className="adm-account">
          <button className="adm-account-button" aria-expanded={account} onClick={() => setAccount(value => !value)}><span className="adm-avatar"><AdminIcon name="user" /></span><span>Staff account</span><AdminIcon name="down" /></button>
          {account && <div className="adm-account-menu"><Link href="/admin/login" onClick={() => setAccount(false)}>Open login</Link><span>Logout unavailable</span></div>}
        </div>
      </header>
      <main className="adm-content">{children}</main>
    </div>
  </div>;
}

