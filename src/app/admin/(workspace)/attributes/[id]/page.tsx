import { notFound } from "next/navigation";
import { AttributeEditor } from "@/components/admin/attributes/attribute-editor";
import { localAttributeWorkspace } from "@/lib/admin/attributes/local-workspace";

export default async function AttributePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const workspace = localAttributeWorkspace();
  const initial = workspace.attributes.find(a => a.key === id);
  if (!initial) notFound();
  return <AttributeEditor key={id} workspace={workspace} initial={initial} />;
}
