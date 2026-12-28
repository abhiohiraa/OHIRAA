import { AttributeEditor } from "@/components/admin/attributes/attribute-editor";
import { localAttributeWorkspace } from "@/lib/admin/attributes/local-workspace";

export default async function NewAttributePage({ searchParams }: { searchParams: Promise<{ copy?: string }> }) {
  const { copy } = await searchParams;
  const workspace = localAttributeWorkspace();
  const source = workspace.attributes.find(a => a.key === copy);
  const initial = source ? { ...structuredClone(source), key: `${source.key}_copy`, label: `${source.label} copy`, active: false, usedBy: 0, source: "preview" as const, filterKey: undefined } : undefined;
  return <AttributeEditor workspace={workspace} initial={initial} copying={Boolean(initial)} />;
}
