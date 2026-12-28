import type { SVGProps } from "react";

const paths: Record<string, string> = {
  dashboard: "M3 3h8v8H3z M14 3h7v5h-7z M3 14h8v7H3z M14 11h7v10h-7z",
  orders: "M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6",
  products: "M3 8l9-5 9 5v9l-9 5-9-5z M3 8l9 5 9-5 M12 13v9",
  inventory: "M3 7h18v14H3z M2 3h20v4H2z M9 11h6",
  customers: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M20 21v-2a4 4 0 0 0-3-4 M17 3a4 4 0 0 1 0 8",
  discount: "M3 4h9l9 9-8 8-10-10z M8 8h.01",
  folder: "M3 6h7l2 3h9v11H3z",
  collections: "M4 4h14v14H4z M8 21h13V8",
  attributes: "M4 6h16 M4 12h16 M4 18h16 M8 4v4 M15 10v4 M10 16v4",
  content: "M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h8",
  media: "M3 4h18v16H3z M3 16l5-5 4 4 3-3 6 6 M16 8h.01",
  link: "M10 13l4-4 M8 16l-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0 M14 8l2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0",
  analytics: "M4 20V4 M4 20h17 M8 16v-5 M13 16V7 M18 16V4",
  settings: "M12 3l2 3 4 1 3 5-3 5-4 1-2 3-2-3-4-1-3-5 3-5 4-1z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  menu: "M3 6h18 M3 12h18 M3 18h18",
  chevron: "M9 6l6 6-6 6",
  down: "M6 9l6 6 6-6",
  plus: "M12 4v16 M4 12h16",
  close: "M6 6l12 12 M18 6L6 18",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2",
  search: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0 M15 15l6 6",
  play: "M8 5v14l11-7z",
};
export function AdminIcon({ name, ...props }: SVGProps<SVGSVGElement> & { name: string }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d={paths[name] ?? paths.content} /></svg>;
}

