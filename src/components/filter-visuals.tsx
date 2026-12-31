"use client";

import { useState } from "react";
import { formatCurrencyExact, type PriceRangeValue } from "@/lib/filter-config";
import styles from "./product-pages.module.css";

export function DiamondShapeIcon({ shape }: { shape: string }) {
  const s = shape.toLowerCase();
  const common = {
    viewBox: "0 0 32 32",
    width: 28,
    height: 28,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.15,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (s) {
    case "round":
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" />
          <polygon points="16,9 21,11 23,16 21,21 16,23 11,21 9,16 11,11" />
          <path d="M16 5v4M23.8 8.2L21 11M27 16h-4M23.8 23.8L21 21M16 27v-4M8.2 23.8L11 21M5 16h4M8.2 8.2L11 11" />
        </svg>
      );
    case "oval":
      return (
        <svg {...common}>
          <ellipse cx="16" cy="16" rx="8.5" ry="12" />
          <ellipse cx="16" cy="16" rx="4.5" ry="7" />
          <path d="M16 4v5M16 23v5M7.5 16h4M20.5 16h4M10.2 8.5l2.7 2.8M21.8 8.5l-2.7 2.8M10.2 23.5l2.7-2.8M21.8 23.5l-2.7-2.8" />
        </svg>
      );
    case "pear":
      return (
        <svg {...common}>
          <path d="M16 4C20.8 10.2 24.5 14.8 24.5 19.3C24.5 24 20.7 27.5 16 27.5C11.3 27.5 7.5 24 7.5 19.3C7.5 14.8 11.2 10.2 16 4Z" />
          <path d="M16 9.5C18.7 13.5 20.4 16.2 20.4 19C20.4 21.5 18.4 23.3 16 23.3C13.6 23.3 11.6 21.5 11.6 19C11.6 16.2 13.3 13.5 16 9.5Z" />
          <path d="M16 4v5.5M16 23.3v4.2M7.6 19h4M20.4 19h4" />
        </svg>
      );
    case "princess":
      return (
        <svg {...common}>
          <rect x="6" y="6" width="20" height="20" />
          <rect x="10.5" y="10.5" width="11" height="11" />
          <path d="M6 6l4.5 4.5M26 6l-4.5 4.5M26 26l-4.5-4.5M6 26l4.5-4.5M16 6l5.5 10L16 26L10.5 16Z" />
        </svg>
      );
    case "emerald":
      return (
        <svg {...common}>
          <polygon points="11,5 21,5 24,8 24,24 21,27 11,27 8,24 8,8" />
          <polygon points="12.5,9 19.5,9 20.8,10.3 20.8,21.7 19.5,23 12.5,23 11.2,21.7 11.2,10.3" />
          <path d="M11 5l1.5 4M21 5l-1.5 4M24 8l-3.2 2.3M24 24l-3.2-2.3M21 27l-1.5-4M11 27l1.5-4M8 24l3.2-2.3M8 8l3.2 2.3" />
        </svg>
      );
    case "radiant":
      return (
        <svg {...common}>
          <polygon points="10.5,5 21.5,5 24.5,8 24.5,24 21.5,27 10.5,27 7.5,24 7.5,8" />
          <rect x="11.5" y="9.5" width="9" height="13" />
          <path d="M7.5 8l4 1.5M24.5 8l-4 1.5M24.5 24l-4-1.5M7.5 24l4-1.5M16 5v4.5M16 22.5V27M11.5 9.5l9 13M20.5 9.5l-9 13" />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path d="M16 26.8C16 26.8 5.5 20.2 5.5 12.4C5.5 8.8 8.3 6 11.8 6C13.9 6 15.2 7.1 16 8.5C16.8 7.1 18.1 6 20.2 6C23.7 6 26.5 8.8 26.5 12.4C26.5 20.2 16 26.8 16 26.8Z" />
          <path d="M16 22C16 22 9.6 17.8 9.6 12.9C9.6 11.2 10.9 9.8 12.6 9.8C14 9.8 15.3 10.7 16 12C16.7 10.7 18 9.8 19.4 9.8C21.1 9.8 22.4 11.2 22.4 12.9C22.4 17.8 16 22 16 22Z" />
          <path d="M16 8.5V12M16 22v4.8" />
        </svg>
      );
    case "marquise":
      return (
        <svg {...common}>
          <path d="M16 3.5C21.8 9 23.2 13 23.2 16C23.2 19 21.8 23 16 28.5C10.2 23 8.8 19 8.8 16C8.8 13 10.2 9 16 3.5Z" />
          <path d="M16 9.2C18.7 12 19.5 14.3 19.5 16C19.5 17.7 18.7 20 16 22.8C13.3 20 12.5 17.7 12.5 16C12.5 14.3 13.3 12 16 9.2Z" />
          <path d="M16 3.5v5.7M16 22.8v5.7M8.8 16h3.7M19.5 16h3.7" />
        </svg>
      );
    case "cushion":
      return (
        <svg {...common}>
          <rect x="6" y="6" width="20" height="20" rx="6" />
          <polygon points="16,10 21,11.8 22,16 21,20.2 16,22 11,20.2 10,16 11,11.8" />
          <path d="M16 6v4M16 22v4M6 16h4M22 16h4M8.5 8.5l2.5 3.3M23.5 8.5L21 11.8M23.5 23.5L21 20.2M8.5 23.5l2.5-3.3" />
        </svg>
      );
    case "baguette":
    default:
      return (
        <svg {...common}>
          <rect x="10.5" y="5" width="11" height="22" />
          <rect x="13" y="8.5" width="6" height="15" />
          <path d="M10.5 5l2.5 3.5M21.5 5L19 8.5M21.5 27L19 23.5M10.5 27l2.5-3.5" />
        </svg>
      );
  }
}

