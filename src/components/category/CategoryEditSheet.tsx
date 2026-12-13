import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { HugeiconsIcon } from "@hugeicons/react"
import { Loading03Icon } from "@hugeicons/core-free-icons"
import { ICategoryUpdateData, ICategoryWithChildren } from "@/types/category"
import { CustomFormField, FormFieldType } from "@/components/shared"
import { SingleImageUpload } from "@/components/product"

interface CategoryEditSheetProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSubmit: (e: React.FormEvent) => void
    form: ICategoryUpdateData
    onFormChange: (form: ICategoryUpdateData) => void
    isSubmitting: boolean
    selectedCategory: ICategoryWithChildren | null
    existingImage?: string
    imageFile: File | null
    onImageFileChange: (file: File | null) => void
    onRemoveExistingImage?: () => void
}

export function CategoryEditSheet({
    open,
    onOpenChange,
    onSubmit,
    form,
    onFormChange,
    isSubmitting,
    selectedCategory,
    existingImage,
    imageFile,
    onImageFileChange,
    onRemoveExistingImage
}: CategoryEditSheetProps) {
    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="overflow-y-auto sm:max-w-lg">
                <form onSubmit={onSubmit}>
                    <SheetHeader>
                        <SheetTitle>Edit Category</SheetTitle>
                        <SheetDescription>
                            Update category information
                        </SheetDescription>
                    </SheetHeader>

                    <div className="flex flex-col gap-6 py-6">
                        <div className="space-y-4">
                            <h4 className="text-sm font-medium text-muted-foreground">Details</h4>
                            <CustomFormField
                                name="name"
                                label="Name"
                                fieldType={FormFieldType.INPUT}
                                placeholder="Enter category name"
                                value={form.name}
                                onChange={(value) => onFormChange({ ...form, name: value as string })}
                                required
                            />
                            {selectedCategory && (
                                <div className="space-y-2">
                                    <Label className="text-sm">Slug</Label>
                                    <div className="flex items-center gap-2 rounded-md border border-dashed bg-muted/50 px-3 py-2">
                                        <code className="text-sm">{selectedCategory.slug}</code>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Slug cannot be changed after creation
                                    </p>
                                </div>
                            )}
                        </div>

                        <Separator />

                        <div className="space-y-4">
                            <h4 className="text-sm font-medium text-muted-foreground">Settings</h4>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <CustomFormField
                                    name="is_active"
                                    label="Status"
                                    fieldType={FormFieldType.SELECT}
                                    value={form.is_active ? "active" : "inactive"}
                                    onChange={(value) => onFormChange({ ...form, is_active: value === "active" })}
                                    options={[
                                        { label: "Active", value: "active" },
                                        { label: "Inactive", value: "inactive" }
                                    ]}
                                />
                                <div className="space-y-2">
                                    <Label>Featured</Label>
                                    <div className="flex items-center gap-2 h-10">
                                        <Checkbox
                                            id="edit-featured"
                                            checked={form.is_featured || false}
                                            onCheckedChange={(checked) => onFormChange({ ...form, is_featured: checked as boolean })}
                                        />
                                        <Label htmlFor="edit-featured" className="cursor-pointer text-sm">
                                            Mark as featured
                                        </Label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-4">
                            <h4 className="text-sm font-medium text-muted-foreground">Image</h4>
                            <SingleImageUpload
                                file={imageFile}
                                existingImage={existingImage || undefined}
                                onFileSelect={onImageFileChange}
                                onRemoveExisting={onRemoveExistingImage}
                                label="Category Image"
                                helperText="JPG, PNG, or WebP up to 5MB"
                            />
                        </div>
                    </div>

                    <SheetFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && (
                                <HugeiconsIcon icon={Loading03Icon} strokeWidth={2} className="size-4 animate-spin mr-2" />
                            )}
                            Update Category
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    )
}
