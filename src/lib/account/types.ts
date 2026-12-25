export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "return_requested"
  | "returned"
  | "refunded";

export type CustomerProfile = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  date_of_birth: string | null;
  marketing_consent: boolean;
  communication_preferences: {
    email?: boolean;
    sms?: boolean;
    whatsapp?: boolean;
  };
};

export type CustomerAddress = {
  id: string;
  user_id: string;
  full_name: string;
  phone: string;
  address_line_1: string;
  address_line_2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  address_type: "home" | "work" | "other";
  is_default_shipping: boolean;
  is_default_billing: boolean;
  created_at: string;
};

export type AddressSnapshot = {
  full_name?: string;
  phone?: string;
  address_line_1?: string;
  address_line_2?: string | null;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
};

export type OrderItemRecord = {
  id: string;
  order_id: string;
  product_slug: string;
  product_name: string;
  product_image: string;
  variant_summary: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
};

export type OrderStatusEvent = {
  id: string;
  order_id: string;
  status: string;
  note: string | null;
  occurred_at: string;
};

export type OrderRecord = {
  id: string;
  user_id: string;
  order_number: string;
  status: OrderStatus;
  currency: string;
  subtotal_amount: number;
  discount_amount: number;
  shipping_amount: number;
  tax_amount: number;
  total_amount: number;
  payment_method_label: string | null;
  payment_status: string;
  shipping_address: AddressSnapshot | null;
  billing_address: AddressSnapshot | null;
  tracking_carrier: string | null;
  tracking_number: string | null;
  tracking_url: string | null;
  invoice_path: string | null;
  estimated_delivery_date: string | null;
  delivered_at: string | null;
  created_at: string;
  items?: OrderItemRecord[];
  events?: OrderStatusEvent[];
};

export type CertificateRecord = {
  id: string;
  user_id: string;
  order_id: string;
  order_item_id: string | null;
  product_name: string;
  product_image: string | null;
  certificate_number: string;
  certification_authority: string;
  issue_date: string | null;
  document_path: string | null;
  signed_url?: string | null;
  order_number?: string;
};

export type ReturnRequestRecord = {
  id: string;
  user_id: string;
  order_id: string;
  order_number?: string;
  request_type: "return" | "exchange";
  reason: string;
  notes: string | null;
  status: "requested" | "under_review" | "approved" | "declined" | "completed";
  admin_note: string | null;
  created_at: string;
};

export type AccountSessionContext = {
  configured: boolean;
  user: { id: string; email: string } | null;
  profile: CustomerProfile | null;
};
