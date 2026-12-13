import { useEffect, useMemo } from "react"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { HugeiconsIcon } from "@hugeicons/react"
import { Image01Icon, Cancel01Icon } from "@hugeicons/core-free-icons"
import { toast } from "sonner"
import {
    formatFileSize,
    getImageUploadValidationError,
    IMAGE_UPLOAD_SIZE_LABEL,
} from "@/lib/upload-limits"

interface SingleImageUploadProps {
    file: File | null;
    existingImage?: string;
    onFileSelect: (file: File | null) => void;
    onRemoveExisting?: () => void;
    label?: string;
    helperText?: string;
}

export function SingleImageUpload({
    file,
    existingImage,
    onFileSelect,
    onRemoveExisting,
    label = "Meta Image",
    helperText = `Recommended size: 1200x630px. Max ${IMAGE_UPLOAD_SIZE_LABEL}.`
}: SingleImageUploadProps) {
    const blobUrl = useMemo(() => file ? URL.createObjectURL(file) : null, [file]);

    useEffect(() => {
        return () => {
            if (blobUrl) URL.revokeObjectURL(blobUrl);
        };
    }, [blobUrl]);

    const previewUrl = blobUrl || existingImage || null;

    const handleFileSelect = (selectedFile: File | null) => {
        if (!selectedFile) {
            onFileSelect(null);
            return;
        }

        const error = getImageUploadValidationError(selectedFile);
        if (error) {
            toast.error(error);
            return;
        }

        onFileSelect(selectedFile);
    };

    const handleRemove = () => {
        if (file) {
            onFileSelect(null);
            return;
        }

        if (existingImage) {
            onRemoveExisting?.();
            return;
        }

        onFileSelect(null);
    };

    return (
        <div className="space-y-3">
            <Label>{label}</Label>

            {previewUrl ? (
                <div className="relative group w-fit">
                    <div className="aspect-video w-64 rounded-lg border bg-muted overflow-hidden">
                        <img
                            src={previewUrl}
                            alt={label}
                            className="w-full h-full object-contain"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={handleRemove}
                        className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-full opacity-100 shadow-sm hover:bg-red-600 transition-colors"
                    >
                        <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-3.5" />
                    </button>
                    {file && (
                        <div className="mt-2 space-y-1">
                            <p className="text-xs truncate text-muted-foreground max-w-64" title={file.name}>
                                {file.name}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                                {formatFileSize(file.size)}
                            </p>
                        </div>
                    )}
                    {!file && existingImage && (
                        <div className="mt-1">
                            <Badge variant="secondary" className="text-[10px] h-5">Saved Image</Badge>
                        </div>
                    )}
                </div>
            ) : (
                <label className="flex flex-col items-center justify-center w-64 aspect-video border-2 border-dashed border-muted-foreground/25 rounded-lg cursor-pointer hover:border-muted-foreground/50 transition-colors bg-muted/30">
                    <input
                        type="file"
                        onChange={(e) => {
                            handleFileSelect(e.target.files?.[0] || null);
                            e.target.value = "";
                        }}
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        className="hidden"
                    />
                    <div className="flex flex-col items-center gap-2 p-4 text-center">
                        <HugeiconsIcon icon={Image01Icon} strokeWidth={2} className="size-8 text-muted-foreground" />
                        <div className="space-y-1">
                            <p className="text-sm font-medium">Click to upload</p>
                            <p className="text-xs text-muted-foreground">{helperText}</p>
                        </div>
                    </div>
                </label>
            )}
        </div>
    );
}
