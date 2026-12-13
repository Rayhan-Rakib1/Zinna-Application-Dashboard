import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { getDashboardApiBaseUrl } from "@/lib/api/base-url";
import { IAdminCreateOrderPayload, IOrder, IOrderFilters, IOrderResponse, OrderStatus, PaymentStatus } from "@/types/order";

const API_BASE_URL = getDashboardApiBaseUrl();

function buildQueryString(filters?: IOrderFilters): string {
    if (!filters) return "";

    const params = new URLSearchParams();

    if (filters.page !== undefined) params.set("page", String(filters.page));
    if (filters.limit !== undefined) params.set("limit", String(filters.limit));
    if (filters.status) params.set("status", filters.status);
    if (filters.searchTerm) params.set("searchTerm", filters.searchTerm);

    return params.toString() ? `?${params.toString()}` : "";
}

export async function fetchOrders(filters?: IOrderFilters): Promise<IOrderResponse> {
    const queryString = buildQueryString(filters);

    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.ORDERS.ADMIN_LIST}${queryString}`, {
        method: "GET",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to fetch orders");
    }

    const result = await response.json();

    if (result?.data && result?.meta) {
        return result as IOrderResponse;
    }

    if (result?.data?.data && result?.data?.meta) {
        return result.data as IOrderResponse;
    }

    return {
        data: result?.data ?? [],
        meta: result?.meta ?? {
            page: filters?.page ?? 1,
            limit: filters?.limit ?? 10,
            total: Array.isArray(result?.data) ? result.data.length : 0,
            totalPage: 1,
        },
    };
}

export async function fetchOrderById(orderId: string): Promise<IOrder> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.ORDERS.ADMIN_DETAIL(orderId)}`, {
        method: "GET",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to fetch order");
    }

    return result?.data?.data ?? result?.data;
}

export async function createAdminOrder(payload: IAdminCreateOrderPayload): Promise<IOrder> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.ORDERS.ADMIN_CREATE}`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to create order");
    }

    return result?.data?.data ?? result?.data;
}

export async function updateOrderStatus(orderId: string, status: OrderStatus, note?: string): Promise<IOrder> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.ORDERS.UPDATE_STATUS(orderId)}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ status, note }),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to update order status");
    }

    return result?.data?.data ?? result?.data;
}

export async function updatePaymentStatus(orderId: string, paymentStatus: PaymentStatus, note?: string): Promise<IOrder> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.ORDERS.UPDATE_PAYMENT_STATUS(orderId)}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ payment_status: paymentStatus, note }),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to update payment status");
    }

    return result?.data?.data ?? result?.data;
}
