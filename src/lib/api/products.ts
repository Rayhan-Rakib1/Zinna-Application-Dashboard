import {
    IProduct,
    IProductFormData,
    IProductImageUpdateMeta,
    IProductUpdateData,
    IProductFilters,
    IProductResponse,
} from "@/types/product";
import { getDashboardApiBaseUrl } from "@/lib/api/base-url";
import { buildCreateProductFormData, buildUpdateProductFormData, ProductUploadFiles } from "@/lib/api/product-form-data";

interface ApiResponse<T> {
    data: T;
    message?: string;
}

const API_BASE_URL = getDashboardApiBaseUrl();

// Build query string from filters
function buildQueryString(filters?: IProductFilters): string {
    if (!filters) return '';
    const params = new URLSearchParams();

    if (filters.page !== undefined) params.set('page', String(filters.page));
    if (filters.limit !== undefined) params.set('limit', String(filters.limit));

    const searchTerm = filters.searchTerm ?? filters.search;
    if (searchTerm) params.set('searchTerm', searchTerm);

    if (filters.status) params.set('status', filters.status);
    if (filters.type) params.set('type', filters.type);
    if (filters.category) params.set('category', filters.category);
    if (filters.is_featured !== undefined) params.set('is_featured', String(filters.is_featured));

    return params.toString() ? `?${params.toString()}` : '';
}

// Fetch all products
export async function fetchProducts(filters?: IProductFilters): Promise<IProductResponse> {
    const queryString = buildQueryString(filters);

    const response = await fetch(`${API_BASE_URL}/product${queryString}`, {
        method: 'GET',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch products');
    }

    const result = await response.json();

    if (result?.data && result?.meta) {
        return result as IProductResponse;
    }

    if (result?.data?.data && result?.data?.meta) {
        return result.data as IProductResponse;
    }

    return {
        data: Array.isArray(result?.data) ? result.data : [],
        meta: result?.meta ?? {
            page: filters?.page ?? 1,
            limit: filters?.limit ?? 10,
            total: Array.isArray(result?.data) ? result.data.length : 0,
            totalPage: 1,
        },
    };
}

// Fetch single product by ID
export async function fetchProductById(id: string): Promise<IProduct> {
    const response = await fetch(`${API_BASE_URL}/product/${id}`, {
        method: 'GET',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch product');
    }

    const result: { data: IProduct } = await response.json();
    return result.data;
}

// Create a new product with file upload
export async function createProduct(data: IProductFormData, files?: ProductUploadFiles): Promise<IProduct> {
    const formData = buildCreateProductFormData(data, files);

    const response = await fetch(`${API_BASE_URL}/product`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create product');
    }

    const result: { data: IProduct } = await response.json();
    return result.data;
}

// Update a product with file upload
export async function updateProduct(
    id: string,
    data: IProductUpdateData,
    files?: ProductUploadFiles,
    imageMeta?: IProductImageUpdateMeta
): Promise<IProduct> {
    const formData = buildUpdateProductFormData(data, files, imageMeta);

    const response = await fetch(`${API_BASE_URL}/product/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        body: formData,
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update product');
    }

    const result: { data: IProduct } = await response.json();
    return result.data;
}

// Toggle featured status of a product
export async function toggleFeatured(id: string): Promise<IProduct> {
    const response = await fetch(`${API_BASE_URL}/product/${id}/toggle-featured`, {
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

    const result: ApiResponse<IProduct> = await response.json();
    return result.data;
}

// Delete a product
export async function deleteProduct(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/product/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete product');
    }
}