const GEMSTONE_PALETTE: Record<string, { light: string; mid: string; deep: string; stroke: string }> = {
  sapphire: { light: "#6f9be6", mid: "#1d4ea6", deep: "#0d2661", stroke: "#173c85" },
  ruby: { light: "#f06a7c", mid: "#b81434", deep: "#6e061d", stroke: "#8a0c27" },
  emerald: { light: "#62d49d", mid: "#0f8a57", deep: "#064c30", stroke: "#0b6e44" },
  amethyst: { light: "#c99cf2", mid: "#7e46b8", deep: "#471e75", stroke: "#633296" },
  aquamarine: { light: "#b8f2f5", mid: "#4ec0cc", deep: "#1c7b88", stroke: "#2b9aa8" },
  morganite: { light: "#fce0d9", mid: "#e8a298", deep: "#b86b66", stroke: "#c97d76" },
  tanzanite: { light: "#9fa8f5", mid: "#474ec9", deep: "#252473", stroke: "#38389e" },
  topaz: { light: "#ffe69e", mid: "#e09f2d", deep: "#995c09", stroke: "#bd7a12" },
  garnet: { light: "#d15666", mid: "#7f1423", deep: "#450610", stroke: "#610b18" },
  peridot: { light: "#dff088", mid: "#8ab827", deep: "#4d700b", stroke: "#699116" },
};

export function GemstoneIcon({ gem }: { gem: string }) {
  const key = gem.toLowerCase();
  const palette = GEMSTONE_PALETTE[key] ?? {
    light: "#ebe5df",
    mid: "#9e938a",
    deep: "#59514b",
    stroke: "#736860",
  };
  const gradId = `ohiraa-gem-${key}`;

  return (
    <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.light} />
          <stop offset="52%" stopColor={palette.mid} />
          <stop offset="100%" stopColor={palette.deep} />
        </linearGradient>
      </defs>
      <polygon
        points="16,3.5 25.5,11 25.5,21 16,28.5 6.5,21 6.5,11"
        fill={`url(#${gradId})`}
        stroke={palette.stroke}
        strokeWidth="0.9"
      />
      <polygon
        points="16,8.5 21,12.8 21,19.2 16,23.5 11,19.2 11,12.8"
        fill={palette.light}
        fillOpacity="0.28"
        stroke="#ffffff"
        strokeOpacity="0.55"
        strokeWidth="0.7"
      />
      <path
        d="M16 3.5v5M25.5 11L21 12.8M25.5 21L21 19.2M16 28.5v-5M6.5 21L11 19.2M6.5 11L11 12.8"
        stroke="#ffffff"
        strokeOpacity="0.45"
        strokeWidth="0.65"
      />
      <polygon points="11,12.8 16,8.5 16,13.2" fill="#ffffff" fillOpacity="0.32" />
    </svg>
  );
}

