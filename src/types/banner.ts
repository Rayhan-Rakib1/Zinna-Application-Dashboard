export const BANNER_POSITIONS = ["hero_banner", "lookbook_image", "promotional_banner"] as const;

export type BannerPosition = (typeof BANNER_POSITIONS)[number];

export interface IBanner {
    _id: string;
    title: string;
    image: string;
    image_desktop?: string | null;
    link?: string | null;
    position: BannerPosition;
    display_order: number;
    is_active: boolean;
    start_date?: string | null;
    end_date?: string | null;
    created_at: string;
    updated_at: string;
}

export interface IBannerGroup {
    position: BannerPosition;
    banners: IBanner[];
}

export interface IBannerFormData {
    title: string;
    link?: string;
    position: BannerPosition;
    display_order: number;
    is_active: boolean;
    start_date?: string;
    end_date?: string;
}

export type IBannerUpdateData = Partial<IBannerFormData> & {
    remove_image_desktop?: boolean;
};
