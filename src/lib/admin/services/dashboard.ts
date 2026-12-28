/** Read model for future dashboard integrations. No live data source is connected. */
export type DashboardMetric = {
  key: "sales" | "orders" | "products" | "customers" | "lowStock";
  label: string;
  value: string | null;
};
export type DashboardSnapshot = {
  metrics: DashboardMetric[];
  connection: "disconnected";
};
export interface DashboardService {
  getSnapshot(): Promise<DashboardSnapshot>;
}
export const dashboardService: DashboardService = {
  async getSnapshot() {
    return {
      connection: "disconnected",
      metrics: [
        { key: "sales", label: "Total sales", value: null },
        { key: "orders", label: "Total orders", value: null },
        { key: "products", label: "Total products", value: null },
        { key: "customers", label: "Total customers", value: null },
        { key: "lowStock", label: "Low-stock products", value: null },
      ],
    };
  },
};

