import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { getDashboardApiBaseUrl } from "@/lib/api/base-url";
import { CustomerStatus, ICustomer, ICustomerFilters, ICustomerResponse } from "@/types/customer";

const API_BASE_URL = getDashboardApiBaseUrl();

function buildQueryString(filters?: ICustomerFilters): string {
    if (!filters) return "";

    const params = new URLSearchParams();

    if (filters.page !== undefined) params.set("page", String(filters.page));
    if (filters.limit !== undefined) params.set("limit", String(filters.limit));
    if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
    if (filters.searchTerm) params.set("searchTerm", filters.searchTerm);

    return params.toString() ? `?${params.toString()}` : "";
}

export async function fetchCustomers(filters?: ICustomerFilters): Promise<ICustomerResponse> {
    const queryString = buildQueryString(filters);

    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.CUSTOMERS.LIST}${queryString}`, {
        method: "GET",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to fetch customers");
    }

    const result = await response.json();

    if (result?.data && result?.meta) {
        return result as ICustomerResponse;
    }

    if (result?.data?.data && result?.data?.meta) {
        return result.data as ICustomerResponse;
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

export async function fetchCustomerById(customerId: string): Promise<ICustomer> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.CUSTOMERS.DETAIL(customerId)}`, {
        method: "GET",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to fetch customer");
    }

    return result?.data?.data ?? result?.data;
}

export async function updateCustomerStatus(customerId: string, status: CustomerStatus): Promise<ICustomer> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.CUSTOMERS.UPDATE_STATUS(customerId)}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to update customer status");
    }

    return result?.data?.data ?? result?.data;
}
