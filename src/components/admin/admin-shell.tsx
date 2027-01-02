"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { adminNavigation, findAdminItem } from "@/lib/admin/navigation";
import { resolveAdminSubdomainRewrite, toAdminHref } from "@/lib/admin/domain";
import type { AdminClientSession } from "@/lib/admin/auth";
import { AdminIcon } from "./admin-icon";
import { AdminBrand } from "./admin-brand";

const groupIcons: Record<string, string> = {
  Overview: "dashboard",
  Commerce: "orders",
  Catalog: "folder",
  Website: "content",
  Management: "settings",
};

function roleLabel(role: AdminClientSession["role"]) {
  if (role === "owner") return "Owner";
  if (role === "manager") return "Manager";
  if (role === "editor") return "Editor";
  return "Setup preview";
}

export function AdminShell({
  children,
  session,
}: {
  children: ReactNode;
  session: AdminClientSession;
}) {
  const router = useRouter();
  const rawPathname = usePathname();
  const isSubdomain = session.isSubdomain;
  // Normalize subdomain URLs (e.g. /blogs, /products) back to canonical /admin/* for active-state lookup.
  const pathname = isSubdomain ? resolveAdminSubdomainRewrite(rawPathname) : rawPathname;

  const [collapsed, setCollapsed] = useState(false);
  const [hoverExpanded, setHoverExpanded] = useState(false);
  const [hoverSuppressed, setHoverSuppressed] = useState(false);
  const [sidebarPreferenceLoaded, setSidebarPreferenceLoaded] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [account, setAccount] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [groupOverrides, setGroupOverrides] = useState<Record<string, boolean>>({});

  const item = findAdminItem(pathname);
  const title =
    item?.label ??
    (pathname === "/admin/products/new"
      ? "Add product"
      : pathname === "/admin/orders/drafts"
        ? "Drafts"
        : pathname === "/admin/orders/drafts/new"
          ? "Create order"
      : pathname.startsWith("/admin/products/")
        ? "Edit product"
        : pathname === "/admin/stories/reels/new"
          ? "Add reel"
          : "Workspace");

  const activeGroupLabel = adminNavigation.find((group) =>
    group.items.some(
      (link) =>
        link.path === pathname ||
        (pathname.startsWith("/admin/orders/") && link.path === "/admin/orders") ||
        (pathname.startsWith("/admin/products/") && link.path === "/admin/products") ||
        (pathname.startsWith("/admin/stories/") && link.path === "/admin/stories"),
    ),
  )?.label;

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem("ohiraa-admin-sidebar-collapsed") === "true");
    } catch {
      // Keep the expanded sidebar if browser storage is unavailable.
    }
    setSidebarPreferenceLoaded(true);
  }, []);

  useEffect(() => {
    if (!sidebarPreferenceLoaded) return;
    try {
      window.localStorage.setItem("ohiraa-admin-sidebar-collapsed", String(collapsed));
    } catch {
      // The sidebar remains usable for this session without persistence.
    }
  }, [collapsed, sidebarPreferenceLoaded]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDrawer(false);
        setAccount(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function toggle() {
    if (window.matchMedia("(max-width: 900px)").matches) {
      setDrawer((value) => !value);
    } else {
      setCollapsed((value) => {
        const next = !value;
        setHoverExpanded(false);
        setHoverSuppressed(next);
        return next;
      });
    }
  }

  function handleSidebarMouseEnter() {
    if (!collapsed || hoverSuppressed) return;
    if (window.matchMedia("(max-width: 900px)").matches) return;
    setHoverExpanded(true);
  }

  function handleSidebarMouseLeave() {
    setHoverExpanded(false);
    setHoverSuppressed(false);
  }

  function isGroupOpen(label: string) {
    if (label in groupOverrides) return groupOverrides[label];
    return label === activeGroupLabel;
  }

  function toggleGroup(label: string) {
    if (collapsed && !hoverExpanded && !window.matchMedia("(max-width: 900px)").matches) {
      setCollapsed(false);
      setHoverExpanded(false);
      setHoverSuppressed(false);
      setGroupOverrides((prev) => ({ ...prev, [label]: true }));
      return;
    }
    const next = !isGroupOpen(label);
    setGroupOverrides((prev) => ({ ...prev, [label]: next }));
  }

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
      setAccount(false);
      router.push(toAdminHref("/admin/login", isSubdomain));
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  const dashboardHref = toAdminHref("/admin", isSubdomain);
  const loginHref = toAdminHref("/admin/login", isSubdomain);
  const isAuthenticated = session.mode === "authenticated";
  const badgeText = isAuthenticated ? roleLabel(session.role) : "Local setup";
  const accountLabel = isAuthenticated ? (session.email ?? "Staff account") : "Staff account";

  return (
    <div className={`adm-workspace${collapsed ? " adm-collapsed" : ""}${collapsed && hoverExpanded ? " adm-sidebar-hover" : ""}${drawer ? " adm-drawer-open" : ""}`}>
      {drawer && <button className="adm-scrim" aria-label="Close navigation" onClick={() => setDrawer(false)} />}
      <aside
        id="admin-navigation"
        className="adm-sidebar"
        aria-label="Admin navigation"
        onMouseEnter={handleSidebarMouseEnter}
        onMouseLeave={handleSidebarMouseLeave}
      >
        <div className="adm-sidebar-top">
          <AdminBrand isSubdomain={isSubdomain} />
          <button
            type="button"
            className="adm-sidebar-toggle"
            onClick={toggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="4" width="18" height="16" rx="3" />
              <path d="M9 4v16" />
            </svg>
          </button>
        </div>
        <button className="adm-mobile-close adm-icon-button" onClick={() => setDrawer(false)} aria-label="Close navigation">
          <AdminIcon name="close" />
        </button>
        <nav className="adm-nav">
          {adminNavigation.map((group) => {
            if (group.items.length === 1) {
              const link = group.items[0];
              const active = pathname === link.path;
              return (
                <div className="adm-nav-group" key={group.label}>
                  <Link
                    href={toAdminHref(link.path, isSubdomain)}
                    title={link.label}
                    aria-current={active ? "page" : undefined}
                    className={`adm-nav-link adm-nav-top${active ? " adm-active" : ""}`}
                    onClick={() => { setDrawer(false); setAccount(false); }}
                  >
                    <AdminIcon name={link.icon} /><span>{link.label}</span>
                  </Link>
                </div>
              );
            }
            const hasActiveChild = group.label === activeGroupLabel;
            const open = isGroupOpen(group.label);
            const groupId = `adm-group-${group.label.toLowerCase()}`;
            return (
              <div className={`adm-nav-group${open ? " adm-group-open" : ""}`} key={group.label}>
                <button
                  type="button"
                  className={`adm-nav-group-toggle${hasActiveChild ? " adm-group-active" : ""}`}
                  aria-expanded={open}
                  aria-controls={groupId}
                  title={group.label}
                  onClick={() => toggleGroup(group.label)}
                >
                  <AdminIcon name={groupIcons[group.label] ?? "folder"} />
                  <span>{group.label}</span>
                  <AdminIcon name="down" className="adm-group-caret" />
                </button>
                <div className="adm-nav-sub-wrap" id={groupId}>
                  <div className="adm-nav-sub">
                    {group.items.map((link) => {
                      const active =
                        pathname === link.path ||
                        (pathname.startsWith("/admin/products/") && link.path === "/admin/products") ||
                        (pathname.startsWith("/admin/stories/") && link.path === "/admin/stories");
                      return (
                        <Fragment key={link.path}>
                          <Link
                            href={toAdminHref(link.path, isSubdomain)}
                            title={link.label}
                            aria-current={active ? "page" : undefined}
                            className={`adm-nav-sublink${active ? " adm-sub-active" : ""}`}
                            onClick={() => { setDrawer(false); setAccount(false); }}
                          >
                            <AdminIcon name={link.icon} className="adm-nav-subicon" />
                            <span>{link.label}</span>
                            {active && <span className="adm-nav-dot" aria-hidden="true" />}
                          </Link>
                          {link.path === "/admin/orders" && <Link
                            href={toAdminHref("/admin/orders/drafts", isSubdomain)}
                            title="Drafts"
                            aria-current={pathname.startsWith("/admin/orders/drafts") ? "page" : undefined}
                            className={`adm-nav-sublink adm-nav-orders-draft${pathname.startsWith("/admin/orders/drafts") ? " adm-sub-active" : ""}`}
                            onClick={() => { setDrawer(false); setAccount(false); }}
                          >
                            <AdminIcon name="orders" className="adm-nav-subicon" />
                            <span>Drafts</span>
                            {pathname.startsWith("/admin/orders/drafts") && <span className="adm-nav-dot" aria-hidden="true" />}
                          </Link>}
                        </Fragment>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </nav>
        <div className="adm-sidebar-profile">
          <span className="adm-avatar"><AdminIcon name="user" /></span>
          <span className="adm-profile-text">
            <strong>{isAuthenticated ? roleLabel(session.role) : "Staff workspace"}</strong>
            <small>{isAuthenticated ? (session.email ?? "Signed in") : "Migration pending"}</small>
          </span>
        </div>
      </aside>
      <div className="adm-main">
        <header className="adm-header">
          <nav className="adm-crumb" aria-label="Breadcrumb">
            <Link href={dashboardHref}>Workspace</Link>
            <AdminIcon name="chevron" />
            <span aria-current="page">{title}</span>
          </nav>
          <span className="adm-badge">{badgeText}</span>
          <div className="adm-account">
            <button className="adm-account-button" aria-expanded={account} onClick={() => setAccount((value) => !value)}>
              <span className="adm-avatar"><AdminIcon name="user" /></span>
              <span>{accountLabel}</span>
              <AdminIcon name="down" />
            </button>
            {account && (
              <div className="adm-account-menu">
                {isAuthenticated ? (
                  <>
                    <span style={{ fontSize: 12, opacity: 0.72, padding: "4px 8px" }}>
                      Role: {roleLabel(session.role)}
                    </span>
                    <button
                      type="button"
                      className="adm-link-btn"
                      style={{ textAlign: "left", padding: "6px 8px" }}
                      disabled={signingOut}
                      onClick={() => void handleSignOut()}
                    >
                      {signingOut ? "Signing out…" : "Sign out"}
                    </button>
                  </>
                ) : (
                  <Link href={loginHref} onClick={() => setAccount(false)}>Open login</Link>
                )}
              </div>
            )}
          </div>
        </header>
        <main className="adm-content">{children}</main>
      </div>
    </div>
  );
}
