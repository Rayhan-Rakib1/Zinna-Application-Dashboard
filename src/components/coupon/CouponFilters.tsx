import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { HugeiconsIcon } from "@hugeicons/react"
import { Search01Icon } from "@hugeicons/core-free-icons"
import { CouponType } from "@/types/coupon"

interface CouponFiltersProps {
    searchQuery: string
    onSearchChange: (query: string) => void
    typeFilter: CouponType | "ALL"
    onTypeFilterChange: (type: CouponType | "ALL") => void
    statusFilter: "ACTIVE" | "INACTIVE" | "ALL"
    onStatusFilterChange: (status: "ACTIVE" | "INACTIVE" | "ALL") => void
}

export function CouponFilters({
    searchQuery,
    onSearchChange,
    typeFilter,
    onTypeFilterChange,
    statusFilter,
    onStatusFilterChange
}: CouponFiltersProps) {
    return (
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
                <HugeiconsIcon icon={Search01Icon} strokeWidth={2} className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                    placeholder="Search coupons..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="h-10 min-w-0 pl-9 text-sm min-[360px]:h-11"
                />
            </div>
            <div className="grid min-w-0 grid-cols-2 gap-2 sm:flex">
            <Select value={typeFilter} onValueChange={(value) => value && onTypeFilterChange(value as CouponType | "ALL")}>
                <SelectTrigger className="h-10 min-w-0 w-full px-3 text-sm min-[360px]:h-11 sm:w-[180px]">
                    <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                        <SelectItem value="ALL">All Types</SelectItem>
                        <SelectItem value="PERCENTAGE">Percentage</SelectItem>
                        <SelectItem value="FIXED">Fixed Amount</SelectItem>
                        <SelectItem value="FREE_SHIPPING">Free Shipping</SelectItem>
                    </SelectGroup>
                </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={(value) => value && onStatusFilterChange(value as "ACTIVE" | "INACTIVE" | "ALL")}>
                <SelectTrigger className="h-10 min-w-0 w-full px-3 text-sm min-[360px]:h-11 sm:w-[140px]">
                    <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                        <SelectItem value="ALL">All Status</SelectItem>
                        <SelectItem value="ACTIVE">Active</SelectItem>
                        <SelectItem value="INACTIVE">Inactive</SelectItem>
                    </SelectGroup>
                </SelectContent>
            </Select>
            </div>
        </div>
    )
}
