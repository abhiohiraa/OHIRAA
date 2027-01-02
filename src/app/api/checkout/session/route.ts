import { NextResponse } from "next/server";
import { createSupabasePublicClient } from "@/lib/supabase/server";

type Item = { productId?: string; productSlug?: string; variantId?: string; sku?: string; name: string; image?: string; options?: Record<string,string>; variant?: string; price: number; quantity: number };
export async function POST(request: Request) {
  let body: { sessionKey?: string; lifecycle?: string; items?: Item[]; name?: string; email?: string; phone?: string; country?: string; consent?: boolean };
  try { body = await request.json(); } catch { return NextResponse.json({error:"Invalid request."},{status:400}); }
  if (!body.sessionKey || !/^[0-9a-f-]{36}$/i.test(body.sessionKey) || !["cart","checkout"].includes(body.lifecycle ?? "") || !Array.isArray(body.items) || body.items.length > 100) return NextResponse.json({error:"Invalid session data."},{status:400});
  const items = body.items.filter(i => i && typeof i.name === "string" && Number.isInteger(i.quantity) && i.quantity > 0 && typeof i.price === "number" && i.price >= 0).map(i => ({ productId:i.productId, productSlug:i.productSlug, variantId:i.variantId, sku:i.sku, name:i.name.slice(0,160), image:i.image?.slice(0,1000), options:i.options, variant:i.variant?.slice(0,250), price:i.price, quantity:i.quantity }));
  const total = items.reduce((sum,item) => sum + item.price * item.quantity,0);
  const supabase = createSupabasePublicClient();
  if (!supabase) return NextResponse.json({error:"Checkout tracking is not configured."},{status:503});
  const { error } = await supabase.rpc("upsert_checkout_session", { p_session_key:body.sessionKey, p_lifecycle:body.lifecycle, p_items:items, p_total:total, p_currency:"USD", p_customer_name:body.name ?? null, p_customer_email:body.email ?? null, p_customer_phone:body.phone ?? null, p_country:body.country ?? null, p_consent_marketing:Boolean(body.consent) });
  if (error) return NextResponse.json({error:"Unable to save checkout session."},{status:500});
  return NextResponse.json({ok:true});
}
