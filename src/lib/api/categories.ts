import { ICategory, ICategoryFormData, ICategoryUpdateData } from "@/types/category";
import { getDashboardApiBaseUrl } from "@/lib/api/base-url";

const API_BASE_URL = getDashboardApiBaseUrl();

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

const appendCategoryFormData = (formData: FormData, data: ICategoryFormData | ICategoryUpdateData) => {
    if ('name' in data && data.name !== undefined) formData.append('name', data.name);
    if ('slug' in data && data.slug !== undefined) formData.append('slug', data.slug);
    if ('parent_id' in data && data.parent_id) formData.append('parent_id', data.parent_id);
    if ('is_active' in data && data.is_active !== undefined) {
        formData.append('is_active', String(data.is_active));
    }
    if ('is_featured' in data && data.is_featured !== undefined) {
        formData.append('is_featured', String(data.is_featured));
    }
};

// Fetch all categories for admin
export async function fetchCategories(): Promise<ICategory[]> {
    const response = await fetch(`${API_BASE_URL}/category/all`, {
        method: 'GET',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch categories');
    }

    const result: ApiResponse<ICategory[]> = await response.json();
    return result.data;
}

// Create a new category
export async function createCategory(data: ICategoryFormData, categoryImage?: File | null): Promise<ICategory> {
    const formData = new FormData();
    appendCategoryFormData(formData, data);

    if (categoryImage) {
        formData.append('category_image', categoryImage);
    }

    const response = await fetch(`${API_BASE_URL}/category`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create category');
    }

    const result: ApiResponse<ICategory> = await response.json();
    return result.data;
}

// Update a category
export async function updateCategory(id: string, data: ICategoryUpdateData, categoryImage?: File | null): Promise<ICategory> {
    const formData = new FormData();
    appendCategoryFormData(formData, data);

    if (categoryImage) {
        formData.append('category_image', categoryImage);
    }

    const response = await fetch(`${API_BASE_URL}/category/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        body: formData,
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update category');
    }

    const result: ApiResponse<ICategory> = await response.json();
    return result.data;
}

// Delete a category
export async function deleteCategory(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/category/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete category');
    }
}

// Toggle featured status of a category
export async function toggleFeatured(id: string): Promise<ICategory> {
    const response = await fetch(`${API_BASE_URL}/category/${id}/toggle-featured`, {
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

    const result: ApiResponse<ICategory> = await response.json();
    return result.data;
}