type PriceRangeSliderProps = {
  bounds: PriceRangeValue;
  value: PriceRangeValue;
  onChange: (next: PriceRangeValue) => void;
};

function parseInputPrice(raw: string): number | null {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return null;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export function PriceRangeSlider({ bounds, value, onChange }: PriceRangeSliderProps) {
  const [draftText, setDraftText] = useState("");
  const [editingField, setEditingField] = useState<"min" | "max" | null>(null);

  const minDisplay = editingField === "min" ? draftText : formatCurrencyExact(value.min);
  const maxDisplay = editingField === "max" ? draftText : formatCurrencyExact(value.max);

  const span = Math.max(1, bounds.max - bounds.min);
  const leftPct = Math.max(0, Math.min(100, ((value.min - bounds.min) / span) * 100));
  const rightPct = Math.max(0, Math.min(100, ((value.max - bounds.min) / span) * 100));
  const step = span > 2000 ? 25 : span > 500 ? 10 : 5;
  const minOnTop = value.min > bounds.min + span * 0.5;

  const commitMin = () => {
    const raw = draftText;
    setEditingField(null);
    const parsed = parseInputPrice(raw);
    if (parsed === null) return;
    const clamped = Math.max(bounds.min, Math.min(value.max, parsed));
    onChange({ min: clamped, max: value.max });
  };

  const commitMax = () => {
    const raw = draftText;
    setEditingField(null);
    const parsed = parseInputPrice(raw);
    if (parsed === null) return;
    const clamped = Math.max(value.min, Math.min(bounds.max, parsed));
    onChange({ min: value.min, max: clamped });
  };

  return (
    <div className={styles.priceSliderWrap}>
      <div className={styles.priceSliderTrackArea}>
        <div className={styles.priceSliderRail} aria-hidden="true" />
        <div
          className={styles.priceSliderActive}
          style={{ left: `${leftPct}%`, right: `${100 - rightPct}%` }}
          aria-hidden="true"
        />
        <input
          type="range"
          className={styles.priceSliderInput}
          style={{ zIndex: minOnTop ? 4 : 3 }}
          min={bounds.min}
          max={bounds.max}
          step={step}
          value={value.min}
          aria-label="Minimum price"
          onChange={(e) => {
            const nextMin = Math.min(Number(e.target.value), value.max);
            onChange({ min: nextMin, max: value.max });
          }}
        />
        <input
          type="range"
          className={styles.priceSliderInput}
          style={{ zIndex: minOnTop ? 3 : 4 }}
          min={bounds.min}
          max={bounds.max}
          step={step}
          value={value.max}
          aria-label="Maximum price"
          onChange={(e) => {
            const nextMax = Math.max(Number(e.target.value), value.min);
            onChange({ min: value.min, max: nextMax });
          }}
        />
      </div>

      <div className={styles.priceInputsRow}>
        <label className={styles.priceInputBox}>
          <span className="sr-only">Minimum price in USD</span>
          <input
            type="text"
            inputMode="decimal"
            value={minDisplay}
            onFocus={() => {
              setEditingField("min");
              setDraftText(String(value.min));
            }}
            onChange={(e) => setDraftText(e.target.value)}
            onBlur={commitMin}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitMin();
                (e.target as HTMLInputElement).blur();
              }
            }}
          />
        </label>
        <label className={styles.priceInputBox}>
          <span className="sr-only">Maximum price in USD</span>
          <input
            type="text"
            inputMode="decimal"
            value={maxDisplay}
            onFocus={() => {
              setEditingField("max");
              setDraftText(String(value.max));
            }}
            onChange={(e) => setDraftText(e.target.value)}
            onBlur={commitMax}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitMax();
                (e.target as HTMLInputElement).blur();
              }
            }}
          />
        </label>
      </div>
    </div>
  );
}
