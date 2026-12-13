import type { IProduct, IProductVariant } from "@/types/product";

export type LandingPageStatus = "DRAFT" | "ACTIVE" | "PAUSED" | "ARCHIVED";
export type LandingDeliveryChargeType = "FIXED" | "FREE";

export interface ILandingPageOffer {
    _id?: string;
    product: string | IProduct;
    variant?: string | IProductVariant | null;
    title?: string | null;
    subtitle?: string | null;
    badge?: string | null;
    quantity: number;
    unit_price?: number | null;
    compare_at_price?: number | null;
    is_default: boolean;
    sort_order: number;
}

export interface ILandingPage {
    _id: string;
    title: string;
    slug: string;
    status: LandingPageStatus;
    hero_title: string;
    hero_subtitle?: string | null;
    offer_badge?: string | null;
    description?: string | null;
    cta_label: string;
    video_url?: string | null;
    proof_image_url?: string | null;
    guarantee_text?: string | null;
    benefits: string[];
    warnings: string[];
    offers: ILandingPageOffer[];
    delivery_charge_type: LandingDeliveryChargeType;
    delivery_charge: number;
    starts_at?: string | null;
    ends_at?: string | null;
    max_orders_per_session: number;
    min_submit_interval_seconds: number;
    created_at: string;
    updated_at: string;
}

export interface ILandingPageOfferPayload {
    product: string;
    variant?: string;
    title?: string;
    subtitle?: string;
    badge?: string;
    quantity: number;
    unit_price?: number;
    compare_at_price?: number;
    is_default?: boolean;
    sort_order?: number;
}

export interface ILandingPagePayload {
    title: string;
    slug?: string;
    status?: LandingPageStatus;
    hero_title: string;
    hero_subtitle?: string;
    offer_badge?: string;
    description?: string;
    cta_label?: string;
    video_url?: string;
    proof_image_url?: string;
    guarantee_text?: string;
    benefits?: string[];
    warnings?: string[];
    offers: ILandingPageOfferPayload[];
    delivery_charge_type: LandingDeliveryChargeType;
    delivery_charge?: number;
    starts_at?: string | null;
    ends_at?: string | null;
    max_orders_per_session?: number;
    min_submit_interval_seconds?: number;
}

export interface ILandingPageMeta {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
}

export interface ILandingPageResponse {
    data: ILandingPage[];
    meta: ILandingPageMeta;
}

export interface ILandingPageFilters {
    page?: number;
    limit?: number;
    status?: LandingPageStatus | "ALL";
    searchTerm?: string;
}
