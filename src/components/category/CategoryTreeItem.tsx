import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, Folder01Icon, ArrowDown02Icon, ArrowRight01Icon, PlusSignIcon, PencilEdit02Icon, Delete02Icon, StarIcon } from "@hugeicons/core-free-icons"
import { ICategoryWithChildren } from "@/types/category"
import { cn, getImageUrl } from "@/lib/utils"

interface CategoryTreeItemProps {
    category: ICategoryWithChildren
    level: number
    onEdit: (category: ICategoryWithChildren) => void
    onDelete: (category: ICategoryWithChildren) => void
    onAddChild: (parentCategory: ICategoryWithChildren) => void
    onToggleFeatured?: (category: ICategoryWithChildren) => void
    isLastChild?: boolean
    parentChain?: boolean[]
}

export function CategoryTreeItem({
    category,
    level,
    onEdit,
    onDelete,
    onAddChild,
    onToggleFeatured,
    isLastChild = false,
    parentChain = []
}: CategoryTreeItemProps) {
    const hasChildren = category.children && category.children.length > 0
    const children = category.children || []
    const [isExpanded, setIsExpanded] = useState(true)

    return (
        <>
            <div className={cn(
                "group grid grid-cols-[auto_1fr] gap-3 border-b border-border/50 px-3 py-3 transition-colors hover:bg-muted/30 md:flex md:items-center md:gap-2 md:px-4",
                level === 0 && "bg-muted/20"
            )}>
                {/* Tree indentation with lines */}
                <div className="hidden items-center md:flex">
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
                                "w-px h-3",
                                isLastChild ? "bg-transparent" : "bg-border/50"
                            )} />
                        </div>
                    )}
                </div>

                {/* Expand/Collapse toggle button */}
                <div className="flex items-center gap-2 md:contents">
                {hasChildren ? (
                    <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="size-6 p-0 hover:bg-muted shrink-0"
                    >
                        <HugeiconsIcon
                            icon={isExpanded ? ArrowDown02Icon : ArrowRight01Icon}
                            strokeWidth={2}
                            className={cn(
                                "size-3.5 transition-transform duration-200",
                                !isExpanded && "rotate-0"
                            )}
                        />
                    </Button>
                ) : (
                    <div className="w-6 shrink-0" />
                )}

                {category.category_image ? (
                    <img
                        src={getImageUrl(category.category_image)}
                        alt={category.name}
                        className="size-7 rounded-md object-cover border shrink-0"
                    />
                ) : (
                    <div className={cn(
                        "flex items-center justify-center size-7 rounded-md shrink-0",
                        level === 0
                            ? "bg-primary/10 text-primary"
                            : hasChildren
                                ? "bg-muted text-foreground"
                                : "bg-muted/60 text-muted-foreground"
                    )}>
                        <HugeiconsIcon
                            icon={hasChildren ? Folder01Icon : ArrowDown01Icon}
                            strokeWidth={2}
                            className="size-3.5"
                        />
                    </div>
                )}
                </div>

                {/* Category info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <span className="font-medium text-sm truncate">{category.name}</span>
                        {category.is_featured && (
                            <HugeiconsIcon icon={StarIcon} strokeWidth={2} className="size-3.5 text-amber-500 fill-amber-500 shrink-0" />
                        )}
                        {hasChildren && (
                            <Badge variant="outline" className="text-xs shrink-0 h-5 px-1.5">
                                {children.length}
                            </Badge>
                        )}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                        <code className="bg-muted px-1 py-0.5 rounded text-[10px]">{category.slug}</code>
                        <span className="md:hidden">
                            {new Date(category.created_at).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric'
                            })}
                        </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 md:hidden">
                        <Badge
                            variant={category.is_active ? "default" : "secondary"}
                            className="shrink-0 text-xs h-5"
                        >
                            {category.is_active ? "Active" : "Inactive"}
                        </Badge>
                        <div className="flex items-center gap-1">
                            {onToggleFeatured && (
                                <Button
                                    variant="outline"
                                    size="icon-sm"
                                    onClick={() => onToggleFeatured(category)}
                                    className={category.is_featured ? "text-primary" : "text-muted-foreground"}
                                    title={category.is_featured ? "Remove from featured" : "Mark as featured"}
                                >
                                    <HugeiconsIcon
                                        icon={StarIcon}
                                        strokeWidth={2}
                                        className={cn("size-3.5", category.is_featured && "fill-current")}
                                    />
                                    <span className="sr-only">Toggle featured</span>
                                </Button>
                            )}
                            <Button variant="outline" size="icon-sm" onClick={() => onAddChild(category)} title={`Add subcategory to ${category.name}`}>
                                <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} className="size-3.5" />
                                <span className="sr-only">Add subcategory</span>
                            </Button>
                            <Button variant="outline" size="icon-sm" onClick={() => onEdit(category)}>
                                <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={2} className="size-3.5" />
                                <span className="sr-only">Edit category</span>
                            </Button>
                            <Button variant="outline" size="icon-sm" onClick={() => onDelete(category)} className="text-destructive hover:text-destructive">
                                <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="size-3.5" />
                                <span className="sr-only">Delete category</span>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Status */}
                <Badge
                    variant={category.is_active ? "default" : "secondary"}
                    className="hidden shrink-0 text-xs h-5 md:inline-flex"
                >
                    {category.is_active ? "Active" : "Inactive"}
                </Badge>

                {/* Created date */}
                <div className="text-xs text-muted-foreground hidden md:block w-24 shrink-0 text-right">
                    {new Date(category.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric'
                    })}
                </div>

                {/* Actions - always visible on mobile, hover on desktop */}
                <div className="hidden items-center gap-0.5 shrink-0 transition-opacity md:flex md:opacity-0 md:group-hover:opacity-100">
                    {/* Featured toggle */}
                    {onToggleFeatured && (
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => onToggleFeatured(category)}
                            className={category.is_featured ? "text-primary hover:text-primary" : "text-muted-foreground hover:text-foreground"}
                            title={category.is_featured ? "Remove from featured" : "Mark as featured"}
                        >
                            <HugeiconsIcon
                                icon={StarIcon}
                                strokeWidth={2}
                                className={cn(
                                    "size-3.5",
                                    category.is_featured && "fill-current"
                                )}
                            />
                            <span className="sr-only">Toggle featured</span>
                        </Button>
                    )}
                    {/* Add child button */}
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onAddChild(category)}
                        className="hover:bg-muted hover:text-primary size-7"
                        title={`Add subcategory to ${category.name}`}
                    >
                        <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} className="size-3.5" />
                        <span className="sr-only">Add subcategory</span>
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onEdit(category)}
                        className="hover:bg-muted hover:text-primary size-7"
                    >
                        <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={2} className="size-3.5" />
                        <span className="sr-only">Edit category</span>
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onDelete(category)}
                        className="hover:bg-muted hover:text-destructive size-7"
                    >
                        <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="size-3.5" />
                        <span className="sr-only">Delete category</span>
                    </Button>
                </div>
            </div>

            {/* Render children recursively when expanded */}
            {isExpanded && children.map((child, idx) => (
                <CategoryTreeItem
                    key={child._id}
                    category={child}
                    level={level + 1}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onAddChild={onAddChild}
                    onToggleFeatured={onToggleFeatured}
                    isLastChild={idx === children.length - 1}
                    parentChain={[...parentChain, isLastChild]}
                />
            ))}
        </>
    )
}
