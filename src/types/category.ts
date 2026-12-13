export interface ICategory {
    _id: string;
    name: string;
    slug: string;
    parent_id?: string | null;
    category_image?: string | null;
    is_active: boolean;
    is_featured?: boolean;
    created_at: string;
    updated_at: string;
}

export interface ICategoryWithChildren extends ICategory {
    children?: ICategoryWithChildren[];
}

export interface ICategoryFormData {
    name: string;
    slug: string;
    parent_id?: string;
    category_image?: string;
    is_active?: boolean;
    is_featured?: boolean;
}

export interface ICategoryUpdateData {
    name: string;
    is_active: boolean;
    category_image?: string;
    is_featured?: boolean;
}
