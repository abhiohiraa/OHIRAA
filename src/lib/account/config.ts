export const ACCOUNT_CONTACT = {
  phoneDisplay: "+91 98725686910",
  phoneHref: "tel:+9198725686910",
  email: "support@ohira.com",
  emailHref: "mailto:support@ohira.com",
  address: "4th Floor, Plot No. L-10, Gujarat Hira Bourse, Gems and Jewellery Park, Ichchhapore, Surat - 304510",
} as const;

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  return_requested: "Return Requested",
  returned: "Returned",
  refunded: "Refunded",
};

export const ORDER_STATUS_OPTIONS = [
  { value: "all", label: "All Orders" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "return_requested", label: "Return Requested" },
  { value: "returned", label: "Returned" },
  { value: "refunded", label: "Refunded" },
] as const;

export const RETURN_REQUEST_STATUS_LABELS: Record<string, string> = {
  requested: "Requested",
  under_review: "Under Review",
  approved: "Approved",
  declined: "Declined",
  completed: "Completed",
};

export type AccountNavKey =
  | "overview"
  | "orders"
  | "wishlist"
  | "profile"
  | "addresses"
  | "certificates"
  | "returns"
  | "jewellery-care"
  | "support";

export const ACCOUNT_NAV_ITEMS: Array<{
  key: AccountNavKey;
  label: string;
  href: string;
}> = [
  { key: "overview", label: "Overview", href: "/account" },
  { key: "orders", label: "My Orders", href: "/account/orders" },
  { key: "wishlist", label: "Wishlist", href: "/account/wishlist" },
  { key: "profile", label: "Personal Details", href: "/account/profile" },
  { key: "addresses", label: "Address Book", href: "/account/addresses" },
  { key: "certificates", label: "Jewellery Certificates", href: "/account/certificates" },
  { key: "returns", label: "Returns & Exchanges", href: "/account/returns" },
  { key: "jewellery-care", label: "Jewellery Care", href: "/account/jewellery-care" },
  { key: "support", label: "Customer Support", href: "/account/support" },
];

export const RETURN_REASONS = [
  "Size or fit adjustment",
  "Arrived damaged",
  "Different from confirmed order",
  "Change of mind",
  "Quality concern",
  "Other",
] as const;

export const SUPPORT_TOPICS = [
  { value: "order_help", label: "Order Assistance" },
  { value: "jewellery_enquiry", label: "Jewellery Enquiry" },
  { value: "return_assistance", label: "Return or Exchange Assistance" },
  { value: "warranty_assistance", label: "Product Quality & Certification" },
  { value: "care_or_repair", label: "Cleaning, Sizing & Care" },
  { value: "other", label: "General Enquiry" },
] as const;
