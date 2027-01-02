import Link from "next/link";
import { requireAdminApi } from "@/lib/admin/auth";
import { AbandonedCheckoutTable } from "@/components/admin/abandoned-checkout-table";

export const dynamic = "force-dynamic";
export default async function AbandonedCheckoutsPage({searchParams}:{searchParams:Promise<{page?:string;q?:string}>}) {
  const params=await searchParams; const page=Math.max(1,Number(params.page ?? 1)); const q=(params.q ?? "").trim().slice(0,120);
  const auth=await requireAdminApi({permission:"orders"});
  let rows:any[]=[];let count=0;let error="";let summary={abandoned_count:0,unrecovered_value:0,recovered_count:0,recovered_revenue:0,recovery_rate:0};
  if(auth.errorResponse) error="Checkout records are unavailable for this admin session.";
  else {
    await auth.supabase!.rpc("mark_stale_checkouts",{p_threshold_minutes:60});
    const summaryResult=await auth.supabase!.rpc("checkout_recovery_summary",{p_since:null});if(summaryResult.data?.[0])summary=summaryResult.data[0];
    let query=auth.supabase!.from("checkout_sessions").select("id,checkout_number,lifecycle,status,payment_status,recovery_status,email_status,customer_name,customer_email,country,currency,total,items,last_activity_at,created_at,abandoned_at,recovered_at",{count:"exact"}).eq("lifecycle","checkout").in("status",["abandoned","recovered"]).order("created_at",{ascending:false}).range((page-1)*25,page*25-1);
    if(q) query=query.or(`customer_name.ilike.%${q.replace(/[(),]/g,"")}%,customer_email.ilike.%${q.replace(/[(),]/g,"")}%`);
    const result=await query;if(result.error) error="Could not load checkout records. Apply the checkout recovery migration and confirm Supabase access."; else {rows=result.data ?? [];count=result.count ?? 0;}
  }
  const money=(amount:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(Number(amount)||0);
  return <main className="adm-checkouts"><header className="adm-checkouts-head"><div><p className="adm-checkouts-kicker">COMMERCE / ORDERS</p><h1>Abandoned Checkouts</h1><p>Review checkout sessions that have not reached order placement.</p></div><Link href="/admin/orders/abandoned-checkouts/settings">Recovery settings</Link></header>
    <section className="adm-checkouts-summary"><article><span>Abandoned checkouts</span><strong>{summary.abandoned_count}</strong></article><article><span>Unrecovered value snapshot</span><strong>{money(summary.unrecovered_value)}</strong></article><article><span>Recovered checkouts</span><strong>{summary.recovered_count}</strong></article><article><span>Recovered revenue snapshot</span><strong>{money(summary.recovered_revenue)}</strong></article><article><span>Recovery rate</span><strong>{summary.recovery_rate}%</strong></article></section>
    {error?<p role="alert" className="adm-checkouts-error">{error}</p>:<AbandonedCheckoutTable rows={rows} count={count} page={page} query={q}/ >}
  </main>;
}
