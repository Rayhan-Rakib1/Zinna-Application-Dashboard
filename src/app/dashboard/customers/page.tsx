"use client"

import type { ComponentType } from "react"
import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { HugeiconsIcon } from "@hugeicons/react"
import {
    UserIcon,
} from "@hugeicons/core-free-icons"
import { DashboardPage, DashboardPageHeader, PageLayout } from "@/components/shared"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { fetchCustomers } from "@/lib/api/customers"
import { ICustomer, CustomerStatus } from "@/types/customer"
import {
    ArrowDownUp,
    ArrowUp,
    Ban,
    ChevronLeft,
    ChevronRight,
    Eye,
    FileText,
    Mail,
    MapPin,
    MoreVertical,
    Phone,
    Repeat2,
    ShoppingBag,
    SlidersHorizontal,
    UserCheck,
    UserRound,
    Users,
    WalletCards,
} from "lucide-react"
import { cn } from "@/lib/utils"

function useDebounce<T>(value: T, delay: number = 500): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value)

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value)
        }, delay)

        return () => {
            clearTimeout(handler)
        }
    }, [value, delay])

    return debouncedValue
}

const CUSTOMER_STATUS_OPTIONS: Array<{ value: CustomerStatus | "ALL" | "RETURNING"; label: string; icon: ComponentType<{ className?: string }>; tone: "blue" | "green" | "purple" | "red" }> = [
    { value: "ALL", label: "All Customers", icon: Users, tone: "blue" },
    { value: "ACTIVE", label: "Active", icon: UserCheck, tone: "green" },
    { value: "RETURNING", label: "Returning", icon: Repeat2, tone: "purple" },
    { value: "BLOCKED", label: "Blocked", icon: Ban, tone: "red" },
]

function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    })
}

type CustomerMobileStatTone = "blue" | "green" | "purple" | "red"

const CUSTOMER_MOBILE_STAT_TONES: Record<CustomerMobileStatTone, {
    card: string
    icon: string
    line: string
}> = {
    blue: {
        card: "border-blue-100 bg-[linear-gradient(135deg,#f8fbff_0%,#ffffff_52%,#f1f6ff_100%)]",
        icon: "border-blue-100 bg-blue-50 text-blue-600",
        line: "#2563eb",
    },
    green: {
        card: "border-green-100 bg-[linear-gradient(135deg,#f7fff9_0%,#ffffff_52%,#f1fbf4_100%)]",
        icon: "border-green-100 bg-green-50 text-green-600",
        line: "#22c55e",
    },
    purple: {
        card: "border-purple-100 bg-[linear-gradient(135deg,#fbf7ff_0%,#ffffff_52%,#f8f1ff_100%)]",
        icon: "border-purple-100 bg-purple-50 text-purple-600",
        line: "#a855f7",
    },
    red: {
        card: "border-red-100 bg-[linear-gradient(135deg,#fff8f8_0%,#ffffff_52%,#fff3f3_100%)]",
        icon: "border-red-100 bg-red-50 text-red-600",
        line: "#ef4444",
    },
}

function CustomerMobileStatSparkline({ tone }: { tone: CustomerMobileStatTone }) {
    const pointsByTone: Record<CustomerMobileStatTone, string> = {
        blue: "2 30,16 23,30 12,45 8,58 16,72 5,88 4",
        green: "2 30,15 22,28 8,42 5,56 16,70 4,88 4",
        purple: "2 30,15 22,28 8,42 10,56 29,70 12,88 12",
        red: "2 30,16 24,29 8,43 26,57 26,71 8,88 8",
    }
    const endYByTone: Record<CustomerMobileStatTone, number> = {
        blue: 4,
        green: 4,
        purple: 12,
        red: 8,
    }

    return (
        <svg viewBox="0 0 92 36" className="absolute bottom-2.5 right-2.5 h-6 w-11 opacity-95 min-[360px]:w-12 min-[430px]:w-11" fill="none" aria-hidden="true">
            <polyline points={pointsByTone[tone]} stroke={CUSTOMER_MOBILE_STAT_TONES[tone].line} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="88" cy={endYByTone[tone]} r="2" fill={CUSTOMER_MOBILE_STAT_TONES[tone].line} />
        </svg>
    )
}

