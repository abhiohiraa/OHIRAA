"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import styles from "./welcome-offer-modal.module.css";

const offer = {
  eyebrow: "EXCLUSIVE WELCOME",
  title: "Your Welcome Gift",
  amount: "₹1,000 off",
  detail: "on your first luxury piece",
  image: "/assets/lookbook/collection/image-1.png",
  imageAlt: "OHIRAA model wearing fine diamond jewellery",
};

const SEEN_KEY = "ohiraa-welcome-offer-seen-v2";

export function WelcomeOfferModal() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [notice, setNotice] = useState("");
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const exitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(SEEN_KEY)) return;
    } catch {
      // Keep the welcome offer available when browser storage is disabled.
    }

    const showTimer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(SEEN_KEY, "true");
      } catch {
        // The offer still opens when browser storage is disabled.
      }
      setMounted(true);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setVisible(true);
        });
      });
    }, 1600);

    return () => {
      window.clearTimeout(showTimer);
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!mounted || !visible) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [mounted, visible]);

  if (!mounted) return null;

  function close() {
    setVisible(false);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setMounted(false);
      return;
    }
    if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    exitTimerRef.current = window.setTimeout(() => {
      setMounted(false);
    }, 420);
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
      className={`${styles.backdrop} ${visible ? styles.backdropOpen : ""}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <section
        className={`${styles.modal} ${visible ? styles.modalOpen : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-offer-title"
        aria-describedby="welcome-offer-note"
        onKeyDown={handleKeyDown}
      >
        <div className={styles.imagePanel}>
          <Image src={offer.image} alt={offer.imageAlt} fill sizes="(max-width: 700px) 100vw, 310px" priority />
        </div>

        <div className={styles.content}>
          <button ref={closeButtonRef} className={styles.close} type="button" onClick={close} aria-label="Close welcome offer">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>

          <p className={`${styles.eyebrow} ${styles.staggerOne}`}>{offer.eyebrow}</p>
          <h2 id="welcome-offer-title" className={styles.staggerTwo}>{offer.title}</h2>

          <div className={`${styles.gift} ${styles.staggerThree}`}>
            <span className={styles.giftIcon} aria-hidden="true">
              <svg viewBox="0 0 36 36" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round">
                <path d="M6 15h24v17H6zM4 11h28v5H4zM18 11v21M18 11c-7 0-9-2-8-5 1-3 6-2 8 5Zm0 0c7 0 9-2 8-5-1-3-6-2-8 5Z" />
              </svg>
            </span>
            <span className={styles.giftCopy}>
              <span>Sign up to unlock</span>
              <strong>{offer.amount}</strong>
              <span>{offer.detail}</span>
            </span>
          </div>

          <form className={`${styles.form} ${styles.staggerFour}`} onSubmit={handleSubmit}>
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
            <p id="welcome-offer-note" className={styles.note}>Preview only. Your details aren’t sent or saved.</p>
            {notice && <p className={styles.notice} role="status">{notice}</p>}
          </form>
        </div>
      </section>
    </div>
  );
}
