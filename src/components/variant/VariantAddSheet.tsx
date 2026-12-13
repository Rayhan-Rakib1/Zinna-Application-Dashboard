import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { HugeiconsIcon } from "@hugeicons/react"
import { Add01Icon, Loading03Icon, PlusSignIcon, Cancel01Icon } from "@hugeicons/core-free-icons"
import { IVariantFormData } from "@/types/variant"
import { CustomFormField, FormFieldType } from "@/components/shared"

interface VariantAddSheetProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSubmit: (e: React.FormEvent) => void
    form: IVariantFormData
    onFormChange: (form: IVariantFormData) => void
    newValue: string
    onNewValueChange: (value: string) => void
    onAddValue: () => void
    onRemoveValue: (index: number) => void
    isSubmitting: boolean
}

export function VariantAddSheet({
    open,
    onOpenChange,
    onSubmit,
    form,
    onFormChange,
    newValue,
    onNewValueChange,
    onAddValue,
    onRemoveValue,
    isSubmitting
}: VariantAddSheetProps) {
    const isDuplicate = form.values.some(v => v.toLowerCase() === newValue.trim().toLowerCase())

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetTrigger asChild>
                <Button className="w-full gap-2 sm:w-auto">
                    <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
                    Add Variant
                </Button>
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
                <form onSubmit={onSubmit}>
                    <SheetHeader>
                        <SheetTitle>Add New Variant</SheetTitle>
                        <SheetDescription>
                            Create a new variant type for your products (e.g., Color, Size, Material)
                        </SheetDescription>
                    </SheetHeader>

                    <div className="flex flex-col gap-6 py-6">
                        <div className="space-y-4">
                            <h4 className="text-sm font-medium text-muted-foreground">Variant Info</h4>
                            <CustomFormField
                                name="name"
                                label="Variant Name"
                                fieldType={FormFieldType.INPUT}
                                placeholder="e.g., Color, Size, Material"
                                value={form.name}
                                onChange={(value) => onFormChange({ ...form, name: value as string })}
                                description="This name will be displayed to customers"
                                required
                            />
                        </div>

                        <Separator />

                        <div className="space-y-4">
                            <h4 className="text-sm font-medium text-muted-foreground">Values</h4>
                            <div className="flex flex-col gap-2">
                                <Label>Variant Values *</Label>
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Add a value (e.g., Red, Large, Cotton)"
                                        value={newValue}
                                        onChange={(e) => onNewValueChange(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault()
                                                onAddValue()
                                            }
                                        }}
                                    />
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="icon"
                                        onClick={onAddValue}
                                        disabled={!newValue.trim()}
                                    >
                                        <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} className="size-4" />
                                    </Button>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Press Enter or click + to add a value
                                </p>

                                {newValue.trim() && isDuplicate && (
                                    <p className="text-xs text-destructive">
                                        This value already exists
                                    </p>
                                )}

                                {form.values.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {form.values.map((value, index) => (
                                            <Badge
                                                key={index}
                                                variant="secondary"
                                                className="gap-1 pr-1"
                                            >
                                                {value}
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon-xs"
                                                    className="size-5 hover:bg-destructive/10 hover:text-destructive"
                                                    onClick={() => onRemoveValue(index)}
                                                >
                                                    <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-3" />
                                                </Button>
                                            </Badge>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {form.values.length === 0 && (
                                <div className="rounded-lg border border-border bg-muted/50 p-3">
                                    <p className="text-sm text-muted-foreground">
                                        Add at least one value to create this variant
                                    </p>
                                </div>
                            )}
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
                        <Button
                            type="submit"
                            disabled={isSubmitting || form.values.length === 0}
                        >
                            {isSubmitting && (
                                <HugeiconsIcon icon={Loading03Icon} strokeWidth={2} className="size-4 animate-spin mr-2" />
                            )}
                            Create Variant
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    )
}
