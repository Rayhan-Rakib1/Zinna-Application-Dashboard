import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, Folder01Icon, ArrowDown02Icon, ArrowRight01Icon as ArrowRightIcon } from "@hugeicons/core-free-icons"
import { ICategoryWithChildren } from "@/types/category"
import { cn } from "@/lib/utils"

interface CategoryTreeCheckboxProps {
    category: ICategoryWithChildren
    level: number
    selectedIds: string[]
    onToggle: (id: string, checked: boolean) => void
    isLastChild?: boolean
    parentChain?: boolean[]
}

export function CategoryTreeCheckbox({
    category,
    level,
    selectedIds,
    onToggle,
    isLastChild = false,
    parentChain = []
}: CategoryTreeCheckboxProps) {
    const hasChildren = category.children && category.children.length > 0
    const children = category.children || []
    const [isExpanded, setIsExpanded] = useState(true)
    const isSelected = selectedIds.includes(category._id)

    return (
        <div>
            <div className={cn(
                "group flex items-center gap-2 py-2 hover:bg-muted/30 transition-colors rounded-md",
                level === 0 && "bg-muted/10"
            )}>
                {/* Tree indentation with lines */}
                <div className="flex items-center">
                    {parentChain.map((isParentLast, idx) => (
                        <div
                            key={idx}
                            className="w-5 h-full flex items-center justify-center"
                        >
                            {isParentLast ? (
                                <div className="w-px h-full bg-transparent" />
                            ) : (
                                <div className="w-px h-full bg-border/50" />
                            )}
                        </div>
                    ))}
                    {level > 0 && (
                        <div className="flex items-center justify-center w-5">
                            <div className={cn(
                                "w-2.5 h-px bg-border/50",
                                isLastChild ? "rounded-l" : ""
                            )} />
                            <div className={cn(
                                "w-px h-4",
                                isLastChild ? "bg-transparent" : "bg-border/50"
                            )} />
                        </div>
                    )}
                </div>

                {/* Expand/Collapse toggle button */}
                {hasChildren ? (
                    <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="size-6 p-0 hover:bg-muted shrink-0"
                    >
                        <HugeiconsIcon
                            icon={isExpanded ? ArrowDown02Icon : ArrowRightIcon}
                            strokeWidth={2}
                            className="size-3.5 transition-transform duration-200"
                        />
                    </Button>
                ) : (
                    <div className="w-6 shrink-0" />
                )}

                {/* Checkbox */}
                <Checkbox
                    id={`category-${category._id}`}
                    checked={isSelected}
                    onCheckedChange={(checked) => onToggle(category._id, checked as boolean)}
                    className="shrink-0"
                />

                {/* Category icon based on level */}
                <div className={cn(
                        "flex items-center justify-center size-6 rounded-md shrink-0",
                        level === 0
                            ? "bg-primary/10 text-primary"
                            : hasChildren
                            ? "bg-muted text-foreground"
                            : "bg-muted/60 text-muted-foreground"
                )}>
                    <HugeiconsIcon
                        icon={hasChildren ? Folder01Icon : ArrowDown01Icon}
                        strokeWidth={2}
                        className="size-3"
                    />
                </div>

                {/* Category name */}
                <Label
                    htmlFor={`category-${category._id}`}
                    className="cursor-pointer text-sm font-medium flex-1 truncate"
                >
                    {category.name}
                </Label>
            </div>

            {/* Render children recursively when expanded */}
            {isExpanded && children.map((child, idx) => (
                <CategoryTreeCheckbox
                    key={child._id}
                    category={child}
                    level={level + 1}
                    selectedIds={selectedIds}
                    onToggle={onToggle}
                    isLastChild={idx === children.length - 1}
                    parentChain={[...parentChain, isLastChild]}
                />
            ))}
        </div>
    )
}
