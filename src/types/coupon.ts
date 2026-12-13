export interface IProduct {
    _id: string;
    name: string;
    slug: string;
    description: string;
    type: "SIMPLE" | "VARIABLE";
    status: "ACTIVE" | "DRAFT" | "OUT_OF_STOCK" | "DISCONTINUED";
    category: string;
    meta_title: string;
    meta_description: string;
    meta_keywords: string[];
    meta_image: string;
    images: string[];
    cost_price: number | null;
    compare_at_price: number | null;
    price: number | null;
    sku: string;
    stock_quantity: number;
    low_stock_threshold: number;
    rating_avg: number;
    review_count: number;
    is_featured: boolean;
    created_at: string;
    updated_at: string;
    id: string;
}

export interface ICategory {
    _id: string;
    name: string;
    slug: string;
    parent_id: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export type CouponType = "PERCENTAGE" | "FIXED" | "FREE_SHIPPING";

export interface ICoupon {
    _id: string;
    code: string;
    description: string;
    type: CouponType;
    discount_value: number | null;
    max_discount_amount: number | null;
    min_purchase_amount: number;
    applicable_products: IProduct[];
    applicable_categories: ICategory[];
    usage_limit: number;
    used_count: number;
    per_user_limit: number;
    start_date: string;
    end_date: string;
    is_active: boolean;
    is_featured: boolean;
    created_at: string;
    updated_at: string;
}

export interface ICouponFormData {
    code: string;
    description: string;
    type: CouponType;
    discount_value?: number | null;
    max_discount_amount?: number | null;
    min_purchase_amount: number;
    applicable_products?: string[];
    applicable_categories?: string[];
    usage_limit: number;
    per_user_limit: number;
    start_date: string;
    end_date: string;
    is_active: boolean;
    is_featured: boolean;
}

export interface ICouponUpdateData {
    description?: string;
    discount_value?: number | null;
    max_discount_amount?: number | null;
    min_purchase_amount?: number;
    applicable_products?: string[];
    applicable_categories?: string[];
    usage_limit?: number;
    per_user_limit?: number;
    start_date?: string;
    end_date?: string;
    is_active?: boolean;
    is_featured?: boolean;
}

export interface ICouponMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface ICouponResponse {
    data: ICoupon[];
    meta: ICouponMeta;
}
