import { IVariant, IVariantFormData, IVariantUpdateData } from "@/types/variant";
import { getDashboardApiBaseUrl } from "@/lib/api/base-url";

const API_BASE_URL = getDashboardApiBaseUrl();

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

// Fetch all variants
export async function fetchVariants(): Promise<IVariant[]> {
    const response = await fetch(`${API_BASE_URL}/variant`, {
        method: 'GET',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch variants');
    }

    const result: ApiResponse<IVariant[]> = await response.json();
    return result.data;
}

// Fetch single variant
export async function fetchVariant(id: string): Promise<IVariant> {
    const response = await fetch(`${API_BASE_URL}/variant/${id}`, {
        method: 'GET',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch variant');
    }

    const result: ApiResponse<IVariant> = await response.json();
    return result.data;
}

// Create a new variant
export async function createVariant(data: IVariantFormData): Promise<IVariant> {
    const response = await fetch(`${API_BASE_URL}/variant`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create variant');
    }

    const result: ApiResponse<IVariant> = await response.json();
    return result.data;
}

// Update a variant
export async function updateVariant(id: string, data: IVariantUpdateData): Promise<IVariant> {
    const response = await fetch(`${API_BASE_URL}/variant/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update variant');
    }

    const result: ApiResponse<IVariant> = await response.json();
    return result.data;
}

// Delete a variant
export async function deleteVariant(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/variant/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete variant');
    }
}
