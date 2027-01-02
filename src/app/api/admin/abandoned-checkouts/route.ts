import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";

export async function GET(request: Request) {
  const auth = await requireAdminApi({permission:"orders"});
  if (auth.errorResponse) return auth.errorResponse;
  const url = new URL(request.url); const page = Math.max(1,Number(url.searchParams.get("page") ?? 1)); const size = Math.min(100,Math.max(10,Number(url.searchParams.get("size") ?? 25))); const search = (url.searchParams.get("q") ?? "").trim().slice(0,120);
  const threshold = Number(url.searchParams.get("threshold") ?? 60);
  await auth.supabase!.rpc("mark_stale_checkouts",{p_threshold_minutes:[30,60,180,360,720,1440].includes(threshold)?threshold:60});
  let query = auth.supabase!.from("checkout_sessions").select("id,checkout_number,lifecycle,status,payment_status,recovery_status,email_status,customer_name,customer_email,country,currency,total,items,last_activity_at,created_at,abandoned_at,recovered_at",{count:"exact"}).eq("lifecycle","checkout").in("status",["abandoned","recovered"]).order("created_at",{ascending:false}).range((page-1)*size,page*size-1);
  if (search) query = query.or(`customer_name.ilike.%${search.replace(/[(),]/g,"")}%,customer_email.ilike.%${search.replace(/[(),]/g,"")}%`);
  const {data,error,count}=await query;
  if(error) return NextResponse.json({error:"Could not load abandoned checkouts."},{status:500});
  return NextResponse.json({rows:data ?? [],count:count ?? 0,page,size});
}
