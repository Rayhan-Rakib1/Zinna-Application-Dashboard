import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { HugeiconsIcon } from "@hugeicons/react"
import { PencilEdit02Icon, Delete02Icon, Tag01Icon, ColorsIcon } from "@hugeicons/core-free-icons"
import { IVariant } from "@/types/variant"

interface VariantListProps {
    variants: IVariant[]
    onEdit: (variant: IVariant) => void
    onDelete: (variant: IVariant) => void
}

export function VariantList({ variants, onEdit, onDelete }: VariantListProps) {
    if (variants.length === 0) {
        return (
            <div className="flex min-h-72 flex-col items-center justify-center gap-4 p-6 text-center">
                <div className="flex size-14 items-center justify-center rounded-xl border bg-muted/40">
                    <HugeiconsIcon icon={ColorsIcon} strokeWidth={2} className="size-7 text-primary" />
                </div>
                <div className="text-center">
                    <p className="text-muted-foreground">No variants found</p>
                    <p className="text-sm text-muted-foreground/60">
                        Create variants to define product attributes
                    </p>
                </div>
            </div>
        )
    }

    return (
        <div className="divide-y divide-border/50">
            {variants.map((variant) => (
                <div
                    key={variant._id}
                    className="group flex flex-col gap-3 px-3 py-4 transition-colors hover:bg-muted/30 md:flex-row md:items-center md:px-4"
                >
                    {/* Variant Icon & Name */}
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="flex items-center justify-center size-9 rounded-md bg-primary/10 text-primary shrink-0">
                            <HugeiconsIcon icon={Tag01Icon} strokeWidth={2} className="size-4" />
                        </div>
                        <div className="min-w-0">
                            <span className="font-medium text-sm truncate block">{variant.name}</span>
                            <span className="text-xs text-muted-foreground">ID: {variant._id.slice(-6)}</span>
                        </div>
                    </div>

                    {/* Values */}
                    <div className="w-full min-w-0 md:flex-1">
                        <div className="flex flex-wrap gap-1.5">
                            {variant.values.slice(0, 6).map((value, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs font-normal">
                                    {value}
                                </Badge>
                            ))}
                            {variant.values.length > 6 && (
                                <Badge variant="secondary" className="text-xs">
                                    +{variant.values.length - 6} more
                                </Badge>
                            )}
                        </div>
                    </div>

                    {/* Count */}
                    <div className="hidden md:block w-24 text-right shrink-0">
                        <Badge variant="secondary" className="text-xs">
                            {variant.values.length} value{variant.values.length !== 1 ? 's' : ''}
                        </Badge>
                    </div>

                    {/* Actions */}
                    <div className="flex w-full items-center justify-end gap-1 shrink-0 transition-opacity md:w-auto md:opacity-0 md:group-hover:opacity-100">
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => onEdit(variant)}
                            className="hover:bg-muted hover:text-primary size-8"
                        >
                            <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={2} className="size-4" />
                            <span className="sr-only">Edit variant</span>
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => onDelete(variant)}
                            className="hover:bg-muted hover:text-destructive size-8"
                        >
                            <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="size-4" />
                            <span className="sr-only">Delete variant</span>
                        </Button>
                    </div>
                </div>
            ))}
        </div>
    )
}
