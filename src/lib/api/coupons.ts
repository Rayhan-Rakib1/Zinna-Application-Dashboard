import { ICoupon, ICouponFormData, ICouponUpdateData, ICouponResponse } from "@/types/coupon";
import { getDashboardApiBaseUrl } from "@/lib/api/base-url";

const API_BASE_URL = getDashboardApiBaseUrl();

interface ApiResponse<T> {
    statusCode: number;
    success: boolean;
    message: string;
    data: T;
}

// Fetch all coupons for admin
export async function fetchCoupons(page = 1, limit = 10): Promise<ICouponResponse> {
    const response = await fetch(`${API_BASE_URL}/coupon/admin/all?page=${page}&limit=${limit}`, {
        method: 'GET',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch coupons');
    }

    const result: ApiResponse<ICouponResponse> = await response.json();
    return result.data;
}

// Create a new coupon
export async function createCoupon(data: ICouponFormData): Promise<ICoupon> {
    const response = await fetch(`${API_BASE_URL}/coupon`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create coupon');
    }

    const result: ApiResponse<ICoupon> = await response.json();
    return result.data;
}

// Update a coupon
export async function updateCoupon(id: string, data: ICouponUpdateData): Promise<ICoupon> {
    const response = await fetch(`${API_BASE_URL}/coupon/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update coupon');
    }

    const result: ApiResponse<ICoupon> = await response.json();
    return result.data;
}

// Delete a coupon
export async function deleteCoupon(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/coupon/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete coupon');
    }
}

// Toggle coupon featured status
export async function toggleCouponFeatured(id: string): Promise<ICoupon> {
    const response = await fetch(`${API_BASE_URL}/coupon/${id}/toggle-featured`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to toggle featured status');
    }

    const result: ApiResponse<ICoupon> = await response.json();
    return result.data;
}
