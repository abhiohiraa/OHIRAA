"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./product-pages.module.css";

export interface SelectOption {
  value: string;
  label: string;
}

/** Accessible custom dropdown styled with OHIRAA warm editorial tokens. */
export function ThemedSelect({
  id,
  labelId,
  ariaLabel,
  options,
  value,
  onChange,
  variant = "field",
}: {
  id: string;
  labelId?: string;
  ariaLabel?: string;
  options: SelectOption[];
  value: string;
  onChange: (nextValue: string) => void;
  variant?: "field" | "inline";
}) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(() =>
    Math.max(0, options.findIndex((option) => option.value === value)),
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();
  const activeOption = options.find((option) => option.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onFocusIn = (event: FocusEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [open]);

  const toggleMenu = () => {
    setOpen((prev) => {
      if (!prev) {
        const currentIndex = options.findIndex((option) => option.value === value);
        setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
      }
      return !prev;
    });
  };

  const selectAt = (index: number) => {
    const chosen = options[index];
    if (!chosen) return;
    onChange(chosen.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      if (!open) return;
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        const currentIndex = options.findIndex((option) => option.value === value);
        setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
        setOpen(true);
      } else {
        setHighlightedIndex((prev) => (prev + 1) % options.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        const currentIndex = options.findIndex((option) => option.value === value);
        setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
        setOpen(true);
      } else {
        setHighlightedIndex((prev) => (prev - 1 + options.length) % options.length);
      }
      return;
    }

    if (event.key === "Home" && open) {
      event.preventDefault();
      setHighlightedIndex(0);
      return;
    }

    if (event.key === "End" && open) {
      event.preventDefault();
      setHighlightedIndex(options.length - 1);
      return;
    }

    if ((event.key === "Enter" || event.key === " ") && open) {
      event.preventDefault();
      selectAt(highlightedIndex);
    }
  };

  const triggerLabelProps = labelId
    ? { "aria-labelledby": `${labelId} ${id}` }
    : { "aria-label": ariaLabel };
  const listboxLabelProps = labelId
    ? { "aria-labelledby": labelId }
    : { "aria-label": ariaLabel };

  return (
    <div
      ref={rootRef}
      className={`${styles.themedSelect} ${variant === "inline" ? styles.themedSelectInline : styles.themedSelectField}`}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={`${styles.themedSelectTrigger} ${open ? styles.themedSelectTriggerOpen : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        {...triggerLabelProps}
        onClick={toggleMenu}
      >
        <span>{activeOption?.label}</span>
        <svg
          className={`${styles.themedSelectChevron} ${open ? styles.themedSelectChevronOpen : ""}`}
          viewBox="0 0 24 24"
          width="15"
          height="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          {...listboxLabelProps}
          className={styles.themedSelectMenu}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isHighlighted = index === highlightedIndex;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                tabIndex={-1}
                className={`${styles.themedSelectOption} ${isSelected ? styles.themedSelectOptionSelected : ""} ${isHighlighted ? styles.themedSelectOptionActive : ""}`}
                onMouseEnter={() => setHighlightedIndex(index)}
                onClick={() => selectAt(index)}
              >
                <span>{option.label}</span>
                {isSelected && (
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
