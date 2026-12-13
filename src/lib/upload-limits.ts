export const MAX_IMAGE_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024;
export const IMAGE_UPLOAD_SIZE_LABEL = "5 MB";

export const ALLOWED_IMAGE_MIME_TYPES = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
];

export function formatFileSize(bytes: number) {
    if (bytes >= 1024 * 1024) {
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }

    return `${(bytes / 1024).toFixed(1)} KB`;
}

export function getImageUploadValidationError(file: File) {
    if (file.size > MAX_IMAGE_UPLOAD_SIZE_BYTES) {
        return `${file.name} is ${formatFileSize(file.size)}. Maximum image size is ${IMAGE_UPLOAD_SIZE_LABEL}.`;
    }

    if (file.type && !ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
        return `${file.name} must be a JPG, PNG, or WebP image.`;
    }

    return null;
}
