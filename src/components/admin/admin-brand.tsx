import Image from "next/image";
import Link from "next/link";

export function AdminBrand() {
  return <Link href="/admin" className="adm-brand" aria-label="OHIRAA admin dashboard">
    <span className="adm-brand-mark"><Image src="/assets/logo-icons/ohiraa-swan-mark.png" alt="" width={24} height={28} /></span>
    <span className="adm-brand-text"><strong>OHIRAA</strong><small>Admin workspace</small></span>
  </Link>;
}
