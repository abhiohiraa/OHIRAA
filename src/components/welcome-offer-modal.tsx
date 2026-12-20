"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import styles from "./welcome-offer-modal.module.css";

const offer = {
  eyebrow: "EXCLUSIVE FOR NEW MEMBERS",
  title: "Your Welcome Gift Awaits!",
  amount: "₹1000 off",
  detail: "your first luxury pick",
  image: "/assets/lookbook/collection/image-1.png",
  imageAlt: "OHIRAA model wearing fine diamond jewellery",
};

const SEEN_KEY = "ohiraa-welcome-offer-seen-v2";

export function WelcomeOfferModal() {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(SEEN_KEY)) return;
    } catch {
      // Keep the welcome offer available when browser storage is disabled.
    }

    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(SEEN_KEY, "true");
      } catch {
        // The offer still opens when browser storage is disabled.
      }
      setOpen(true);
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [open]);

  if (!open) return null;

  function close() {
    setOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = event.currentTarget.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("This sign-up preview isn’t connected yet. Your details haven’t been sent.");
  }

  return (
    <div
      className={styles.backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <section
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-offer-title"
        aria-describedby="welcome-offer-note"
        onKeyDown={handleKeyDown}
      >
        <div className={styles.imagePanel}>
          <Image src={offer.image} alt={offer.imageAlt} fill sizes="(max-width: 700px) 100vw, 52vw" priority />
        </div>

        <div className={styles.content}>
          <button ref={closeButtonRef} className={styles.close} type="button" onClick={close} aria-label="Close welcome offer">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>

          <p className={styles.eyebrow}>{offer.eyebrow}</p>
          <h2 id="welcome-offer-title">{offer.title}</h2>

          <div className={styles.gift}>
            <span className={styles.giftIcon} aria-hidden="true">
              <svg viewBox="0 0 36 36" width="29" height="29" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round">
                <path d="M6 15h24v17H6zM4 11h28v5H4zM18 11v21M18 11c-7 0-9-2-8-5 1-3 6-2 8 5Zm0 0c7 0 9-2 8-5-1-3-6-2-8 5Z" />
              </svg>
            </span>
            <span className={styles.giftCopy}>
              <span>Sign up and instantly unlock</span>
              <strong>{offer.amount}</strong>
              <span>{offer.detail}</span>
            </span>
          </div>

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.nameFields}>
              <label><span className="sr-only">First name</span><input name="firstName" autoComplete="given-name" placeholder="First name" required /></label>
              <label><span className="sr-only">Last name</span><input name="lastName" autoComplete="family-name" placeholder="Last name" required /></label>
            </div>
            <label className={styles.phoneField}>
              <span className={styles.countryCode} aria-label="India country code">+91</span>
              <span className={styles.phoneDivider} aria-hidden="true" />
              <span className="sr-only">10-digit mobile number</span>
              <input name="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile number" pattern="[0-9]{10}" maxLength={10} required />
            </label>
            <button className={styles.submit} type="submit">Claim My Gift</button>
            <p id="welcome-offer-note" className={styles.note}>Sign-up preview only. Your details aren’t sent or saved.</p>
            {notice && <p className={styles.notice} role="status">{notice}</p>}
          </form>
        </div>
      </section>
    </div>
  );
}
