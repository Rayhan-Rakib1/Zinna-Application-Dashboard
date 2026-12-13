import { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { HugeiconsIcon } from "@hugeicons/react"
import { Add01Icon } from "@hugeicons/core-free-icons"

interface EmptyStateProps {
    title: string
    description?: string
    icon?: typeof Add01Icon
    actionLabel?: string
    onAction?: () => void
    children?: ReactNode
}

export function EmptyState({
    title,
    description,
    icon,
    actionLabel,
    onAction,
    children,
}: EmptyStateProps) {
    const IconComponent = icon

    return (
        <div className="flex min-h-72 flex-col items-center justify-center gap-4 p-6 text-center sm:min-h-80">
            {IconComponent && (
                <div className="flex size-14 items-center justify-center rounded-xl border bg-muted/40">
                    <HugeiconsIcon icon={IconComponent} strokeWidth={2} className="size-7 text-primary" />
                </div>
            )}
            <div className="text-center">
                <p className="font-medium text-foreground">{title}</p>
                {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
            </div>
            {actionLabel && onAction && (
                <Button variant="outline" onClick={onAction} className="gap-2">
                    <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
                    {actionLabel}
                </Button>
            )}
            {children}
        </div>
    )
}
