import { getDashboardApiBaseUrl } from "@/lib/api/base-url";
import { IBanner, IBannerFormData, IBannerUpdateData, BannerPosition } from "@/types/banner";

const API_BASE_URL = getDashboardApiBaseUrl();

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

const appendBannerFormData = (formData: FormData, data: IBannerFormData | IBannerUpdateData) => {
    if (data.title !== undefined) formData.append("title", data.title);
    if (data.link !== undefined) formData.append("link", data.link);
    if (data.position !== undefined) formData.append("position", data.position);
    if (data.display_order !== undefined) formData.append("display_order", String(data.display_order));
    if (data.is_active !== undefined) formData.append("is_active", String(data.is_active));
    if ("start_date" in data && data.start_date !== undefined) {
        formData.append("start_date", data.start_date || "");
    }
    if ("end_date" in data && data.end_date !== undefined) {
        formData.append("end_date", data.end_date || "");
    }
    if ("remove_image_desktop" in data && data.remove_image_desktop) {
        formData.append("remove_image_desktop", "true");
    }
};

export async function fetchBanners(position?: BannerPosition | "ALL"): Promise<IBanner[]> {
    const params = new URLSearchParams();
    if (position && position !== "ALL") params.set("position", position);

    const response = await fetch(`${API_BASE_URL}/banner/admin/all${params.toString() ? `?${params}` : ""}`, {
        method: "GET",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to fetch banners");
    }

    const result: ApiResponse<IBanner[]> = await response.json();
    return result.data;
}

export async function createBanner(
    data: IBannerFormData,
    image: File,
    imageDesktop?: File | null
): Promise<IBanner> {
    const formData = new FormData();
    appendBannerFormData(formData, data);
    formData.append("image", image);
    if (imageDesktop) formData.append("image_desktop", imageDesktop);

    const response = await fetch(`${API_BASE_URL}/banner`, {
        method: "POST",
        credentials: "include",
        body: formData,
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create banner");
    }

    const result: ApiResponse<IBanner> = await response.json();
    return result.data;
}

export async function updateBanner(
    id: string,
    data: IBannerUpdateData,
    image?: File | null,
    imageDesktop?: File | null
): Promise<IBanner> {
    const formData = new FormData();
    appendBannerFormData(formData, data);
    if (image) formData.append("image", image);
    if (imageDesktop) formData.append("image_desktop", imageDesktop);

    const response = await fetch(`${API_BASE_URL}/banner/${id}`, {
        method: "PATCH",
        credentials: "include",
        body: formData,
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update banner");
    }

    const result: ApiResponse<IBanner> = await response.json();
    return result.data;
}

export async function deleteBanner(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/banner/${id}`, {
        method: "DELETE",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to delete banner");
    }
}

export async function toggleBannerActive(id: string): Promise<IBanner> {
    const response = await fetch(`${API_BASE_URL}/banner/${id}/toggle-active`, {
        method: "PATCH",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update banner status");
    }

    const result: ApiResponse<IBanner> = await response.json();
    return result.data;
}
