const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "b",
  "strong",
  "i",
  "em",
  "u",
  "h2",
  "h3",
  "h4",
  "blockquote",
  "s",
  "strike",
  "del",
  "img",
  "video",
  "ul",
  "ol",
  "li",
  "a",
  "span",
  "div",
]);

const VOID_TAGS = new Set(["br"]);
const ALLOWED_ALIGN = new Set(["left", "center", "right", "justify"]);

function escapeAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function sanitizeHref(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if ((trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.startsWith("/\\")) || trimmed.startsWith("#")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:") {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function sanitizeStyle(raw: string): string | null {
  const alignMatch = /text-align\s*:\s*(left|center|right|justify)/i.exec(raw);
  if (!alignMatch) return null;
  const align = alignMatch[1].toLowerCase();
  return ALLOWED_ALIGN.has(align) ? `text-align:${align}` : null;
}

/**
 * Strict allowlist HTML sanitizer safe for both SSR and browser environments.
 * Removes scripts, styles, iframes, event handlers, and unsafe URL protocols.
 */
export function sanitizeRichTextHtml(input: string): string {
  if (!input) return "";

  // Drop dangerous container elements and their contents first
  let html = input
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\s*(script|style|iframe|object|embed|svg|math)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|style|iframe|object|embed|svg|math)[^>]*\/?>/gi, "");

  html = html.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (full, rawTag: string, rawAttrs: string) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return "";
    if (full.startsWith("</")) return VOID_TAGS.has(tag) ? "" : `</${tag}>`;
    if (VOID_TAGS.has(tag)) return `<${tag} />`;

    const keptAttrs: string[] = [];
    if (tag === "a") {
      const hrefMatch = /href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(rawAttrs);
      const safeHref = sanitizeHref(hrefMatch?.[1] ?? hrefMatch?.[2] ?? hrefMatch?.[3] ?? "");
      if (safeHref) {
        keptAttrs.push(`href="${escapeAttr(safeHref)}"`);
        if (!safeHref.startsWith("/") && !safeHref.startsWith("#")) {
          keptAttrs.push(`target="_blank"`, `rel="noopener noreferrer"`);
        }
      }
    }

    if (tag === "img" || tag === "video") {
      const srcMatch = /src\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(rawAttrs);
      const src = srcMatch?.[1] ?? srcMatch?.[2] ?? srcMatch?.[3] ?? "";
      if ((src.startsWith("/") && !src.startsWith("//") && !src.startsWith("/\\")) || /^https:\/\//i.test(src)) keptAttrs.push(`src="${escapeAttr(src)}"`);
      const altMatch = /alt\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(rawAttrs);
      if (tag === "img" && altMatch) keptAttrs.push(`alt="${escapeAttr(altMatch[1] ?? altMatch[2] ?? altMatch[3] ?? "")}"`);
      if (tag === "video") keptAttrs.push("controls", "preload=\"metadata\"");
      if (tag === "img") return keptAttrs.length ? `<img ${keptAttrs.join(" ")} />` : "";
      return `<video ${keptAttrs.join(" ")}>`;
    }

    const styleMatch = /style\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(rawAttrs);
    if (styleMatch) {
      const safeStyle = sanitizeStyle(styleMatch[1] ?? styleMatch[2] ?? "");
      if (safeStyle) keptAttrs.push(`style="${escapeAttr(safeStyle)}"`);
    }

    return keptAttrs.length ? `<${tag} ${keptAttrs.join(" ")}>` : `<${tag}>`;
  });

  return html.trim();
}

export function stripHtmlToPlainText(input: string): string {
  return sanitizeRichTextHtml(input)
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|div|h2|h3|h4|li)>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
