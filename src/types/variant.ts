export interface IVariant {
    _id: string;
    name: string;
    values: string[];
    createdAt: string;
    updatedAt: string;
}

export interface IVariantFormData {
    name: string;
    values: string[];
}

export interface IVariantUpdateData {
    values: string[];
}
