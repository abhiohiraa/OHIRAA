import Image from "next/image";
import Link from "next/link";
import { toAdminHref } from "@/lib/admin/domain";

export function AdminBrand({ isSubdomain = false }: { isSubdomain?: boolean }) {
  return <Link href={toAdminHref("/admin", isSubdomain)} className="adm-brand" aria-label="OHIRAA admin dashboard">
    <span className="adm-brand-mark"><Image src="/assets/logo-icons/ohiraa-swan-mark.png" alt="" width={24} height={28} /></span>
    <span className="adm-brand-text"><strong>OHIRAA</strong><small>Admin workspace</small></span>
  </Link>;
}
