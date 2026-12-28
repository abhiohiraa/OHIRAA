import { AttributeList } from "@/components/admin/attributes/attribute-list";
import { localAttributeWorkspace } from "@/lib/admin/attributes/local-workspace";

export default function AttributesPage() {
  return <AttributeList workspace={localAttributeWorkspace()} />;
}
