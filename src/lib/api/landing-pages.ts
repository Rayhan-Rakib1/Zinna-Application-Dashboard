import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { getDashboardApiBaseUrl } from "@/lib/api/base-url";
import type {
    ILandingPage,
    ILandingPageFilters,
    ILandingPagePayload,
    ILandingPageResponse,
} from "@/types/landing-page";

const API_BASE_URL = getDashboardApiBaseUrl();

function buildQueryString(filters?: ILandingPageFilters): string {
    if (!filters) return "";

    const params = new URLSearchParams();
    if (filters.page !== undefined) params.set("page", String(filters.page));
    if (filters.limit !== undefined) params.set("limit", String(filters.limit));
    if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
    if (filters.searchTerm) params.set("searchTerm", filters.searchTerm);

    return params.toString() ? `?${params.toString()}` : "";
}

async function parseResponse<T>(response: Response, fallbackMessage: string): Promise<T> {
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || fallbackMessage);
    }

    return result?.data?.data ?? result?.data;
}

export async function fetchLandingPages(filters?: ILandingPageFilters): Promise<ILandingPageResponse> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.LANDING_PAGES.LIST}${buildQueryString(filters)}`, {
        method: "GET",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to fetch landing pages");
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

export async function createLandingPage(payload: ILandingPagePayload): Promise<ILandingPage> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.LANDING_PAGES.CREATE}`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    return parseResponse<ILandingPage>(response, "Failed to create landing page");
}

export async function updateLandingPage(id: string, payload: ILandingPagePayload): Promise<ILandingPage> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.LANDING_PAGES.UPDATE(id)}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    return parseResponse<ILandingPage>(response, "Failed to update landing page");
}

export async function deleteLandingPage(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.LANDING_PAGES.DELETE(id)}`, {
        method: "DELETE",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
    });

    await parseResponse(response, "Failed to delete landing page");
}
