export const adminNavigation = [
  { label: "Overview", items: [{ label: "Dashboard", path: "/admin", icon: "dashboard" }] },
  { label: "Commerce", items: [
    { label: "Orders", path: "/admin/orders", icon: "orders" },
    { label: "Abandoned Checkouts", path: "/admin/orders/abandoned-checkouts", icon: "orders" },
    { label: "Abandoned Carts", path: "/admin/orders/abandoned-carts", icon: "orders" },
    { label: "Products", path: "/admin/products", icon: "products" },
    { label: "Inventory", path: "/admin/inventory", icon: "inventory" },
    { label: "Customers", path: "/admin/customers", icon: "customers" },
    { label: "Discounts", path: "/admin/discounts", icon: "discount" },
  ] },
  { label: "Catalog", items: [
    { label: "Categories", path: "/admin/categories", icon: "folder" },
    { label: "Subcategories", path: "/admin/subcategories", icon: "folder" },
    { label: "Collections", path: "/admin/collections", icon: "collections" },
    { label: "Attributes", path: "/admin/attributes", icon: "attributes" },
    { label: "Filters", path: "/admin/filters", icon: "attributes" },
  ] },
  { label: "Website", items: [
    { label: "Website Content", path: "/admin/content", icon: "content" },
    { label: "Homepage", path: "/admin/homepage", icon: "dashboard" },
    { label: "Stories & Reels", path: "/admin/stories", icon: "play" },
    { label: "Lookbook", path: "/admin/lookbook", icon: "collections" },
    { label: "Blog", path: "/admin/blog", icon: "content" },
    { label: "Policies", path: "/admin/policies", icon: "orders" },
    { label: "Navigation", path: "/admin/navigation", icon: "attributes" },
    { label: "Media Library", path: "/admin/media", icon: "media" },
  ] },
  { label: "Management", items: [
    { label: "SEO & URLs", path: "/admin/seo", icon: "link" },
    { label: "Redirects", path: "/admin/redirects", icon: "link" },
    { label: "Reports", path: "/admin/reports", icon: "analytics" },
    { label: "Analytics", path: "/admin/analytics", icon: "analytics" },
    { label: "Staff & Permissions", path: "/admin/staff", icon: "customers" },
    { label: "Activity Logs", path: "/admin/activity", icon: "orders" },
    { label: "Settings", path: "/admin/settings", icon: "settings" },
  ] },
] as const;

export const adminItems = adminNavigation.flatMap(group => [...group.items]);
export function findAdminItem(path: string) {
  return adminItems.find(item => item.path === path);
}

