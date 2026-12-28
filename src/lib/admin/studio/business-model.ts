/** View contracts for future order and customer readers. No database schema is assumed. */
export type OrderLine = {
  productId: string | null; title: string; image: string | null; sku: string | null;
  variant: string | null; quantity: number; unitPrice: number;
};
export type OrderView = {
  id: string; number: string; createdAt: string; customerId: string | null; customerName: string;
  contact: string; billingAddress: string; shippingAddress: string; currency: string;
  total: number; discounts: number; shipping: number; tax: number; paymentStatus: string;
  fulfillmentStatus: string; status: string; lines: OrderLine[];
  timeline: { label: string; at: string }[];
};
export type CustomerView = {
  id: string; name: string; email: string; phone: string | null; createdAt: string;
  status: string | null; tags: string[]; addresses: string[]; orders: OrderView[];
};
export interface BusinessReader {
  orders(): Promise<OrderView[] | null>;
  customers(): Promise<CustomerView[] | null>;
}
/** Null means unavailable. An empty array means a connected source with no records. */
export const businessReader: BusinessReader = {
  async orders() { return null; },
  async customers() { return null; },
};
export function filterBusinessRecords<T extends { createdAt: string }>(
  rows: T[], searchText: (row: T) => string, statusOf: (row: T) => string | null,
  query: string, status: string, from: string, to: string, descending: boolean,
): T[] {
  return rows.filter(row => {
    const day = row.createdAt.slice(0,10);
    return searchText(row).toLowerCase().includes(query.trim().toLowerCase()) &&
      (status === "all" || (statusOf(row) ?? "unknown") === status) &&
      (!from || day >= from) && (!to || day <= to);
  }).sort((a,b) => (descending ? -1 : 1) * a.createdAt.localeCompare(b.createdAt));
}
