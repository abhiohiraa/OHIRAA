import type { AccountNavKey } from "@/lib/account/config";

export function AccountNavIcon({ name }: { name: AccountNavKey | "sign-out" }) {
  const props = {
    viewBox: "0 0 24 24",
    width: 17,
    height: 17,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (name) {
    case "overview":
      return (
        <svg {...props}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1" />
        </svg>
      );
    case "orders":
      return (
        <svg {...props}>
          <path d="M5 8h14l-1.2 12H6.2L5 8Z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </svg>
      );
    case "wishlist":
      return (
        <svg {...props}>
          <path d="M20.5 8.8c0 4.9-8.5 9.7-8.5 9.7s-8.5-4.8-8.5-9.7a4.5 4.5 0 0 1 8.5-2.1 4.5 4.5 0 0 1 8.5 2.1Z" />
        </svg>
      );
    case "profile":
      return (
        <svg {...props}>
          <circle cx="12" cy="8.2" r="3.6" />
          <path d="M5 19.5c1.6-3.3 4.2-4.9 7-4.9s5.4 1.6 7 4.9" />
        </svg>
      );
    case "addresses":
      return (
        <svg {...props}>
          <path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 1 1 13 0C18.5 15.4 12 21 12 21Z" />
          <circle cx="12" cy="10.5" r="2.2" />
        </svg>
      );
    case "certificates":
      return (
        <svg {...props}>
          <rect x="4" y="4" width="16" height="13" rx="1.5" />
          <path d="M8 9h8M8 12.5h5" />
          <path d="M15.5 16v5l2-1.2 2 1.2v-5" />
        </svg>
      );
    case "returns":
      return (
        <svg {...props}>
          <path d="M4 10h11a4.5 4.5 0 0 1 0 9h-4" />
          <path d="m8 6-4 4 4 4" />
        </svg>
      );
    case "jewellery-care":
      return (
        <svg {...props}>
          <path d="M12 3.5 18.5 9 12 20.5 5.5 9 12 3.5Z" />
          <path d="M5.5 9h13" />
        </svg>
      );
    case "support":
      return (
        <svg {...props}>
          <path d="M5 12a7 7 0 0 1 14 0v4.5a2 2 0 0 1-2 2h-1.5v-5H19" />
          <path d="M5 13.5h3.5v5H7a2 2 0 0 1-2-2V12Z" />
        </svg>
      );
    case "sign-out":
      return (
        <svg {...props}>
          <path d="M10 17l-5-5 5-5" />
          <path d="M5 12h11" />
          <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
        </svg>
      );
  }
}
