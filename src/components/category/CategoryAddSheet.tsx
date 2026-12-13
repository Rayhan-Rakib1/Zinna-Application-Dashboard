import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { HugeiconsIcon } from "@hugeicons/react"
import { Add01Icon, Loading03Icon } from "@hugeicons/core-free-icons"
import { ICategoryFormData, ICategoryWithChildren } from "@/types/category"
import { CustomFormField, FormFieldType } from "@/components/shared"
import { SingleImageUpload } from "@/components/product"

interface CategoryAddSheetProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSubmit: (e: React.FormEvent) => void
    form: ICategoryFormData
    onFormChange: (form: ICategoryFormData) => void
    isSubmitting: boolean
    categories: ICategoryWithChildren[]
    imageFile: File | null
    onImageFileChange: (file: File | null) => void
}

export function CategoryAddSheet({
    open,
    onOpenChange,
    onSubmit,
    form,
    onFormChange,
    isSubmitting,
    categories,
    imageFile,
    onImageFileChange
}: CategoryAddSheetProps) {
    const handleNameChange = (name: string) => {
        const slug = name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
        onFormChange({ ...form, name, slug })
    }

    const flattenCategories = (cats: ICategoryWithChildren[], prefix = ''): { _id: string, name: string }[] => {
        const result: { _id: string, name: string }[] = []
        for (const cat of cats) {
            result.push({ _id: cat._id, name: prefix + cat.name })
            if (cat.children && cat.children.length > 0) {
                result.push(...flattenCategories(cat.children, prefix + '  '))
            }
        }
        return result
    }

    const flatCategories = flattenCategories(categories)

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetTrigger asChild>
                <Button className="w-full gap-2 sm:w-auto">
                    <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
                    Add Category
                </Button>
            </SheetTrigger>
            <SheetContent className="overflow-y-auto sm:max-w-lg">
                <form onSubmit={onSubmit}>
                    <SheetHeader>
                        <SheetTitle>Add New Category</SheetTitle>
                        <SheetDescription>
                            Create a new category for your products
                        </SheetDescription>
                    </SheetHeader>

                    <div className="flex flex-col gap-6 py-6">
                        <div className="space-y-4">
                            <h4 className="text-sm font-medium text-muted-foreground">Details</h4>
                            <CustomFormField
                                name="name"
                                label="Name"
                                fieldType={FormFieldType.INPUT}
                                placeholder="e.g., Sarees, Kurtis"
                                value={form.name}
                                onChange={(value) => handleNameChange(value as string)}
                                required
                            />
                            <CustomFormField
                                name="slug"
                                label="Slug"
                                fieldType={FormFieldType.INPUT}
                                placeholder="category-slug"
                                value={form.slug}
                                onChange={(value) => onFormChange({ ...form, slug: value as string })}
                                description="Auto-generated from name, but you can customize it"
                                required
                            />
                            <CustomFormField
                                name="parent_id"
                                label="Parent Category"
                                fieldType={FormFieldType.SELECT}
                                value={form.parent_id || ""}
                                onChange={(value) => onFormChange({ ...form, parent_id: (value as string) || undefined })}
                                placeholder="Select parent category (optional)"
                                options={[
                                    { label: "None (Root Category)", value: "" },
                                    ...flatCategories.map(cat => ({ label: cat.name, value: cat._id }))
                                ]}
                            />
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
                                            id="add-featured"
                                            checked={form.is_featured || false}
                                            onCheckedChange={(checked) => onFormChange({ ...form, is_featured: checked as boolean })}
                                        />
                                        <Label htmlFor="add-featured" className="cursor-pointer text-sm">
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
                                onFileSelect={onImageFileChange}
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
                            Create Category
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    )
}
