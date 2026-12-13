import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { HugeiconsIcon } from "@hugeicons/react"
import { PencilEdit02Icon, Delete02Icon, StarIcon, PercentIcon, Dollar02Icon, ShippingTruck01Icon } from "@hugeicons/core-free-icons"
import { ICoupon, CouponType } from "@/types/coupon"
import { cn } from "@/lib/utils"

interface CouponTableProps {
    coupons: ICoupon[]
    onEdit: (coupon: ICoupon) => void
    onDelete: (coupon: ICoupon) => void
    onToggleFeatured: (coupon: ICoupon) => void
}

export function CouponTable({ coupons, onEdit, onDelete, onToggleFeatured }: CouponTableProps) {
    const getCouponTypeIcon = (type: CouponType) => {
        switch (type) {
            case "PERCENTAGE":
                return <HugeiconsIcon icon={PercentIcon} strokeWidth={2} className="size-4" />
            case "FIXED":
                return <HugeiconsIcon icon={Dollar02Icon} strokeWidth={2} className="size-4" />
            case "FREE_SHIPPING":
                return <HugeiconsIcon icon={ShippingTruck01Icon} strokeWidth={2} className="size-4" />
            default:
                return null
        }
    }

    const getCouponTypeColor = (type: CouponType) => {
        switch (type) {
            case "PERCENTAGE":
                return "bg-primary/10 text-primary border-primary/30"
            case "FIXED":
                return "bg-muted/60 text-foreground border-border"
            case "FREE_SHIPPING":
                return "bg-primary/10 text-primary border-primary/30"
            default:
                return "bg-muted/60 text-foreground border-border"
        }
    }

    const getCouponTypeLabel = (type: CouponType) => {
        switch (type) {
            case "PERCENTAGE":
                return "Percentage"
            case "FIXED":
                return "Fixed Amount"
            case "FREE_SHIPPING":
                return "Free Shipping"
            default:
                return type
        }
    }

    const isExpired = (endDate: string) => {
        return new Date(endDate) < new Date()
    }

    const isNotStarted = (startDate: string) => {
        return new Date(startDate) > new Date()
    }

    const getCouponStatus = (coupon: ICoupon) => {
        if (!coupon.is_active) return { label: "Inactive", variant: "secondary" as const }
        if (isExpired(coupon.end_date)) return { label: "Expired", variant: "destructive" as const }
        if (isNotStarted(coupon.start_date)) return { label: "Scheduled", variant: "outline" as const }
        if (coupon.used_count >= coupon.usage_limit) return { label: "Fully Used", variant: "secondary" as const }
        return { label: "Active", variant: "default" as const }
    }

    const formatDiscountValue = (coupon: ICoupon) => {
        if (coupon.type === "FREE_SHIPPING") return "Free"
        if (coupon.type === "PERCENTAGE") return `${coupon.discount_value}%`
        return `৳${coupon.discount_value}`
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        })
    }

    if (coupons.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-96 gap-2">
                <p className="text-muted-foreground">No coupons found</p>
            </div>
        )
    }

    return (
        <div className="dashboard-panel min-w-0">
            <div className="grid min-w-0 gap-2 p-2 min-[360px]:gap-3 min-[360px]:p-3 md:hidden">
                {coupons.map((coupon) => {
                    const status = getCouponStatus(coupon)
                    return (
                        <article key={coupon._id} className="dashboard-mobile-card min-w-0 p-3">
                            <div className="flex min-w-0 items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <div className="flex min-w-0 items-center gap-2">
                                        <h3 className="truncate text-base font-semibold leading-5">{coupon.code}</h3>
                                        {coupon.is_featured && (
                                            <HugeiconsIcon icon={StarIcon} strokeWidth={2} className="size-4 shrink-0 text-primary" />
                                        )}
                                    </div>
                                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                                        {coupon.description}
                                    </p>
                                </div>
                                <Badge variant={status.variant} className="shrink-0 text-[10px]">
                                    {status.label}
                                </Badge>
                            </div>

                            <div className="dashboard-meta-grid mt-3 min-w-0 gap-2">
                                <div className="min-w-0">
                                    <p className="text-muted-foreground">Type</p>
                                    <div className="mt-1 flex min-w-0 items-center gap-1.5 font-semibold">
                                        {getCouponTypeIcon(coupon.type)}
                                        <span className="truncate">{getCouponTypeLabel(coupon.type)}</span>
                                    </div>
                                </div>
                                <div className="min-w-0">
                                    <p className="text-muted-foreground">Discount</p>
                                    <p className="mt-1 truncate font-semibold">{formatDiscountValue(coupon)}</p>
                                </div>
                                <div className="min-w-0">
                                    <p className="text-muted-foreground">Usage</p>
                                    <p className="mt-1 truncate font-semibold">{coupon.used_count} / {coupon.usage_limit}</p>
                                </div>
                                <div className="min-w-0">
                                    <p className="text-muted-foreground">Valid until</p>
                                    <p className="mt-1 truncate font-semibold">{formatDate(coupon.end_date)}</p>
                                </div>
                            </div>

                            <div className="mt-3 grid min-w-0 grid-cols-3 gap-1.5 min-[360px]:gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onToggleFeatured(coupon)}
                                    className={cn("min-w-0 px-2 text-xs min-[360px]:text-sm", coupon.is_featured && "text-primary")}
                                >
                                    <HugeiconsIcon icon={StarIcon} strokeWidth={2} className="size-4" />
                                    <span className="truncate">Feature</span>
                                </Button>
                                <Button variant="outline" size="sm" onClick={() => onEdit(coupon)} className="min-w-0 px-2 text-xs min-[360px]:text-sm">
                                    <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={2} className="size-4" />
                                    <span className="truncate">Edit</span>
                                </Button>
                                <Button variant="outline" size="sm" onClick={() => onDelete(coupon)} className="min-w-0 px-2 text-xs text-destructive hover:text-destructive min-[360px]:text-sm">
                                    <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="size-4" />
                                    <span className="truncate">Delete</span>
                                </Button>
                            </div>
                        </article>
                    )
                })}
            </div>

            <div className="hidden md:block">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Code</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Discount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Usage</TableHead>
                        <TableHead>Valid Until</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {coupons.map((coupon) => {
                        const status = getCouponStatus(coupon)
                        return (
                            <TableRow key={coupon._id}>
                                <TableCell className="font-medium">
                                    <div className="flex items-center gap-2">
                                        <span>{coupon.code}</span>
                                        {coupon.is_featured && (
                                            <HugeiconsIcon icon={StarIcon} strokeWidth={2} className="size-4 text-primary" />
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        {getCouponTypeIcon(coupon.type)}
                                        <Badge variant="outline" className={cn(getCouponTypeColor(coupon.type))}>
                                            {getCouponTypeLabel(coupon.type)}
                                        </Badge>
                                    </div>
                                </TableCell>
                                <TableCell className="font-medium">{formatDiscountValue(coupon)}</TableCell>
                                <TableCell>
                                    <Badge variant={status.variant}>{status.label}</Badge>
                                </TableCell>
                                <TableCell>
                                    <span className="text-sm">
                                        {coupon.used_count} / {coupon.usage_limit}
                                    </span>
                                </TableCell>
                                <TableCell className="text-sm">{formatDate(coupon.end_date)}</TableCell>
                                <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon-sm"
                                            onClick={() => onToggleFeatured(coupon)}
                                            className={cn(
                                                "size-8",
                                                coupon.is_featured && "text-primary hover:text-primary hover:bg-muted"
                                            )}
                                            title={coupon.is_featured ? "Remove from featured" : "Mark as featured"}
                                        >
                                            <HugeiconsIcon icon={StarIcon} strokeWidth={2} className="size-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon-sm"
                                            onClick={() => onEdit(coupon)}
                                            className="hover:bg-muted hover:text-primary size-8"
                                        >
                                            <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={2} className="size-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon-sm"
                                            onClick={() => onDelete(coupon)}
                                            className="hover:bg-muted hover:text-destructive size-8"
                                        >
                                            <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="size-4" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
            </div>
        </div>
    )
}
