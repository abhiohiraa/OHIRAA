import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AccountSessionContext,
  CertificateRecord,
  CustomerAddress,
  CustomerProfile,
  OrderRecord,
  ReturnRequestRecord,
} from "./types";

export async function getAccountSession(): Promise<AccountSessionContext> {
  if (!isSupabaseConfigured()) {
    return { configured: false, user: null, profile: null };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { configured: false, user: null, profile: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { configured: true, user: null, profile: null };
  }

  const { data: profileData } = await supabase
    .from("profiles")
    .select("id, first_name, last_name, email, phone, date_of_birth, marketing_consent, communication_preferences")
    .eq("id", user.id)
    .maybeSingle();

  const profile: CustomerProfile = profileData
    ? (profileData as CustomerProfile)
    : {
        id: user.id,
        first_name: String(user.user_metadata?.first_name ?? ""),
        last_name: String(user.user_metadata?.last_name ?? ""),
        email: user.email ?? "",
        phone: user.user_metadata?.phone ? String(user.user_metadata.phone) : null,
        date_of_birth: null,
        marketing_consent: Boolean(user.user_metadata?.marketing_consent),
        communication_preferences: { email: true, sms: false, whatsapp: false },
      };

  return {
    configured: true,
    user: { id: user.id, email: user.email ?? "" },
    profile,
  };
}

export async function getCustomerOrders(userId: string): Promise<OrderRecord[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as OrderRecord[];
}

export async function getCustomerOrderById(userId: string, orderId: string): Promise<OrderRecord | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("orders")
    .select("*, items:order_items(*), events:order_status_events(*)")
    .eq("user_id", userId)
    .eq("id", orderId)
    .maybeSingle();

  if (error || !data) return null;

  const order = data as OrderRecord;
  if (order.events) {
    order.events.sort((a, b) => new Date(a.occurred_at).getTime() - new Date(b.occurred_at).getTime());
  }
  return order;
}

export async function getCustomerAddresses(userId: string): Promise<CustomerAddress[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("customer_addresses")
    .select("*")
    .eq("user_id", userId)
    .order("is_default_shipping", { ascending: false })
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as CustomerAddress[];
}

export async function getCustomerCertificates(userId: string): Promise<CertificateRecord[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("jewellery_certificates")
    .select("*, orders(order_number)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  const results: CertificateRecord[] = [];
  for (const row of data as Array<CertificateRecord & { orders?: { order_number?: string } | null }>) {
    let signedUrl: string | null = null;
    if (row.document_path) {
      const { data: signed } = await supabase.storage
        .from("jewellery-certificates")
        .createSignedUrl(row.document_path, 3600);
      signedUrl = signed?.signedUrl ?? null;
    }
    results.push({
      id: row.id,
      user_id: row.user_id,
      order_id: row.order_id,
      order_item_id: row.order_item_id,
      product_name: row.product_name,
      product_image: row.product_image,
      certificate_number: row.certificate_number,
      certification_authority: row.certification_authority,
      issue_date: row.issue_date,
      document_path: row.document_path,
      signed_url: signedUrl,
      order_number: row.orders?.order_number,
    });
  }

  return results;
}

export async function getCustomerReturnRequests(userId: string): Promise<ReturnRequestRecord[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("return_requests")
    .select("*, orders(order_number)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return (data as Array<ReturnRequestRecord & { orders?: { order_number?: string } | null }>).map((row) => ({
    id: row.id,
    user_id: row.user_id,
    order_id: row.order_id,
    order_number: row.orders?.order_number,
    request_type: row.request_type,
    reason: row.reason,
    notes: row.notes,
    status: row.status,
    admin_note: row.admin_note,
    created_at: row.created_at,
  }));
}

export async function getInvoiceSignedUrl(invoicePath: string | null): Promise<string | null> {
  if (!invoicePath) return null;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase.storage.from("invoices").createSignedUrl(invoicePath, 3600);
  return data?.signedUrl ?? null;
}

export function formatOrderDate(value: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export function formatMoney(amount: number, currency = "USD"): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `$${amount}`;
  }
}