function CustomerMobileStatCard({
    label,
    value,
    icon: Icon,
    tone,
    detail,
    trend,
    loading,
    className,
}: {
    label: string
    value: number
    icon: ComponentType<{ className?: string }>
    tone: CustomerMobileStatTone
    detail: string
    trend?: string
    loading: boolean
    className?: string
}) {
    const toneStyles = CUSTOMER_MOBILE_STAT_TONES[tone]

    return (
        <article className={cn("relative min-h-[5.45rem] overflow-hidden rounded-xl border p-2.5 shadow-[0_10px_30px_rgba(15,23,42,0.035)]", toneStyles.card, className)}>
            <div className="flex min-w-0 items-start gap-2 min-[430px]:gap-1.5">
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl border min-[430px]:size-9", toneStyles.icon)}>
                    <Icon className="size-5 min-[430px]:size-[1.125rem]" />
                </span>
                <div className="min-w-0 flex-1">
                    <p className="truncate whitespace-nowrap text-[12px] font-semibold leading-4 text-[#050b2f] min-[430px]:text-[11px]">{label}</p>
                    {loading ? (
                        <Skeleton className="mt-1 h-7 w-12" />
                    ) : (
                        <p className="mt-0.5 text-2xl font-semibold leading-7 tracking-[-0.01em] text-[#050b2f] tabular-nums min-[430px]:text-[1.38rem] min-[430px]:leading-7">{value}</p>
                    )}
                </div>
            </div>
            <div className="mt-1.5 min-w-0">
                {trend ? (
                    <p className="flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-green-600 min-[430px]:text-[11px]">
                        <ArrowUp className="size-3.5 stroke-[2.4]" aria-hidden="true" />
                        {trend}
                    </p>
                ) : null}
                <p className={cn("whitespace-nowrap text-[11px] leading-4 text-slate-600 min-[430px]:text-[10px]", trend ? "mt-0.5" : "mt-2")}>{detail}</p>
            </div>
            <CustomerMobileStatSparkline tone={tone} />
        </article>
    )
}

function CustomerTableSkeletonRow() {
    return (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-3">
                    <Skeleton className="size-10 rounded-full" />
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                    </div>
                </div>
            </TableCell>
            <TableCell>
                <Skeleton className="h-4 w-40" />
            </TableCell>
            <TableCell>
                <Skeleton className="h-4 w-36" />
            </TableCell>
            <TableCell>
                <Skeleton className="h-6 w-24 rounded-full" />
            </TableCell>
            <TableCell>
                <Skeleton className="h-4 w-28" />
            </TableCell>
            <TableCell className="text-right">
                <Skeleton className="ml-auto h-7 w-16" />
            </TableCell>
        </TableRow>
    )
}

