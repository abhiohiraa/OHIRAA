import { CategoryManager } from "@/components/admin/categories/category-manager";
import { localTaxonomy } from "@/lib/admin/services/local-taxonomy";

export default function CategoriesPage() {
  return <CategoryManager initialEntries={localTaxonomy()} />;
}
