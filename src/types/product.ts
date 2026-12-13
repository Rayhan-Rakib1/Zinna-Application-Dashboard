export type ProductStatus = "DRAFT" | "ACTIVE" | "OUT_OF_STOCK" | "DISCONTINUED";
export type ProductType = "SIMPLE" | "VARIABLE";

export interface IVariantItem {
    _id?: string;
    name: string;
    value: string;
}

export interface IProductSpecification {
    key: string;
    value: string;
}

export interface IProductVariant {
    _id: string;
    sku?: string;
    cost_price: number;
    compare_at_price?: number;
    price: number;
    stock_quantity: number;
    variant: IVariantItem[];
    is_active: boolean;
    product: string;
    created_at: string;
    updated_at: string;
}

export interface IProduct {
    _id: string;
    name: string;
    slug: string;
    description: string;
    type: ProductType;
    status: ProductStatus;
    category: string | { _id: string; name: string; slug: string };
    specification?: IProductSpecification[];
    meta_title?: string;
    meta_description?: string;
    meta_keywords: string[];
    tag: string[];
    meta_image?: string;
    images: string[];
    cost_price?: number;
    compare_at_price?: number;
    price?: number;
    sku?: string;
    stock_quantity?: number;
    low_stock_threshold: number;
    rating_avg: number;
    review_count: number;
    is_featured: boolean;
    is_new_arrival?: boolean;
    new_arrival_start?: string | null;
    new_arrival_end?: string | null;
    new_arrival_sort_order?: number;
    arrival_date?: string | null;
    created_by_id?: string;
    created_at: string;
    updated_at: string;
    variants?: IProductVariant[];
}

export interface IProductVariantInput {
    sku?: string;
    cost_price: number;
    compare_at_price?: number;
    price: number;
    stock_quantity?: number;
    variant: IVariantItem[];
    is_active?: boolean;
}

export interface IProductFormData {
    name: string;
    slug: string;
    description: string;
    type: ProductType;
    status: ProductStatus;
    category: string;
    specification?: IProductSpecification[];
    // Simple product fields
    cost_price?: number;
    price?: number;
    compare_at_price?: number;
    sku?: string;
    stock_quantity?: number;
    // Variable product fields
    variants?: IProductVariantInput[];
    // Common fields
    low_stock_threshold?: number;
    is_featured?: boolean;
    is_new_arrival?: boolean;
    new_arrival_start?: string | null;
    new_arrival_end?: string | null;
    new_arrival_sort_order?: number;
    arrival_date?: string | null;
    meta_title?: string;
    meta_description?: string;
    meta_keywords?: string[];
    tag?: string[];
}

export type IProductUpdateData = Partial<IProductFormData>;

export interface IProductImageUpdateMeta {
    existing_images?: string[];
    removed_images?: string[];
}

export interface IProductFilters {
    status?: ProductStatus;
    type?: ProductType;
    category?: string;
    is_featured?: boolean;
    search?: string;
    searchTerm?: string;
    page?: number;
    limit?: number;
}

export interface IProductMeta {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
    priceRange?: {
        min: number;
        max: number;
    };
}

export interface IProductResponse {
    data: IProduct[];
    meta: IProductMeta;
}