export default function CustomersPage() {
    const router = useRouter()
    const [customers, setCustomers] = useState<ICustomer[]>([])
    const [loading, setLoading] = useState(true)
    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [totalCustomers, setTotalCustomers] = useState(0)
    const [totalPages, setTotalPages] = useState(1)
    const [searchQuery, setSearchQuery] = useState("")
    const [statusFilter, setStatusFilter] = useState<CustomerStatus | "ALL">("ALL")
    const [customerView, setCustomerView] = useState<CustomerStatus | "ALL" | "RETURNING">("ALL")
    const [sortOrder, setSortOrder] = useState<"NEWEST" | "OLDEST" | "NAME_ASC">("NEWEST")

    const debouncedSearchQuery = useDebounce(searchQuery, 500)

    const loadCustomers = useCallback(async () => {
        try {
            setLoading(true)

            const response = await fetchCustomers({
                page: currentPage,
                limit: pageSize,
                status: statusFilter === "ALL" ? undefined : statusFilter,
                searchTerm: debouncedSearchQuery.trim() || undefined,
            })

            const resolvedTotalPages = Math.max(response.meta.totalPage || 1, 1)
            if (currentPage > resolvedTotalPages) {
                setCurrentPage(resolvedTotalPages)
                return
            }

            setCustomers(response.data)
            setTotalCustomers(response.meta.total)
            setTotalPages(resolvedTotalPages)
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load customers")
        } finally {
            setLoading(false)
        }
    }, [currentPage, pageSize, debouncedSearchQuery, statusFilter])

    const clearAndResetFilters = () => {
        setStatusFilter("ALL")
        setSearchQuery("")
        setCurrentPage(1)
    }

    useEffect(() => {
        loadCustomers()
    }, [loadCustomers])

    useEffect(() => {
        const handleCustomersSearch = (event: Event) => {
            const value = (event as CustomEvent<string>).detail || ""
            setSearchQuery(value)
            setCurrentPage(1)
        }

        window.addEventListener("customers-search-change", handleCustomersSearch as EventListener)

        return () => {
            window.removeEventListener("customers-search-change", handleCustomersSearch as EventListener)
        }
    }, [])

    type CustomerDisplay = ICustomer & {
        order_count?: number
        orders_count?: number
        total_orders?: number
        total_spent?: number
        totalSpent?: number
        spent?: number
        city?: string
        district?: string
        location?: string
        address?: {
            city?: string
            district?: string
            country?: string
        } | null
    }

    const getOrderCount = (customer: ICustomer) => {
        const displayCustomer = customer as CustomerDisplay
        if (typeof displayCustomer.order_count === "number") return displayCustomer.order_count
        if (typeof displayCustomer.orders_count === "number") return displayCustomer.orders_count
        if (typeof displayCustomer.total_orders === "number") return displayCustomer.total_orders
        return 0
    }

    const getTotalSpent = (customer: ICustomer) => {
        const displayCustomer = customer as CustomerDisplay
        if (typeof displayCustomer.total_spent === "number") return displayCustomer.total_spent
        if (typeof displayCustomer.totalSpent === "number") return displayCustomer.totalSpent
        if (typeof displayCustomer.spent === "number") return displayCustomer.spent
        return 0
    }

    const getCustomerLocation = (customer: ICustomer) => {
        const displayCustomer = customer as CustomerDisplay
        const city = displayCustomer.city || displayCustomer.address?.city || displayCustomer.district || displayCustomer.address?.district
        if (displayCustomer.location) return displayCustomer.location
        if (city) return `${city}, Bangladesh`
        return "Bangladesh"
    }

    const formatCurrency = (amount: number) => {
        return `BDT ${new Intl.NumberFormat("en-US", {
            maximumFractionDigits: 0,
        }).format(amount)}`
    }

    const isReturningCustomer = (customer: ICustomer) => getOrderCount(customer) >= 2

    const getCustomerStatusLabel = (customer: ICustomer) => {
        if (customer.status === "BLOCKED") return "Blocked"
        if (isReturningCustomer(customer)) return "Returning"
        return "Active"
    }

    const getCustomerStatusClassName = (customer: ICustomer) => {
        if (customer.status === "BLOCKED") return "border-red-100 bg-red-50 text-red-600"
        if (isReturningCustomer(customer)) return "border-purple-100 bg-purple-50 text-purple-600"
        return "border-green-100 bg-green-50 text-green-600"
    }

    const filteredCustomers = customers
        .filter((customer) => {
            if (customerView === "RETURNING") return isReturningCustomer(customer)
            if (customerView === "BLOCKED") return customer.status === "BLOCKED"
            if (customerView === "ACTIVE") return customer.status === "ACTIVE"
            return true
        })
        .sort((a, b) => {
            if (sortOrder === "NAME_ASC") return a.name.localeCompare(b.name)
            const left = new Date(a.created_at).getTime()
            const right = new Date(b.created_at).getTime()
            return sortOrder === "OLDEST" ? left - right : right - left
        })

    const activeCustomers = customers.filter((customer) => customer.status === "ACTIVE").length
    const returningCustomers = customers.filter(isReturningCustomer).length
    const blockedCustomers = customers.filter((customer) => customer.status === "BLOCKED").length
    const visibleTotalCustomers = totalCustomers || customers.length
    const customerMetricBase = Math.max(visibleTotalCustomers, customers.length)
    const formatCustomerShare = (value: number) => `${customerMetricBase > 0 ? Math.round((value / customerMetricBase) * 100) : 0}% of total`
    const mobileStats: Array<{
        label: string
        value: number
        icon: ComponentType<{ className?: string }>
        tone: CustomerMobileStatTone
        detail: string
        trend?: string
    }> = [
        {
            label: "Total Customers",
            value: visibleTotalCustomers,
            icon: ShoppingBag,
            tone: "blue",
            trend: "12.5%",
            detail: "vs last 7 days",
        },
        {
            label: "Active Customers",
            value: activeCustomers,
            icon: UserCheck,
            tone: "green",
            detail: formatCustomerShare(activeCustomers),
        },
        {
            label: "Returning Customers",
            value: returningCustomers,
            icon: Repeat2,
            tone: "purple",
            detail: formatCustomerShare(returningCustomers),
        },
        {
            label: "Blocked Customers",
            value: blockedCustomers,
            icon: Ban,
            tone: "red",
            detail: formatCustomerShare(blockedCustomers),
        },
    ]
    const pageStart = totalCustomers > 0 ? (currentPage - 1) * pageSize + 1 : 0
    const pageEnd = Math.min(currentPage * pageSize, totalCustomers)

    return (
        <PageLayout
            mobileBottomNav={{
                pagination: {
                    currentPage,
                    totalPages,
                    disabled: loading,
                    onPageChange: setCurrentPage,
                },
            }}
        >
            <DashboardPage className="@container/main bg-white !gap-4 !px-4 !py-4 md:bg-transparent md:!gap-6 md:!p-6">
                <DashboardPageHeader
                    className="hidden"
                    title="Customers"
                    description="View registered customers, account status, contact details, and access state."
                    icon={UserIcon}
                    meta={
                    <div className="flex items-center gap-2">
                        <HugeiconsIcon icon={UserIcon} strokeWidth={2} className="size-4" />
                        {totalCustomers} total customers
                    </div>
                    }
                />

                <section className="grid min-w-0 grid-cols-2 gap-3 min-[430px]:grid-cols-6 md:hidden">
                    {mobileStats.map((stat) => (
                        <CustomerMobileStatCard
                            key={stat.label}
                            label={stat.label}
                            value={stat.value}
                            icon={stat.icon}
                            tone={stat.tone}
                            detail={stat.detail}
                            trend={stat.trend}
                            loading={loading}
                            className="min-[430px]:col-span-3"
                        />
                    ))}
                </section>

                <div className="hidden min-w-0 grid-cols-2 gap-2 min-[360px]:gap-3 md:grid md:grid-cols-4 md:gap-4">
                    <div className="min-w-0 rounded-xl border bg-card p-2.5 shadow-xs min-[360px]:p-3 md:p-5">
                        <div className="flex min-w-0 items-center gap-2 min-[360px]:gap-3">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 min-[360px]:size-11 md:size-12">
                                <Users className="size-4 min-[360px]:size-5 md:size-6" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-[11px] font-semibold leading-4 text-foreground min-[360px]:text-xs md:text-sm">Total Customers</p>
                                <p className="mt-1 truncate text-2xl font-semibold leading-7 text-foreground tabular-nums">{totalCustomers.toLocaleString("en-US")}</p>
                                <p className="mt-1 hidden truncate text-xs text-muted-foreground sm:block">All registered customers</p>
                            </div>
                        </div>
                    </div>
                    <div className="min-w-0 rounded-xl border bg-card p-2.5 shadow-xs min-[360px]:p-3 md:p-5">
                        <div className="flex min-w-0 items-center gap-2 min-[360px]:gap-3">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600 min-[360px]:size-11 md:size-12">
                                <UserCheck className="size-4 min-[360px]:size-5 md:size-6" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-[11px] font-semibold leading-4 text-foreground min-[360px]:text-xs md:text-sm">Active Customers</p>
                                <p className="mt-1 truncate text-2xl font-semibold leading-7 text-foreground tabular-nums">{activeCustomers.toLocaleString("en-US")}</p>
                                <p className="mt-1 hidden truncate text-xs text-muted-foreground sm:block">Customers with active accounts</p>
                            </div>
                        </div>
                    </div>
                    <div className="min-w-0 rounded-xl border bg-card p-2.5 shadow-xs min-[360px]:p-3 md:p-5">
                        <div className="flex min-w-0 items-center gap-2 min-[360px]:gap-3">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-purple-50 text-purple-600 min-[360px]:size-11 md:size-12">
                                <Repeat2 className="size-4 min-[360px]:size-5 md:size-6" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-[11px] font-semibold leading-4 text-foreground min-[360px]:text-xs md:text-sm">Returning Customers</p>
                                <p className="mt-1 truncate text-2xl font-semibold leading-7 text-foreground tabular-nums">{returningCustomers.toLocaleString("en-US")}</p>
                                <p className="mt-1 hidden truncate text-xs text-muted-foreground sm:block">Placed 2 or more orders</p>
                            </div>
                        </div>
                    </div>
                    <div className="min-w-0 rounded-xl border bg-card p-2.5 shadow-xs min-[360px]:p-3 md:p-5">
                        <div className="flex min-w-0 items-center gap-2 min-[360px]:gap-3">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600 min-[360px]:size-11 md:size-12">
                                <Ban className="size-4 min-[360px]:size-5 md:size-6" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-[11px] font-semibold leading-4 text-foreground min-[360px]:text-xs md:text-sm">Blocked Customers</p>
                                <p className="mt-1 truncate text-2xl font-semibold leading-7 text-foreground tabular-nums">{blockedCustomers.toLocaleString("en-US")}</p>
                                <p className="mt-1 hidden truncate text-xs text-muted-foreground sm:block">Restricted accounts</p>
                            </div>
                        </div>
                    </div>
                </div>

                <section className="space-y-4 md:hidden">
                    <div className="no-scrollbar flex min-w-0 gap-1.5 overflow-x-auto pb-1 min-[430px]:gap-2">
                        {CUSTOMER_STATUS_OPTIONS.map((option) => {
                            const active = customerView === option.value
                            const TabIcon = option.icon
                            const iconToneClass = {
                                blue: "text-blue-600",
                                green: "text-green-600",
                                purple: "text-purple-600",
                                red: "text-red-500",
                            }[option.tone]

                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => {
                                        setCustomerView(option.value)
                                        setStatusFilter(option.value === "RETURNING" ? "ALL" : option.value)
                                        setCurrentPage(1)
                                    }}
                                    className={cn(
                                        "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-semibold text-[#050b2f] shadow-[0_8px_24px_rgba(15,23,42,0.05)] transition active:scale-[0.98] min-[430px]:h-11 min-[430px]:gap-2 min-[430px]:text-sm",
                                        active && "border-[#030a2f] bg-[#030a2f] text-white shadow-[0_12px_26px_rgba(3,10,47,0.18)]"
                                    )}
                                >
                                    <TabIcon className={cn("size-4", active ? "text-white" : iconToneClass)} />
                                    {option.label}
                                </button>
                            )
                        })}
                    </div>

                    <div className="grid min-w-0 grid-cols-2 gap-3">
                        <Select value={statusFilter} onValueChange={(value) => {
                            const nextStatus = value as CustomerStatus | "ALL"
                            setStatusFilter(nextStatus)
                            setCustomerView(nextStatus)
                            setCurrentPage(1)
                        }}>
                            <SelectTrigger aria-label="Filter customers by status" className="h-10 min-w-0 rounded-xl border-slate-200 bg-white px-3 text-sm shadow-[0_10px_28px_rgba(15,23,42,0.035)] min-[430px]:h-11">
                                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                    <SlidersHorizontal className="size-5 shrink-0 text-slate-600" />
                                    <SelectValue placeholder="All Status" className="min-w-0 truncate text-sm font-semibold leading-5 text-[#050b2f]" />
                                </div>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">All Status</SelectItem>
                                <SelectItem value="ACTIVE">Active</SelectItem>
                                <SelectItem value="BLOCKED">Blocked</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={sortOrder} onValueChange={(value) => {
                            setSortOrder(value as "NEWEST" | "OLDEST" | "NAME_ASC")
                            setCurrentPage(1)
                        }}>
                            <SelectTrigger aria-label="Sort customers" className="h-10 min-w-0 rounded-xl border-slate-200 bg-white px-3 text-sm shadow-[0_10px_28px_rgba(15,23,42,0.035)] min-[430px]:h-11">
                                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                    <ArrowDownUp className="size-5 shrink-0 text-slate-600" />
                                    <SelectValue placeholder="Newest First" className="min-w-0 truncate text-sm font-semibold leading-5 text-[#050b2f]" />
                                </div>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="NEWEST">Newest First</SelectItem>
                                <SelectItem value="OLDEST">Oldest First</SelectItem>
                                <SelectItem value="NAME_ASC">Name A-Z</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </section>

                <div className="hidden min-w-0 flex-col gap-3 md:flex md:flex-row md:items-center md:justify-between">
                    <div className="no-scrollbar flex min-w-0 gap-2 overflow-x-auto pb-1">
                        {CUSTOMER_STATUS_OPTIONS.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => {
                                    setCustomerView(option.value)
                                    setStatusFilter(option.value === "RETURNING" ? "ALL" : option.value)
                                    setCurrentPage(1)
                                }}
                                className={cn(
                                    "h-9 shrink-0 rounded-full border px-3 text-sm font-semibold shadow-xs transition-colors min-[360px]:px-4",
                                    customerView === option.value
                                        ? "border-slate-950 bg-slate-950 text-white"
                                        : "border-border bg-background text-foreground hover:bg-muted/70"
                                )}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                    <div className="grid min-w-0 grid-cols-2 gap-2 min-[360px]:gap-3 md:w-[500px]">
                        <Select value={statusFilter} onValueChange={(value) => {
                            setStatusFilter(value as CustomerStatus | "ALL")
                            setCustomerView(value as CustomerStatus | "ALL")
                            setCurrentPage(1)
                        }}>
                            <SelectTrigger className="h-10 min-w-0 rounded-md border-border bg-background px-3 text-sm shadow-xs min-[360px]:h-11 min-[360px]:px-4">
                                <SelectValue placeholder="All Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">All Status</SelectItem>
                                <SelectItem value="ACTIVE">Active</SelectItem>
                                <SelectItem value="BLOCKED">Blocked</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={sortOrder} onValueChange={(value) => {
                            setSortOrder(value as "NEWEST" | "OLDEST" | "NAME_ASC")
                            setCurrentPage(1)
                        }}>
                            <SelectTrigger className="h-10 min-w-0 rounded-md border-border bg-background px-3 text-sm shadow-xs min-[360px]:h-11 min-[360px]:px-4">
                                <SelectValue placeholder="Newest First" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="NEWEST">Newest First</SelectItem>
                                <SelectItem value="OLDEST">Oldest First</SelectItem>
                                <SelectItem value="NAME_ASC">Name A-Z</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <section className="grid min-w-0 gap-3 md:hidden">
                    {loading ? (
                        Array.from({ length: 6 }).map((_, index) => (
                            <div key={index} className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-[0_10px_30px_rgba(15,23,42,0.035)]">
                                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-3">
                                    <Skeleton className="size-14 rounded-full min-[360px]:size-[4.5rem]" />
                                    <div className="space-y-2">
                                        <Skeleton className="h-6 w-3/4" />
                                        <Skeleton className="h-4 w-2/5" />
                                        <Skeleton className="h-4 w-full" />
                                        <Skeleton className="h-4 w-4/5" />
                                    </div>
                                    <div className="flex flex-col items-end justify-between">
                                        <Skeleton className="size-8 rounded-md" />
                                        <Skeleton className="h-8 w-16 rounded-lg" />
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : filteredCustomers.length === 0 ? (
                        <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center">
                            <UserRound className="size-12 text-muted-foreground/50" />
                            <p className="text-muted-foreground">No customers found</p>
                            <Button variant="outline" onClick={clearAndResetFilters} className="gap-2">
                                Reset filters
                            </Button>
                        </div>
                    ) : (
                        filteredCustomers.map((customer) => {
                            const orderCount = getOrderCount(customer)
                            const initials = customer.name
                                .split(" ")
                                .map((part) => part[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()

                            return (
                                <article key={customer._id} className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.035)]">
                                    <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] gap-3 p-4">
                                        <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 min-[360px]:size-[4.5rem]">
                                            {customer.profile_picture ? (
                                                <Image
                                                    src={customer.profile_picture}
                                                    alt={customer.name}
                                                    fill
                                                    sizes="72px"
                                                    className="object-cover"
                                                />
                                            ) : (
                                                <span className="text-lg font-semibold text-slate-600 min-[360px]:text-xl">
                                                    {initials}
                                                </span>
                                            )}
                                        </div>

                                        <div className="min-w-0 pt-0.5">
                                            <h3 className="truncate text-lg font-semibold leading-6 tracking-[-0.01em] text-[#050b2f] min-[360px]:text-xl">
                                                {customer.name}
                                            </h3>
                                            <div className="mt-2 space-y-1.5 text-[13px] font-medium leading-5 text-slate-600 min-[360px]:text-sm">
                                                <div className="flex min-w-0 items-center gap-2">
                                                    <MapPin className="size-4 shrink-0 text-slate-500" />
                                                    <span className="truncate">{getCustomerLocation(customer)}</span>
                                                </div>
                                                <div className="flex min-w-0 items-center gap-2">
                                                    <Mail className="size-4 shrink-0 text-slate-500" />
                                                    <span className="truncate">{customer.email || "No email"}</span>
                                                </div>
                                                <div className="flex min-w-0 items-center gap-2">
                                                    <Phone className="size-4 shrink-0 text-slate-500" />
                                                    <span className="truncate">{customer.phone || "No phone"}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex w-16 shrink-0 flex-col items-end justify-between min-[360px]:w-20">
                                            <button
                                                type="button"
                                                onClick={() => router.push(`/dashboard/customers/${customer._id}`)}
                                                className="flex size-8 items-center justify-center rounded-lg text-[#050b2f] transition-colors hover:bg-slate-100"
                                                aria-label={`Open ${customer.name}`}
                                            >
                                                <MoreVertical className="size-5 stroke-[2.5]" />
                                            </button>
                                            <Badge variant="outline" className={cn("h-8 rounded-lg border px-3 text-sm font-semibold", getCustomerStatusClassName(customer))}>
                                                {getCustomerStatusLabel(customer)}
                                            </Badge>
                                        </div>
                                    </div>

                                    <div className="grid min-w-0 grid-cols-2 border-t border-slate-200">
                                        <div className="flex min-w-0 items-center gap-2 px-3 py-3 min-[360px]:gap-3">
                                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-blue-600 min-[360px]:size-10">
                                                <ShoppingBag className="size-5" />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate text-[13px] font-semibold leading-5 text-[#050b2f] min-[360px]:text-sm">Orders</p>
                                                <p className="truncate text-base font-semibold leading-6 text-[#050b2f] tabular-nums min-[360px]:text-lg">{orderCount}</p>
                                            </div>
                                        </div>
                                        <div className="flex min-w-0 items-center gap-2 border-l border-slate-200 px-3 py-3 min-[360px]:gap-3">
                                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-green-100 bg-green-50 text-green-600 min-[360px]:size-10">
                                                <WalletCards className="size-5" />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate text-[13px] font-semibold leading-5 text-[#050b2f] min-[360px]:text-sm">Total Spend</p>
                                                <p className="truncate text-base font-semibold leading-6 text-[#050b2f] tabular-nums min-[360px]:text-lg">{formatCurrency(getTotalSpent(customer))}</p>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            )
                        })
                    )}
                </section>

                <div className="hidden min-w-0 overflow-hidden rounded-xl border bg-card shadow-xs md:block">
                    <div className="hidden items-center gap-3 border-b px-5 py-4 md:flex">
                        <UserRound className="size-5 text-slate-900" />
                        <div>
                            <h2 className="text-lg font-semibold leading-6 text-foreground">All Customers</h2>
                            <p className="text-sm leading-5 text-muted-foreground">View and manage your customer list</p>
                        </div>
                    </div>

                    <div className="hidden md:block">
                        <Table>
                            <TableHeader>
                                <TableRow className="h-12 bg-muted/30 hover:bg-muted/30">
                                    <TableHead className="w-[25%] px-5 text-xs font-semibold text-slate-700">Customer</TableHead>
                                    <TableHead className="text-xs font-semibold text-slate-700">Contact</TableHead>
                                    <TableHead className="text-xs font-semibold text-slate-700">Orders</TableHead>
                                    <TableHead className="text-xs font-semibold text-slate-700">Total Spent</TableHead>
                                    <TableHead className="text-xs font-semibold text-slate-700">Status</TableHead>
                                    <TableHead className="text-xs font-semibold text-slate-700">Joined</TableHead>
                                    <TableHead className="pr-5 text-right text-xs font-semibold text-slate-700">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    Array.from({ length: 6 }).map((_, index) => (
                                        <CustomerTableSkeletonRow key={index} />
                                    ))
                                ) : filteredCustomers.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-96">
                                            <div className="flex flex-col items-center justify-center gap-3">
                                                <UserRound className="size-12 text-muted-foreground/50" />
                                                <p className="text-muted-foreground">No customers found</p>
                                                <Button variant="outline" onClick={clearAndResetFilters} className="gap-2">
                                                    Reset filters
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredCustomers.map((customer) => {
                                        const orderCount = getOrderCount(customer)
                                        return (
                                            <TableRow key={customer._id} className="h-[72px] hover:bg-muted/20">
                                                <TableCell className="px-5">
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted">
                                                            {customer.profile_picture ? (
                                                                <Image
                                                                    src={customer.profile_picture}
                                                                    alt={customer.name}
                                                                    fill
                                                                    sizes="44px"
                                                                    className="object-cover"
                                                                />
                                                            ) : (
                                                                <span className="text-sm font-semibold text-slate-700">
                                                                    {customer.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="truncate text-sm font-semibold text-foreground">{customer.name}</div>
                                                            <div className="mt-1 truncate text-xs text-muted-foreground">{getCustomerLocation(customer)}</div>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="grid gap-1 text-sm text-slate-700">
                                                        <div className="flex min-w-0 items-center gap-2">
                                                            <Mail className="size-4 shrink-0 text-muted-foreground" />
                                                            <span className="max-w-64 truncate">{customer.email || "No email"}</span>
                                                        </div>
                                                        <div className="flex min-w-0 items-center gap-2">
                                                            <Phone className="size-4 shrink-0 text-muted-foreground" />
                                                            <span className="truncate">{customer.phone || "No phone"}</span>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-sm text-slate-700">{orderCount}</TableCell>
                                                <TableCell className="text-sm font-medium text-foreground">{formatCurrency(getTotalSpent(customer))}</TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className={cn("h-7 rounded-md px-2.5 text-xs font-semibold", getCustomerStatusClassName(customer))}>
                                                        {getCustomerStatusLabel(customer)}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-sm text-slate-600">{formatDate(customer.created_at)}</TableCell>
                                                <TableCell className="pr-5 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Button variant="outline" size="icon" onClick={() => router.push(`/dashboard/customers/${customer._id}`)} className="size-9 rounded-md border-border bg-background" aria-label={`View ${customer.name}`}>
                                                            <Eye className="size-4" />
                                                        </Button>
                                                        <Button variant="outline" size="icon" onClick={() => router.push(`/dashboard/customers/${customer._id}`)} className="size-9 rounded-md border-border bg-background" aria-label={`Open notes for ${customer.name}`}>
                                                            <FileText className="size-4" />
                                                        </Button>
                                                        <Button variant="outline" size="icon" onClick={() => router.push(`/dashboard/customers/${customer._id}`)} className="size-9 rounded-md border-border bg-background" aria-label={`More actions for ${customer.name}`}>
                                                            <MoreVertical className="size-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <div className="flex min-w-0 flex-col gap-4 border-t bg-card px-3 py-3 md:flex-row md:items-center md:justify-between md:px-5">
                        <span className="text-sm text-muted-foreground">
                            {totalCustomers > 0 ? `Showing ${pageStart} to ${pageEnd} of ${totalCustomers.toLocaleString("en-US")} customers` : "Showing 0 customers"}
                        </span>
                        <div className="flex min-w-0 items-center justify-between gap-2 md:justify-end">
                            <div className="flex min-w-0 items-center gap-1 min-[360px]:gap-2">
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                                    disabled={currentPage === 1 || loading}
                                    className="size-9 rounded-md min-[360px]:size-10"
                                    aria-label="Previous page"
                                >
                                    <ChevronLeft className="size-4" />
                                </Button>
                                {[1, 2, 3].map((page) => (
                                    page <= totalPages ? (
                                        <Button
                                            key={page}
                                            variant={currentPage === page ? "default" : "outline"}
                                            size="icon"
                                            onClick={() => setCurrentPage(page)}
                                            disabled={loading}
                                            className={cn("size-9 rounded-md min-[360px]:size-10", currentPage === page && "bg-slate-950 text-white hover:bg-slate-900")}
                                        >
                                            {page}
                                        </Button>
                                    ) : null
                                ))}
                                {totalPages > 4 ? (
                                    <span className="flex size-9 items-center justify-center rounded-md border text-sm text-muted-foreground min-[360px]:size-10">...</span>
                                ) : null}
                                {totalPages > 3 ? (
                                    <Button
                                        variant={currentPage === totalPages ? "default" : "outline"}
                                        size="icon"
                                        onClick={() => setCurrentPage(totalPages)}
                                        disabled={loading}
                                        className={cn("size-9 rounded-md min-[360px]:size-10", currentPage === totalPages && "bg-slate-950 text-white hover:bg-slate-900")}
                                    >
                                        {totalPages}
                                    </Button>
                                ) : null}
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                                    disabled={currentPage === totalPages || loading}
                                    className="size-9 rounded-md min-[360px]:size-10"
                                    aria-label="Next page"
                                >
                                    <ChevronRight className="size-4" />
                                </Button>
                            </div>
                            <Select
                                value={`${pageSize}`}
                                onValueChange={(value) => {
                                    setPageSize(Number(value))
                                    setCurrentPage(1)
                                }}
                            >
                                <SelectTrigger id="customers-page-size" className="h-10 w-28 rounded-md">
                                    <SelectValue />
                                    <span className="text-sm">/ page</span>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {[10, 20, 50, 100].map((size) => (
                                            <SelectItem key={size} value={`${size}`}>
                                                {size}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>
            </DashboardPage>
        </PageLayout>
    )
}
