"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import { Footer, Header } from "@/components/chrome";
import { ACCOUNT_NAV_ITEMS, type AccountNavKey } from "@/lib/account/config";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { AccountNavIcon } from "./account-icons";
import styles from "./account.module.css";

type BreadcrumbPart = { label: string; href?: string };

export function AccountShell({
  activeKey,
  customerName,
  isAuthenticated,
  isConfigured,
  breadcrumbs,
  children,
}: {
  activeKey: AccountNavKey;
  customerName?: string;
  isAuthenticated: boolean;
  isConfigured: boolean;
  breadcrumbs?: BreadcrumbPart[];
  children: ReactNode;
}) {
  void isConfigured;
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const activeItem = ACCOUNT_NAV_ITEMS.find((item) => item.key === activeKey);
  const trail: BreadcrumbPart[] = breadcrumbs ?? [
    { label: "Home", href: "/" },
    { label: "My Account", href: "/account" },
    ...(activeKey !== "overview" && activeItem ? [{ label: activeItem.label }] : []),
  ];

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
      router.push("/account/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.wrap}>
          <nav className={`${styles.breadcrumb} site-breadcrumb`} aria-label="Breadcrumb">
            {trail.map((part, index) => (
              <span key={`${part.label}-${index}`} style={{ display: "inline-flex", alignItems: "center", gap: "inherit" }}>
                {index > 0 && <span aria-hidden="true">›</span>}
                {part.href && index < trail.length - 1 ? (
                  <Link href={part.href}>{part.label}</Link>
                ) : (
                  <span aria-current={index === trail.length - 1 ? "page" : undefined}>{part.label}</span>
                )}
              </span>
            ))}
          </nav>

          {/* Mobile Collapsible Account Navigation */}
          <details className={styles.mobileNav}>
            <summary>
              <span>Account Menu · {activeItem?.label ?? "Overview"}</span>
            </summary>
            <nav className={styles.mobileNavList} aria-label="Account navigation">
              {ACCOUNT_NAV_ITEMS.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`${styles.navLink} ${activeKey === item.key ? styles.navLinkActive : ""}`}
                >
                  <AccountNavIcon name={item.key} />
                  <span>{item.label}</span>
                </Link>
              ))}
              {isAuthenticated && (
                <button
                  type="button"
                  className={styles.signOutBtn}
                  onClick={handleSignOut}
                  disabled={signingOut}
                >
                  <AccountNavIcon name="sign-out" />
                  <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
                </button>
              )}
            </nav>
          </details>

          <div className={styles.layout}>
            <aside className={styles.sidebar}>
              <p className={styles.sidebarEyebrow}>OHIRAA Account</p>
              <h2 className={styles.sidebarTitle}>{customerName || "My Account"}</h2>
              <nav aria-label="Account sections">
                <ul className={styles.navList}>
                  {ACCOUNT_NAV_ITEMS.map((item) => (
                    <li key={item.key}>
                      <Link
                        href={item.href}
                        className={`${styles.navLink} ${activeKey === item.key ? styles.navLinkActive : ""}`}
                        aria-current={activeKey === item.key ? "page" : undefined}
                      >
                        <AccountNavIcon name={item.key} />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className={styles.signOutWrap}>
                {isAuthenticated ? (
                  <button
                    type="button"
                    className={styles.signOutBtn}
                    onClick={handleSignOut}
                    disabled={signingOut}
                  >
                    <AccountNavIcon name="sign-out" />
                    <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
                  </button>
                ) : (
                  <Link href="/account/login" className={styles.navLink}>
                    <AccountNavIcon name="sign-out" />
                    <span>Sign In</span>
                  </Link>
                )}
              </div>
            </aside>

            <section className={styles.content}>
              {children}
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
