import { getDashboardApiBaseUrl } from "@/lib/api/base-url";

const API_BASE_URL = getDashboardApiBaseUrl();

export type AnalyticsRangeDays = 7 | 30 | 90;
export type AnalyticsConnectionStatus = "connected" | "needs_credentials" | "not_configured" | "error";

export type AnalyticsOrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "COMPLETED"
  | "CANCELLED"
  | "RETURNED"
  | "REFUNDED";

export interface DashboardAnalyticsOverview {
  rangeDays: AnalyticsRangeDays;
  generatedAt: string;
  metrics: {
    todaySales: { value: number; trend: number };
    totalOrders: { value: number; trend: number };
    pendingOrders: { value: number };
    deliveredOrders: { value: number };
    totalCustomers: { value: number; trend: number };
    lowStockProducts: { value: number };
  };
  salesOverview: Array<{ label: string; value: number }>;
  orderStatusSummary: Array<{ status: AnalyticsOrderStatus; count: number; percent: number }>;
  recentOrders: Array<{
    _id: string;
    order_number: string;
    customer_name: string;
    status: AnalyticsOrderStatus;
    total: number;
    payment_method: string;
    payment_status: string;
    created_at: string;
  }>;
  lowStockProducts: Array<{
    _id: string;
    name: string;
    slug: string;
    sku?: string | null;
    stock: number;
    threshold: number;
    image?: string | null;
  }>;
  topSellingProducts: Array<{
    _id?: string | null;
    name: string;
    image?: string | null;
    sold: number;
    revenue: number;
  }>;
  trafficAndConversion: {
    status: AnalyticsConnectionStatus;
    message: string;
    propertyId?: string;
    measurementId?: string;
    totals: {
      sessions: number;
      activeUsers: number;
      screenPageViews: number;
      engagedSessions: number;
      eventCount: number;
      keyEvents: number;
      engagementRate: number;
      keyEventRate: number;
    };
    daily: Array<{
      label: string;
      sessions: number;
      screenPageViews: number;
      keyEvents: number;
    }>;
    channels: Array<{
      channel: string;
      sessions: number;
      activeUsers: number;
      keyEvents: number;
    }>;
    topEvents: Array<{
      eventName: string;
      eventCount: number;
    }>;
  };
  metaTracking: {
    pixel: {
      status: AnalyticsConnectionStatus;
      message: string;
      pixelId?: string;
    };
    conversionsApi: {
      status: AnalyticsConnectionStatus;
      message: string;
      pixelId?: string;
    };
    catalog: {
      status: AnalyticsConnectionStatus;
      message: string;
      catalogId?: string;
    };
    apiVersion: string;
    currency: string;
  };
  unavailable: {
    trafficAndConversion: string;
    trackingEvents: string;
  };
}

export async function fetchDashboardAnalytics(rangeDays: AnalyticsRangeDays): Promise<DashboardAnalyticsOverview> {
  const response = await fetch(`${API_BASE_URL}/analytics/admin/overview?rangeDays=${rangeDays}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch dashboard analytics");
  }

  return result?.data;
}
