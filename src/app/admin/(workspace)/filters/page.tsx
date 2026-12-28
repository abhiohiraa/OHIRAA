import { FilterManager } from "@/components/admin/attributes/filter-manager";
import { localAttributeWorkspace } from "@/lib/admin/attributes/local-workspace";

export default function FiltersPage() {
  return <FilterManager workspace={localAttributeWorkspace()} />;
}
