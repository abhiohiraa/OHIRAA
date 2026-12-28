import { CategoryManager } from "@/components/admin/categories/category-manager";
import { localTaxonomy } from "@/lib/admin/services/local-taxonomy";

export default function SubcategoriesPage() {
  return <CategoryManager initialEntries={localTaxonomy()} subcategoriesOnly />;
}
