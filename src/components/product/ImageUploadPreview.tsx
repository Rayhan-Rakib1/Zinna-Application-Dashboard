import { useEffect, useRef } from "react"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { HugeiconsIcon } from "@hugeicons/react"
import { Upload01Icon, Cancel01Icon } from "@hugeicons/core-free-icons"
import { toast } from "sonner"
import {
    formatFileSize,
    getImageUploadValidationError,
    IMAGE_UPLOAD_SIZE_LABEL,
} from "@/lib/upload-limits"

interface ImageUploadPreviewProps {
    files: File[];
    existingImages?: string[];
    onFileSelect: (files: File[]) => void;
    onRemoveFile: (index: number) => void;
    onRemoveExisting?: (index: number) => void;
    maxFiles?: number;
    accept?: string;
    label?: string;
    helperText?: string;
}

export function ImageUploadPreview({
    files,
    existingImages = [],
    onFileSelect,
    onRemoveFile,
    onRemoveExisting,
    maxFiles = 10,
    accept = "image/jpeg,image/jpg,image/png,image/webp",
    label = "Product Images",
    helperText = `Upload up to 10 images. JPG, PNG, or WebP up to ${IMAGE_UPLOAD_SIZE_LABEL}.`
}: ImageUploadPreviewProps) {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const blobUrlsRef = useRef<Map<File, string>>(new Map());

    useEffect(() => {
        const currentMap = blobUrlsRef.current;
        const newMap = new Map<File, string>();

        for (const file of files) {
            const existingUrl = currentMap.get(file);
            if (existingUrl) {
                newMap.set(file, existingUrl);
                currentMap.delete(file);
            } else {
                newMap.set(file, URL.createObjectURL(file));
            }
        }

        for (const [, url] of currentMap) {
            URL.revokeObjectURL(url);
        }

        blobUrlsRef.current = newMap;
    }, [files]);

    useEffect(() => {
        return () => {
            for (const [, url] of blobUrlsRef.current) {
                URL.revokeObjectURL(url);
            }
            blobUrlsRef.current.clear();
        };
    }, []);

    const getBlobUrl = (file: File) => blobUrlsRef.current.get(file) || '';

    const handleFileSelect = (selectedFiles: FileList | null) => {
        if (!selectedFiles) return;

        const validFiles: File[] = [];
        const errors: string[] = [];

        Array.from(selectedFiles).forEach((file) => {
            const error = getImageUploadValidationError(file);
            if (error) {
                errors.push(error);
                return;
            }

            validFiles.push(file);
        });

        if (errors.length > 0) {
            toast.error(errors[0]);
        }

        if (validFiles.length > 0) {
            onFileSelect(validFiles);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const droppedFiles = e.dataTransfer.files;
        if (droppedFiles.length > 0) {
            handleFileSelect(droppedFiles);
        }
    };

    const totalImages = files.length + existingImages.length;
    const canAddMore = totalImages < maxFiles;

    return (
        <div className="space-y-3">
            <Label>{label}</Label>

            {/* Existing Images */}
            {existingImages.length > 0 && (
                <div className="grid grid-cols-4 gap-3">
                    {existingImages.map((image, index) => (
                        <div key={`existing-${index}`} className="relative group aspect-square">
                            <img
                                src={image}
                                alt={`Existing ${index + 1}`}
                                className="w-full h-full object-cover rounded-lg border"
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                                <button
                                    type="button"
                                    onClick={() => onRemoveExisting?.(index)}
                                    className="p-1.5 bg-white rounded-full text-red-500 hover:bg-red-50 transition-colors"
                                >
                                    <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-4" />
                                </button>
                            </div>
                            <div className="absolute top-1 left-1">
                                <Badge variant="secondary" className="text-[10px] h-5">Saved</Badge>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* New Files Preview */}
            {files.length > 0 && (
                <div className="grid grid-cols-4 gap-3">
                    {files.map((file, index) => (
                        <div key={`new-${index}`} className="relative group">
                            <div className="aspect-square rounded-lg border bg-muted overflow-hidden">
                                <img
                                    src={getBlobUrl(file)}
                                    alt={file.name}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => onRemoveFile(index)}
                                className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                            >
                                <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-3" />
                            </button>
                            <div className="mt-1">
                                <p className="text-xs truncate text-muted-foreground" title={file.name}>
                                    {file.name.length > 20 ? `${file.name.slice(0, 20)}...` : file.name}
                                </p>
                                <p className="text-[10px] text-muted-foreground">
                                    {formatFileSize(file.size)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Upload Zone */}
            {canAddMore && (
                <div
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 hover:border-muted-foreground/50 transition-colors cursor-pointer bg-muted/30"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={(e) => {
                            handleFileSelect(e.target.files);
                            e.target.value = "";
                        }}
                        accept={accept}
                        multiple
                        className="hidden"
                    />
                    <div className="flex flex-col items-center gap-2 text-center">
                        <div className="p-3 bg-background rounded-full shadow-sm">
                            <HugeiconsIcon icon={Upload01Icon} strokeWidth={2} className="size-6 text-muted-foreground" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm font-medium">Click to upload or drag and drop</p>
                            <p className="text-xs text-muted-foreground">{helperText}</p>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {maxFiles - totalImages} slots remaining
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
