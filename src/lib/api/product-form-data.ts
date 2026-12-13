import {
    IProductFormData,
    IProductImageUpdateMeta,
    IProductUpdateData,
} from "@/types/product";

export interface ProductUploadFiles {
    images?: File[];
    meta_image?: File | null;
}

export function buildCreateProductFormData(data: IProductFormData, files?: ProductUploadFiles) {
    const formData = new FormData();

    appendRequiredProductFields(formData, data);
    appendSpecification(formData, data);
    appendSimpleProductFields(formData, data);
    appendVariableProductFields(formData, data);
    appendSharedOptionalFields(formData, data);
    appendProductHighlightFields(formData, data);
    appendUploadFiles(formData, files);

    return formData;
}

export function buildUpdateProductFormData(
    data: IProductUpdateData,
    files?: ProductUploadFiles,
    imageMeta?: IProductImageUpdateMeta,
) {
    const formData = new FormData();

    appendUpdatedIdentityFields(formData, data);
    appendUpdatedCommerceFields(formData, data);
    appendProductHighlightFields(formData, data, true);
    appendUpdatedSeoFields(formData, data);
    appendImageUpdateMeta(formData, imageMeta);
    appendUploadFiles(formData, files);

    return formData;
}

function appendRequiredProductFields(formData: FormData, data: IProductFormData) {
    formData.append('name', data.name);
    formData.append('slug', data.slug);
    formData.append('description', data.description);
    formData.append('type', data.type);
    formData.append('status', data.status);
    formData.append('category', data.category);
}

function appendUpdatedIdentityFields(formData: FormData, data: IProductUpdateData) {
    if (data.name) formData.append('name', data.name);
    if (data.slug) formData.append('slug', data.slug);
    if (data.description) formData.append('description', data.description);
    if (data.type) formData.append('type', data.type);
    if (data.status) formData.append('status', data.status);
    if (data.category) formData.append('category', data.category);
    if (data.specification !== undefined) {
        formData.append('specification', JSON.stringify(getCleanSpecification(data) || []));
    }
}

function appendSpecification(formData: FormData, data: IProductFormData) {
    const specification = getCleanSpecification(data);
    if (specification?.length) {
        formData.append('specification', JSON.stringify(specification));
    }
}

function getCleanSpecification(data: IProductFormData | IProductUpdateData) {
    return data.specification
        ?.map((item) => ({
            key: item.key.trim(),
            value: item.value.trim(),
        }))
        .filter((item) => item.key && item.value);
}

function appendSimpleProductFields(formData: FormData, data: IProductFormData | IProductUpdateData) {
    if (data.type !== 'SIMPLE') return;

    if (data.cost_price !== undefined) formData.append('cost_price', String(data.cost_price));
    if (data.price !== undefined) formData.append('price', String(data.price));
    if (data.compare_at_price !== undefined) formData.append('compare_at_price', String(data.compare_at_price));
    if (data.sku) formData.append('sku', data.sku);
    if (data.stock_quantity !== undefined) formData.append('stock_quantity', String(data.stock_quantity));
}

function appendUpdatedCommerceFields(formData: FormData, data: IProductUpdateData) {
    if (data.cost_price !== undefined) formData.append('cost_price', String(data.cost_price));
    if (data.price !== undefined) formData.append('price', String(data.price));
    if (data.compare_at_price !== undefined) formData.append('compare_at_price', String(data.compare_at_price));
    if (data.sku !== undefined) formData.append('sku', data.sku);
    if (data.stock_quantity !== undefined) formData.append('stock_quantity', String(data.stock_quantity));

    appendVariableProductFields(formData, data);
    appendSharedOptionalFields(formData, data);
}

function appendVariableProductFields(formData: FormData, data: IProductFormData | IProductUpdateData) {
    if (data.type === 'VARIABLE' && data.variants?.length) {
        formData.append('variants', JSON.stringify(data.variants));
    }
}

function appendSharedOptionalFields(formData: FormData, data: IProductFormData | IProductUpdateData) {
    if (data.low_stock_threshold !== undefined) {
        formData.append('low_stock_threshold', String(data.low_stock_threshold));
    }
    if (data.meta_title) formData.append('meta_title', data.meta_title);
    if (data.meta_description) formData.append('meta_description', data.meta_description);
    if (data.meta_keywords?.length) formData.append('meta_keywords', JSON.stringify(data.meta_keywords));
    if (data.tag?.length) formData.append('tag', JSON.stringify(data.tag));
}

function appendUpdatedSeoFields(formData: FormData, data: IProductUpdateData) {
    if (data.meta_title !== undefined) formData.append('meta_title', data.meta_title);
    if (data.meta_description !== undefined) formData.append('meta_description', data.meta_description);
    if (data.meta_keywords !== undefined) formData.append('meta_keywords', JSON.stringify(data.meta_keywords));
    if (data.tag !== undefined) formData.append('tag', JSON.stringify(data.tag));
}

function appendProductHighlightFields(formData: FormData, data: IProductFormData | IProductUpdateData, isUpdate = false) {
    appendBooleanField(formData, 'is_featured', data.is_featured, isUpdate);
    appendBooleanField(formData, 'is_new_arrival', data.is_new_arrival, isUpdate);
    appendTextField(formData, 'new_arrival_start', data.new_arrival_start, isUpdate);
    appendTextField(formData, 'new_arrival_end', data.new_arrival_end, isUpdate);
    appendNumberField(formData, 'new_arrival_sort_order', data.new_arrival_sort_order, isUpdate);
    appendTextField(formData, 'arrival_date', data.arrival_date, isUpdate);
}

function appendBooleanField(formData: FormData, key: string, value: boolean | undefined, isUpdate: boolean) {
    if (!isUpdate || value !== undefined) formData.append(key, String(value || false));
}

function appendTextField(formData: FormData, key: string, value: string | null | undefined, isUpdate: boolean) {
    if (!isUpdate || value !== undefined) formData.append(key, value || '');
}

function appendNumberField(formData: FormData, key: string, value: number | undefined, isUpdate: boolean) {
    if (!isUpdate || value !== undefined) formData.append(key, String(value || 0));
}

function appendImageUpdateMeta(formData: FormData, imageMeta?: IProductImageUpdateMeta) {
    if (imageMeta?.existing_images !== undefined) {
        formData.append('existing_images', JSON.stringify(imageMeta.existing_images));
    }
    if (imageMeta?.removed_images !== undefined) {
        formData.append('removed_images', JSON.stringify(imageMeta.removed_images));
    }
}

function appendUploadFiles(formData: FormData, files?: ProductUploadFiles) {
    files?.images?.forEach((file) => {
        formData.append('images', file);
    });

    if (files?.meta_image) {
        formData.append('meta_image', files.meta_image);
    }
}
