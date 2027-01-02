import type { Metadata } from "next";
import "./admin.css";
import "./admin-products.css";
import "./admin-categories.css";
import "./admin-attributes.css";
import "./admin-collections.css";
import "./admin-inventory.css";
import "./admin-studio.css";
import "./admin-blog.css";
import "./admin-orders.css";
export const metadata: Metadata = { title: "Admin workspace | OHIRAA", robots: { index: false, follow: false } };
export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) { return children; }




