"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import {
    ArrowDown,
    ArrowUp,
    CalendarDays,
    CheckCircle2,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Clock3,
    Eye,
    MapPin,
    MoreVertical,
    Package,
    PackagePlus,
    Phone,
    Plus,
    Printer,
    Search,
    ShoppingBag,
    Truck,
    XCircle,
} from "lucide-react"
import { PageLayout } from "@/components/shared"
import { AdminCreateOrderSheet } from "@/components/order/AdminCreateOrderSheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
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
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { fetchOrders, updateOrderStatus, updatePaymentStatus } from "@/lib/api/orders"
import { IOrder, OrderStatus, PaymentStatus } from "@/types/order"

const FILTER_TABS: Array<{ value: OrderStatus | "ALL"; label: string }> = [
    { value: "ALL", label: "All Orders" },
    { value: "PENDING", label: "Pending" },
    { value: "CONFIRMED", label: "Confirmed" },
    { value: "PROCESSING", label: "Processing" },
    { value: "SHIPPED", label: "Shipped" },
    { value: "DELIVERED", label: "Delivered" },
    { value: "CANCELLED", label: "Cancelled" },
    { value: "RETURNED", label: "Returned" },
]

const MOBILE_FILTER_TABS: Array<{
    value: OrderStatus | "ALL"
    label: string
    icon: React.ComponentType<{ className?: string }>
    tone: "blue" | "orange" | "green" | "teal"
}> = [
    { value: "ALL", label: "All", icon: ClipboardList, tone: "blue" },
    { value: "PENDING", label: "Pending", icon: Clock3, tone: "orange" },
    { value: "PROCESSING", label: "Packed", icon: Package, tone: "blue" },
    { value: "SHIPPED", label: "Out for Delivery", icon: Truck, tone: "green" },
    { value: "DELIVERED", label: "Completed", icon: CheckCircle2, tone: "teal" },
]

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    PROCESSING: "Processing",
    SHIPPED: "Shipped",
    DELIVERED: "Delivered",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
    RETURNED: "Returned",
    REFUNDED: "Refunded",
}

const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["PROCESSING", "CANCELLED"],
    PROCESSING: ["SHIPPED", "CANCELLED"],
    SHIPPED: ["DELIVERED", "RETURNED"],
    DELIVERED: ["COMPLETED", "RETURNED"],
    COMPLETED: [],
    CANCELLED: ["REFUNDED"],
    RETURNED: ["REFUNDED"],
    REFUNDED: [],
}

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
    UNPAID: "Unpaid",
    PAID: "Paid",
    REFUND_PENDING: "Refund Pending",
    REFUNDED: "Refunded",
    FAILED: "Failed",
}

const PAYMENT_STATUS_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
    UNPAID: ["PAID", "FAILED"],
    PAID: ["REFUND_PENDING"],
    REFUND_PENDING: ["REFUNDED"],
    FAILED: ["UNPAID"],
    REFUNDED: [],
}

const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
    PENDING: "border-orange-200 bg-orange-50 text-orange-600",
    CONFIRMED: "border-blue-200 bg-blue-50 text-blue-600",
    PROCESSING: "border-slate-200 bg-slate-50 text-slate-700",
    SHIPPED: "border-purple-200 bg-purple-50 text-purple-600",
    DELIVERED: "border-green-200 bg-green-50 text-green-600",
    COMPLETED: "border-green-200 bg-green-50 text-green-600",
    CANCELLED: "border-red-200 bg-red-50 text-red-600",
    RETURNED: "border-slate-200 bg-slate-50 text-slate-700",
    REFUNDED: "border-red-200 bg-red-50 text-red-600",
}

const STATUS_ACCENT_CLASSES: Record<OrderStatus, string> = {
    PENDING: "bg-orange-500",
    CONFIRMED: "bg-blue-500",
    PROCESSING: "bg-blue-500",
    SHIPPED: "bg-purple-500",
    DELIVERED: "bg-emerald-500",
    COMPLETED: "bg-teal-500",
    CANCELLED: "bg-red-500",
    RETURNED: "bg-slate-500",
    REFUNDED: "bg-rose-500",
}

const FILTER_TAB_ICONS: Record<OrderStatus | "ALL", React.ComponentType<{ className?: string }>> = {
    ALL: CalendarDays,
    PENDING: Clock3,
    CONFIRMED: CheckCircle2,
    PROCESSING: Package,
    SHIPPED: Truck,
    DELIVERED: CheckCircle2,
    COMPLETED: CheckCircle2,
    CANCELLED: XCircle,
    RETURNED: Package,
    REFUNDED: XCircle,
}

function formatDate(dateString: string) {
    return new Date(dateString).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    })
}

function formatMobileOrderDate(dateString: string) {
    const date = new Date(dateString)

    return {
        date: new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        }).format(date),
        time: new Intl.DateTimeFormat("en-US", {
            hour: "2-digit",
            minute: "2-digit",
        }).format(date),
    }
}

function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency: "BDT",
        minimumFractionDigits: 0,
    }).format(amount).replace("BDT", "BDT ")
}

function getPaymentMethodLabel(method: IOrder["payment_method"]) {
    if (method === "BKASH") return "bKash"
    if (method === "NAGAD") return "Nagad"
    return method
}

function getPaymentMethodClass(method: IOrder["payment_method"]) {
    if (method === "COD") return "bg-green-50 text-green-600"
    if (method === "BKASH") return "bg-rose-50 text-rose-600"
    if (method === "NAGAD") return "bg-orange-50 text-orange-600"
    return "bg-blue-50 text-blue-600"
}

function normalizePaymentStatus(status: string): PaymentStatus {
    if (status === "PENDING" || status === "PROCESSING") return "UNPAID"
    return status as PaymentStatus
}

function getAllowedOrderStatuses(order: IOrder) {
    const paymentStatus = normalizePaymentStatus(order.payment_status)
    const statuses = ORDER_STATUS_TRANSITIONS[order.status] || []

    if (order.status === "DELIVERED" && paymentStatus === "REFUNDED") {
        return ["RETURNED"] as OrderStatus[]
    }

    if ((order.status === "CANCELLED" || order.status === "RETURNED") && !["PAID", "REFUND_PENDING"].includes(paymentStatus)) {
        return []
    }

    return statuses
}

function getAllowedPaymentStatuses(order: IOrder) {
    if (order.status === "COMPLETED" || order.status === "REFUNDED") return []
    return PAYMENT_STATUS_TRANSITIONS[normalizePaymentStatus(order.payment_status)] || []
}

function getCustomerName(order: IOrder) {
    if (!order.customer || typeof order.customer === "string") return order.shipping_full_name
    return order.customer.name || order.shipping_full_name
}

function getCustomerPhone(order: IOrder) {
    if (!order.customer || typeof order.customer === "string") return order.shipping_phone
    return order.customer.phone || order.shipping_phone
}

function getCustomerLocation(order: IOrder) {
    return [order.shipping_district, order.shipping_city || order.shipping_area]
        .filter(Boolean)
        .join(", ")
}

function getOrderShortCode(order: IOrder, fallbackIndex: number) {
    return order.order_short_code || `#${Math.max(1, fallbackIndex + 147)}`
}

function getStatusBadgeClass(status: OrderStatus) {
    return `rounded-md border px-2.5 py-1 text-xs font-semibold ${STATUS_BADGE_CLASSES[status]}`
}

function OrdersSkeleton() {
    return (
        <>
            {Array.from({ length: 6 }).map((_, index) => (
                <TableRow key={index}>
                    {Array.from({ length: 8 }).map((__, cellIndex) => (
                        <TableCell key={cellIndex} className="py-4">
                            <Skeleton className="h-5 w-full max-w-28" />
                        </TableCell>
                    ))}
                </TableRow>
            ))}
        </>
    )
}

export default function OrdersPage() {
    const [orders, setOrders] = useState<IOrder[]>([])
    const [loading, setLoading] = useState(true)
    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [totalOrders, setTotalOrders] = useState(0)
    const [totalPages, setTotalPages] = useState(1)
    const [searchQuery, setSearchQuery] = useState("")
    const [statusFilter, setStatusFilter] = useState<OrderStatus | "ALL">("ALL")
    const [codFilter, setCodFilter] = useState<"ALL" | "COD">("ALL")
    const [sortBy, setSortBy] = useState<"NEWEST" | "OLDEST">("NEWEST")
    const [statusDialogOrder, setStatusDialogOrder] = useState<IOrder | null>(null)
    const [selectedStatus, setSelectedStatus] = useState<OrderStatus | "">("")
    const [statusNote, setStatusNote] = useState("")
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
    const [paymentDialogOrder, setPaymentDialogOrder] = useState<IOrder | null>(null)
    const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<PaymentStatus | "">("")
    const [paymentNote, setPaymentNote] = useState("")
    const [isUpdatingPaymentStatus, setIsUpdatingPaymentStatus] = useState(false)
    const [createOrderSheetOpen, setCreateOrderSheetOpen] = useState(false)

    const loadOrders = useCallback(async () => {
        try {
            setLoading(true)
            const response = await fetchOrders({
                page: currentPage,
                limit: pageSize,
                status: statusFilter === "ALL" ? undefined : statusFilter,
                searchTerm: searchQuery.trim() || undefined,
            })

            const resolvedTotalPages = Math.max(response.meta.totalPage || 1, 1)
            if (currentPage > resolvedTotalPages) {
                setCurrentPage(resolvedTotalPages)
                return
            }

            setOrders(response.data)
            setTotalOrders(response.meta.total)
            setTotalPages(resolvedTotalPages)
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load orders")
        } finally {
            setLoading(false)
        }
    }, [currentPage, pageSize, searchQuery, statusFilter])

    useEffect(() => {
        loadOrders()
    }, [loadOrders])

    useEffect(() => {
        const handleOrdersSearchChange = (event: Event) => {
            const searchEvent = event as CustomEvent<string>
            setSearchQuery(searchEvent.detail || "")
            setCurrentPage(1)
        }

        window.addEventListener("orders-search-change", handleOrdersSearchChange)
        return () => window.removeEventListener("orders-search-change", handleOrdersSearchChange)
    }, [])

    const visibleOrders = useMemo(() => {
        const filtered = codFilter === "COD"
            ? orders.filter((order) => order.payment_method === "COD")
            : orders

        return [...filtered].sort((a, b) => {
            const first = new Date(a.created_at).getTime()
            const second = new Date(b.created_at).getTime()
            return sortBy === "NEWEST" ? second - first : first - second
        })
    }, [codFilter, orders, sortBy])

    const counts = useMemo(() => {
        return orders.reduce<Record<OrderStatus, number>>((acc, order) => {
            acc[order.status] += 1
            return acc
        }, {
            PENDING: 0,
            CONFIRMED: 0,
            PROCESSING: 0,
            SHIPPED: 0,
            DELIVERED: 0,
            COMPLETED: 0,
            CANCELLED: 0,
            RETURNED: 0,
            REFUNDED: 0,
        })
    }, [orders])

    const stats = [
        {
            label: "Total Orders",
            value: totalOrders || orders.length,
            trend: "8.6%",
            icon: ShoppingBag,
            tone: "green",
            badge: "All COD",
        },
        {
            label: "Pending",
            value: counts.PENDING,
            trend: "2.1%",
            icon: Clock3,
            tone: "orange",
            down: true,
        },
        {
            label: "Confirmed",
            value: counts.CONFIRMED,
            trend: "23.0%",
            icon: CheckCircle2,
            tone: "blue",
        },
        {
            label: "Shipped",
            value: counts.SHIPPED,
            trend: "18.4%",
            icon: Package,
            tone: "purple",
        },
        {
            label: "Delivered",
            value: counts.DELIVERED + counts.COMPLETED,
            trend: "15.7%",
            icon: Truck,
            tone: "green",
        },
        {
            label: "Cancelled",
            value: counts.CANCELLED,
            trend: "4.6%",
            icon: XCircle,
            tone: "red",
            down: true,
        },
    ]
    const totalForShare = totalOrders || orders.length
    const getOrderShare = (value: number) => `${totalForShare > 0 ? ((value / totalForShare) * 100).toFixed(1) : "0.0"}% of total`
    const mobileStats = [
        {
            label: "Total Orders",
            value: totalOrders || orders.length,
            icon: ShoppingBag,
            tone: "blue",
            trend: "12.5%",
            detail: "vs last 7 days",
            className: "min-[430px]:col-span-2",
        },
        {
            label: "Pending",
            value: counts.PENDING,
            icon: Clock3,
            tone: "orange",
            detail: getOrderShare(counts.PENDING),
            className: "min-[430px]:col-span-2",
        },
        {
            label: "Packed",
            value: counts.PROCESSING,
            icon: Package,
            tone: "purple",
            detail: getOrderShare(counts.PROCESSING),
            className: "min-[430px]:col-span-2",
        },
        {
            label: "Shipped",
            value: counts.SHIPPED,
            icon: Truck,
            tone: "green",
            detail: getOrderShare(counts.SHIPPED),
            className: "min-[430px]:col-span-3",
        },
        {
            label: "Delivered",
            value: counts.DELIVERED + counts.COMPLETED,
            icon: CheckCircle2,
            tone: "pink",
            detail: getOrderShare(counts.DELIVERED + counts.COMPLETED),
            className: "min-[430px]:col-span-3",
        },
    ] as const

    const openStatusDialog = (order: IOrder) => {
        const nextStatuses = getAllowedOrderStatuses(order)
        setStatusDialogOrder(order)
        setSelectedStatus(nextStatuses[0] || "")
        setStatusNote("")
    }

    const closeStatusDialog = () => {
        if (isUpdatingStatus) return
        setStatusDialogOrder(null)
        setSelectedStatus("")
        setStatusNote("")
    }

    const openPaymentDialog = (order: IOrder) => {
        const nextStatuses = getAllowedPaymentStatuses(order)
        setPaymentDialogOrder(order)
        setSelectedPaymentStatus(nextStatuses[0] || "")
        setPaymentNote("")
    }

    const closePaymentDialog = () => {
        if (isUpdatingPaymentStatus) return
        setPaymentDialogOrder(null)
        setSelectedPaymentStatus("")
        setPaymentNote("")
    }

    const handleUpdateOrderStatus = async () => {
        if (!statusDialogOrder || !selectedStatus) return

        try {
            setIsUpdatingStatus(true)
            const updatedOrder = await updateOrderStatus(statusDialogOrder._id, selectedStatus, statusNote.trim() || undefined)
            setOrders((current) => current.map((order) => (order._id === updatedOrder._id ? updatedOrder : order)))
            toast.success(`Order marked as ${ORDER_STATUS_LABELS[selectedStatus]}`)
            closeStatusDialog()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to update order status")
        } finally {
            setIsUpdatingStatus(false)
        }
    }

    const handleUpdatePaymentStatus = async () => {
        if (!paymentDialogOrder || !selectedPaymentStatus) return

        try {
            setIsUpdatingPaymentStatus(true)
            const updatedOrder = await updatePaymentStatus(paymentDialogOrder._id, selectedPaymentStatus, paymentNote.trim() || undefined)
            setOrders((current) => current.map((order) => (order._id === updatedOrder._id ? updatedOrder : order)))
            toast.success(`Payment marked as ${PAYMENT_STATUS_LABELS[selectedPaymentStatus]}`)
            closePaymentDialog()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to update payment status")
        } finally {
            setIsUpdatingPaymentStatus(false)
        }
    }

    const handleCreatedOrder = useCallback((createdOrder: IOrder) => {
        setCurrentPage(1)
        setTotalOrders((current) => current + 1)

        if (statusFilter === "ALL" || statusFilter === createdOrder.status) {
            setOrders((current) => [
                createdOrder,
                ...current.filter((order) => order._id !== createdOrder._id),
            ].slice(0, pageSize))
        }
    }, [pageSize, statusFilter])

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
            <main className="min-w-0 bg-white px-3 pb-5 pt-3 min-[360px]:px-4 md:bg-transparent md:px-6 md:py-5">
                <section className="grid min-w-0 grid-cols-2 gap-3 min-[430px]:grid-cols-6 md:hidden">
                    {mobileStats.map((stat) => (
                        <OrderMobileStatCard key={stat.label} {...stat} loading={loading} />
                    ))}
                </section>

                <section className="hidden min-w-0 grid-cols-2 gap-3 md:grid lg:grid-cols-3 2xl:grid-cols-6">
                    {stats.map((stat) => (
                        <OrderStatCard key={stat.label} {...stat} loading={loading} />
                    ))}
                </section>

                <section className="mt-4 space-y-3 md:hidden">
                    <div className="no-scrollbar flex min-w-0 gap-1.5 overflow-x-auto pb-1 min-[430px]:gap-2">
                        {MOBILE_FILTER_TABS.map((tab) => {
                            const active = statusFilter === tab.value
                            const TabIcon = tab.icon
                            const iconToneClass = {
                                blue: "text-blue-600",
                                orange: "text-orange-500",
                                green: "text-green-600",
                                teal: "text-teal-600",
                            }[tab.tone]

                            return (
                                <button
                                    key={tab.value}
                                    type="button"
                                    onClick={() => {
                                        setStatusFilter(tab.value)
                                        setCurrentPage(1)
                                    }}
                                    className={cn(
                                        "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-semibold text-[#050b2f] shadow-[0_8px_24px_rgba(15,23,42,0.05)] transition active:scale-[0.98] min-[430px]:h-11 min-[430px]:gap-2 min-[430px]:text-sm",
                                        active && "border-[#030a2f] bg-[#030a2f] text-white shadow-[0_12px_26px_rgba(3,10,47,0.18)]"
                                    )}
                                >
                                    <TabIcon className={cn("size-4", active ? "text-white" : iconToneClass)} />
                                    {tab.label}
                                </button>
                            )
                        })}
                    </div>

                    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_2.5rem] gap-2">
                        <div className="relative min-w-0">
                            <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-500" />
                            <Input
                                value={searchQuery}
                                onChange={(event) => {
                                    setSearchQuery(event.target.value)
                                    setCurrentPage(1)
                                }}
                                placeholder="Search order ID or phone..."
                                className="h-10 min-w-0 rounded-xl border-slate-200 bg-white pl-12 text-sm font-medium text-[#050b2f] shadow-[0_10px_28px_rgba(15,23,42,0.035)] placeholder:text-slate-500 min-[390px]:h-11"
                            />
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => setCreateOrderSheetOpen(true)}
                            className="size-10 shrink-0 rounded-xl border-slate-200 bg-white text-[#050b2f] shadow-[0_10px_28px_rgba(15,23,42,0.045)] hover:bg-white min-[390px]:size-11"
                            aria-label="Create order"
                        >
                            <Plus className="size-5 stroke-[2.1]" />
                        </Button>
                    </div>

                    <div className="flex min-w-0 items-center justify-between gap-2">
                        <button
                            type="button"
                            className="inline-flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50/60 px-3 text-sm font-semibold text-[#050b2f] shadow-[0_8px_22px_rgba(15,23,42,0.04)]"
                        >
                            <CalendarDays className="size-4 shrink-0" />
                            <span className="truncate">Date: May 17, 2025</span>
                            <ChevronDown className="size-4 shrink-0" />
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery("")
                                setStatusFilter("ALL")
                                setCodFilter("ALL")
                                setCurrentPage(1)
                            }}
                            className="shrink-0 text-sm font-semibold text-blue-600"
                        >
                            Clear all
                        </button>
                    </div>
                </section>

                <section className="mt-4 hidden min-w-0 md:flex md:flex-col md:gap-3 xl:flex-row xl:items-center xl:justify-between">
                    <div className="no-scrollbar flex min-w-0 gap-2 overflow-x-auto pb-1">
                        {FILTER_TABS.map((tab) => {
                            const active = statusFilter === tab.value
                            const TabIcon = FILTER_TAB_ICONS[tab.value]
                            return (
                                <button
                                    key={tab.value}
                                    type="button"
                                    onClick={() => {
                                        setStatusFilter(tab.value)
                                        setCurrentPage(1)
                                    }}
                                    className={cn(
                                        "inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-[0_8px_24px_rgba(15,23,42,0.05)] transition-colors hover:bg-slate-50 md:h-10 md:rounded-full md:border-border md:bg-background md:px-4 md:text-sm md:text-foreground md:shadow-xs",
                                        active && "border-[#030a2f] bg-[#030a2f] text-white shadow-[0_12px_26px_rgba(3,10,47,0.18)] hover:bg-[#030a2f] md:border-[#030a2f] md:bg-[#030a2f] md:text-white md:hover:bg-[#030a2f]"
                                    )}
                                >
                                    <TabIcon className={cn("size-4 shrink-0", active ? "text-white" : "text-slate-500")} />
                                    <span className="whitespace-nowrap">{tab.label}</span>
                                </button>
                            )
                        })}
                    </div>

                    <div className="mt-3 grid min-w-0 grid-cols-2 gap-2 min-[360px]:gap-3 md:mt-0 md:flex md:items-center">
                        <Button
                            type="button"
                            className="hidden h-10 rounded-md bg-black text-white hover:bg-black/90 min-[360px]:h-11 md:inline-flex"
                            onClick={() => setCreateOrderSheetOpen(true)}
                        >
                            <PackagePlus className="size-4" />
                            Create Order
                        </Button>

                        <Select value={codFilter} onValueChange={(value) => setCodFilter(value as "ALL" | "COD")}>
                            <SelectTrigger className="h-10 min-w-0 rounded-md border-border bg-background px-2 text-xs min-[360px]:h-11 min-[360px]:px-3 min-[360px]:text-sm md:w-52 md:px-4">
                                <span className="mr-1 truncate text-muted-foreground min-[360px]:mr-2">COD Status:</span>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">All</SelectItem>
                                <SelectItem value="COD">COD only</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={sortBy} onValueChange={(value) => setSortBy(value as "NEWEST" | "OLDEST")}>
                            <SelectTrigger className="h-10 min-w-0 rounded-md border-border bg-background px-2 text-xs min-[360px]:h-11 min-[360px]:px-3 min-[360px]:text-sm md:w-52 md:px-4">
                                <span className="mr-1 truncate text-muted-foreground min-[360px]:mr-2">Sort by:</span>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="NEWEST">Newest First</SelectItem>
                                <SelectItem value="OLDEST">Oldest First</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </section>

                <section className="mt-4 min-w-0 overflow-visible rounded-none border-0 bg-transparent shadow-none md:mt-4 md:overflow-hidden md:rounded-xl md:border md:border-border md:bg-card md:shadow-xs">
                    <div className="hidden border-b px-5 py-5 md:block">
                        <div className="flex items-start gap-3">
                            <span className="mt-0.5 flex size-8 items-center justify-center rounded-md bg-muted text-foreground">
                                <ClipboardList className="size-5" />
                            </span>
                            <div>
                                <h2 className="text-2xl font-semibold leading-8 tracking-normal text-foreground">
                                    All Orders
                                </h2>
                                <p className="mt-1 text-sm font-medium text-muted-foreground">
                                    Manage and track customer orders <span className="px-1">•</span>
                                    <span className="text-green-600">COD only</span>
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="hidden md:block">
                        <Table>
                            <TableHeader>
                                <TableRow className="border-b bg-muted/30 hover:bg-muted/30">
                                    <TableHead className="h-12 px-5 text-sm font-semibold text-foreground">Order ID</TableHead>
                                    <TableHead className="h-12 px-5 text-sm font-semibold text-foreground">Customer</TableHead>
                                    <TableHead className="h-12 px-5 text-sm font-semibold text-foreground">Phone</TableHead>
                                    <TableHead className="h-12 px-5 text-sm font-semibold text-foreground">Items</TableHead>
                                    <TableHead className="h-12 px-5 text-sm font-semibold text-foreground">Total</TableHead>
                                    <TableHead className="h-12 px-5 text-sm font-semibold text-foreground">Payment</TableHead>
                                    <TableHead className="h-12 px-5 text-sm font-semibold text-foreground">Status</TableHead>
                                    <TableHead className="h-12 px-5 text-sm font-semibold text-foreground">Date</TableHead>
                                    <TableHead className="h-12 px-5 text-right text-sm font-semibold text-foreground">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <OrdersSkeleton />
                                ) : visibleOrders.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={9} className="h-72 text-center text-muted-foreground">
                                            No orders found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    visibleOrders.map((order, index) => (
                                        <TableRow key={order._id} className="border-b last:border-0">
                                            <TableCell className="px-5 py-4">
                                                <div className="flex items-start gap-2">
                                                    <Package className="mt-0.5 size-4 text-muted-foreground" />
                                                    <div>
                                                        <Link href={`/dashboard/orders/${order._id}`} className="font-semibold text-foreground hover:underline">
                                                            {order.order_number}
                                                        </Link>
                                                        <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                                                            {getOrderShortCode(order, index)}
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-5 py-4">
                                                <p className="font-semibold text-foreground">{getCustomerName(order)}</p>
                                                <p className="mt-1 text-xs font-medium text-muted-foreground">{getCustomerLocation(order)}</p>
                                            </TableCell>
                                            <TableCell className="px-5 py-4 text-sm font-medium text-muted-foreground">
                                                {getCustomerPhone(order)}
                                            </TableCell>
                                            <TableCell className="px-5 py-4 text-sm font-medium text-muted-foreground">
                                                {order.item_count || order.order_items?.length || 0} item{(order.item_count || order.order_items?.length || 0) !== 1 ? "s" : ""}
                                            </TableCell>
                                            <TableCell className="px-5 py-4 font-semibold text-foreground">
                                                {formatCurrency(order.total)}
                                            </TableCell>
                                            <TableCell className="px-5 py-4">
                                                <span className="rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-semibold text-foreground">
                                                    {order.payment_method}
                                                </span>
                                            </TableCell>
                                            <TableCell className="px-5 py-4">
                                                <span className={getStatusBadgeClass(order.status)}>
                                                    {ORDER_STATUS_LABELS[order.status]}
                                                </span>
                                            </TableCell>
                                            <TableCell className="px-5 py-4 text-sm font-medium text-muted-foreground">
                                                {formatDate(order.created_at)}
                                            </TableCell>
                                            <TableCell className="px-5 py-4">
                                                <OrderActions
                                                    order={order}
                                                    onStatus={() => openStatusDialog(order)}
                                                    onPayment={() => openPaymentDialog(order)}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <div className="grid min-w-0 gap-3 py-3 md:hidden">
                        {loading ? (
                            Array.from({ length: 5 }).map((_, index) => (
                                <div key={index} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_10px_26px_rgba(15,23,42,0.06)]">
                                    <Skeleton className="h-5 w-32" />
                                    <Skeleton className="mt-4 h-16 w-full" />
                                    <Skeleton className="mt-4 h-8 w-full" />
                                </div>
                            ))
                        ) : visibleOrders.length === 0 ? (
                            <div className="flex min-h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white text-muted-foreground">
                                No orders found.
                            </div>
                        ) : (
                            visibleOrders.map((order, index) => (
                                <MobileOrderCard
                                    key={order._id}
                                    order={order}
                                    index={index}
                                />
                            ))
                        )}
                    </div>

                    <div className="hidden md:block">
                        <PaginationFooter
                            currentPage={currentPage}
                            pageSize={pageSize}
                            totalOrders={totalOrders}
                            totalPages={totalPages}
                            loading={loading}
                            setCurrentPage={setCurrentPage}
                            setPageSize={setPageSize}
                        />
                    </div>
                </section>

                <Dialog open={Boolean(statusDialogOrder)} onOpenChange={(open) => !open && closeStatusDialog()}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Update Order Status</DialogTitle>
                            <DialogDescription>
                                {statusDialogOrder
                                    ? `${statusDialogOrder.order_number} is currently ${ORDER_STATUS_LABELS[statusDialogOrder.status]}.`
                                    : "Choose the next status for this order."}
                            </DialogDescription>
                        </DialogHeader>

                        {statusDialogOrder ? (
                            getAllowedOrderStatuses(statusDialogOrder).length > 0 ? (
                                <div className="space-y-4">
                                    <div className="space-y-3">
                                        <Label htmlFor="order-status">Next status</Label>
                                        <Select
                                            value={selectedStatus}
                                            onValueChange={(value) => setSelectedStatus(value as OrderStatus)}
                                            disabled={isUpdatingStatus}
                                        >
                                            <SelectTrigger id="order-status">
                                                <SelectValue placeholder="Select status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    {getAllowedOrderStatuses(statusDialogOrder).map((status) => (
                                                        <SelectItem key={status} value={status}>
                                                            {ORDER_STATUS_LABELS[status]}
                                                        </SelectItem>
                                                    ))}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                        <p className="text-xs text-muted-foreground">
                                            After shipping, use Returned for refused, unreachable, wrong address, failed courier, or parcel return cases.
                                        </p>
                                    </div>

                                    <Separator />

                                    <div className="space-y-2">
                                        <Label htmlFor="order-status-note">Note</Label>
                                        <Textarea
                                            id="order-status-note"
                                            value={statusNote}
                                            onChange={(event) => setStatusNote(event.target.value)}
                                            placeholder="Optional reason or internal note"
                                            disabled={isUpdatingStatus}
                                            rows={3}
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                                    This order has no valid next status.
                                </div>
                            )
                        ) : null}

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={closeStatusDialog} disabled={isUpdatingStatus}>
                                Close
                            </Button>
                            <Button
                                type="button"
                                onClick={handleUpdateOrderStatus}
                                disabled={
                                    isUpdatingStatus ||
                                    !statusDialogOrder ||
                                    !selectedStatus ||
                                    getAllowedOrderStatuses(statusDialogOrder).length === 0
                                }
                            >
                                {isUpdatingStatus ? "Updating..." : "Update status"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <Dialog open={Boolean(paymentDialogOrder)} onOpenChange={(open) => !open && closePaymentDialog()}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Update Payment Status</DialogTitle>
                            <DialogDescription>
                                {paymentDialogOrder
                                    ? `${paymentDialogOrder.order_number} payment is currently ${PAYMENT_STATUS_LABELS[normalizePaymentStatus(paymentDialogOrder.payment_status)]}.`
                                    : "Choose the next payment status for this order."}
                            </DialogDescription>
                        </DialogHeader>

                        {paymentDialogOrder ? (
                            getAllowedPaymentStatuses(paymentDialogOrder).length > 0 ? (
                                <div className="space-y-4">
                                    <div className="space-y-3">
                                        <Label htmlFor="payment-status">Next payment status</Label>
                                        <Select
                                            value={selectedPaymentStatus}
                                            onValueChange={(value) => setSelectedPaymentStatus(value as PaymentStatus)}
                                            disabled={isUpdatingPaymentStatus}
                                        >
                                            <SelectTrigger id="payment-status">
                                                <SelectValue placeholder="Select payment status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    {getAllowedPaymentStatuses(paymentDialogOrder).map((status) => (
                                                        <SelectItem key={status} value={status}>
                                                            {PAYMENT_STATUS_LABELS[status]}
                                                        </SelectItem>
                                                    ))}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <Separator />

                                    <div className="space-y-2">
                                        <Label htmlFor="payment-status-note">Note</Label>
                                        <Textarea
                                            id="payment-status-note"
                                            value={paymentNote}
                                            onChange={(event) => setPaymentNote(event.target.value)}
                                            placeholder="Optional payment note or refund reference"
                                            disabled={isUpdatingPaymentStatus}
                                            rows={3}
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                                    This payment has no valid next status.
                                </div>
                            )
                        ) : null}

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={closePaymentDialog} disabled={isUpdatingPaymentStatus}>
                                Close
                            </Button>
                            <Button
                                type="button"
                                onClick={handleUpdatePaymentStatus}
                                disabled={
                                    isUpdatingPaymentStatus ||
                                    !paymentDialogOrder ||
                                    !selectedPaymentStatus ||
                                    getAllowedPaymentStatuses(paymentDialogOrder).length === 0
                                }
                            >
                                {isUpdatingPaymentStatus ? "Updating..." : "Update payment"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <AdminCreateOrderSheet
                    open={createOrderSheetOpen}
                    onOpenChange={setCreateOrderSheetOpen}
                    onCreated={handleCreatedOrder}
                />
            </main>
        </PageLayout>
    )
}

function OrderStatCard({
    label,
    value,
    trend,
    icon: Icon,
    tone,
    badge,
    down = false,
    loading,
}: {
    label: string
    value: number
    trend: string
    icon: React.ComponentType<{ className?: string }>
    tone: string
    badge?: string
    down?: boolean
    loading: boolean
}) {
    const toneStyleMap = {
        green: {
            card: "border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-white",
            icon: "border-emerald-200 bg-emerald-50 text-emerald-600",
            spark: "from-emerald-300 to-emerald-500",
        },
        orange: {
            card: "border-orange-200 bg-gradient-to-br from-orange-50 via-white to-white",
            icon: "border-orange-200 bg-orange-50 text-orange-500",
            spark: "from-orange-300 to-orange-500",
        },
        blue: {
            card: "border-blue-200 bg-gradient-to-br from-blue-50 via-white to-white",
            icon: "border-blue-200 bg-blue-50 text-blue-600",
            spark: "from-blue-300 to-blue-500",
        },
        purple: {
            card: "border-purple-200 bg-gradient-to-br from-purple-50 via-white to-white",
            icon: "border-purple-200 bg-purple-50 text-purple-600",
            spark: "from-purple-300 to-purple-500",
        },
        red: {
            card: "border-rose-200 bg-gradient-to-br from-rose-50 via-white to-white",
            icon: "border-rose-200 bg-rose-50 text-rose-600",
            spark: "from-rose-300 to-rose-500",
        },
    }
    const toneStyles = toneStyleMap[tone as keyof typeof toneStyleMap] ?? toneStyleMap.green
    const TrendIcon = down ? ArrowDown : ArrowUp

    return (
        <div className={cn("min-w-0 overflow-hidden rounded-[1.15rem] border p-3 shadow-[0_10px_28px_rgba(15,23,42,0.06)] md:rounded-xl md:border-border md:bg-none md:bg-card md:p-4 md:shadow-xs", toneStyles.card)}>
            <div className="flex min-w-0 items-start gap-2 min-[360px]:gap-3 md:items-center md:gap-4">
                <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-2xl border md:size-12 md:rounded-full md:border-0", toneStyles.icon)}>
                    <Icon className="size-5 md:size-6" />
                </span>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold leading-5 text-slate-800 md:text-sm md:leading-5 md:text-foreground">{label}</p>
                    {loading ? (
                        <Skeleton className="mt-2 h-6 w-12 min-[360px]:h-7 min-[360px]:w-16" />
                    ) : (
                        <p className="mt-1 truncate text-3xl font-bold leading-8 tracking-tight text-slate-950 md:text-3xl md:font-semibold md:leading-8 md:tracking-normal md:text-foreground">{value}</p>
                    )}
                    <p className="mt-2 flex flex-wrap items-center gap-x-1 text-xs font-medium leading-4 text-slate-500 md:text-muted-foreground">
                        <span className={cn("inline-flex items-center gap-0.5 font-semibold", down ? "text-red-600" : "text-green-600")}>
                            <TrendIcon className="size-3" />
                            {trend}
                        </span>
                        <span className="hidden min-[390px]:inline">vs last 7 days</span>
                    </p>
                    {badge ? (
                        <span className="mt-2 inline-flex rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-600">
                            {badge}
                        </span>
                    ) : null}
                </div>
            </div>
            <span className={cn("mt-3 block h-1.5 w-20 rounded-full bg-gradient-to-r opacity-80 md:hidden", toneStyles.spark)} />
        </div>
    )
}

type OrderMobileStatTone = "blue" | "orange" | "purple" | "green" | "pink"

const ORDER_MOBILE_STAT_TONES: Record<OrderMobileStatTone, {
    card: string
    icon: string
    line: string
}> = {
    blue: {
        card: "border-blue-100 bg-[linear-gradient(135deg,#f8fbff_0%,#ffffff_52%,#f1f6ff_100%)]",
        icon: "border-blue-100 bg-blue-50 text-blue-600",
        line: "#2563eb",
    },
    orange: {
        card: "border-orange-100 bg-[linear-gradient(135deg,#fffaf4_0%,#ffffff_52%,#fff6eb_100%)]",
        icon: "border-orange-100 bg-orange-50 text-orange-500",
        line: "#f97316",
    },
    purple: {
        card: "border-purple-100 bg-[linear-gradient(135deg,#fbf7ff_0%,#ffffff_52%,#f8f1ff_100%)]",
        icon: "border-purple-100 bg-purple-50 text-purple-600",
        line: "#a855f7",
    },
    green: {
        card: "border-green-100 bg-[linear-gradient(135deg,#f7fff9_0%,#ffffff_52%,#f1fbf4_100%)]",
        icon: "border-green-100 bg-green-50 text-green-600",
        line: "#22c55e",
    },
    pink: {
        card: "border-rose-100 bg-[linear-gradient(135deg,#fff7fb_0%,#ffffff_52%,#fff2f7_100%)]",
        icon: "border-rose-100 bg-rose-50 text-rose-600",
        line: "#ec4899",
    },
}

function OrderMobileStatSparkline({ tone }: { tone: OrderMobileStatTone }) {
    const pointsByTone: Record<OrderMobileStatTone, string> = {
        blue: "2 32,18 18,33 12,48 17,62 7,78 5,90 4",
        orange: "2 30,16 12,31 25,46 25,58 4,74 19,90 18",
        purple: "2 28,17 12,33 25,48 7,62 18,76 8,90 4",
        green: "2 30,18 18,34 10,50 13,66 2,82 2,90 2",
        pink: "2 30,17 18,32 23,48 9,64 10,80 4,90 2",
    }
    const endYByTone: Record<OrderMobileStatTone, number> = {
        blue: 4,
        orange: 18,
        purple: 4,
        green: 2,
        pink: 2,
    }

    return (
        <svg viewBox="0 0 92 36" className="absolute bottom-2.5 right-2.5 h-6 w-11 opacity-95 min-[360px]:w-12 min-[430px]:w-11" fill="none" aria-hidden="true">
            <polyline points={pointsByTone[tone]} stroke={ORDER_MOBILE_STAT_TONES[tone].line} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="90" cy={endYByTone[tone]} r="2" fill={ORDER_MOBILE_STAT_TONES[tone].line} />
        </svg>
    )
}

function OrderMobileStatCard({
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
    icon: React.ComponentType<{ className?: string }>
    tone: OrderMobileStatTone
    detail: string
    trend?: string
    loading: boolean
    className?: string
}) {
    const toneStyles = ORDER_MOBILE_STAT_TONES[tone]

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
                        <span aria-hidden="true">^</span>
                        {trend}
                    </p>
                ) : null}
                <p className={cn("whitespace-nowrap text-[11px] leading-4 text-slate-600 min-[430px]:text-[10px]", trend ? "mt-0.5" : "mt-2")}>{detail}</p>
            </div>
            <OrderMobileStatSparkline tone={tone} />
        </article>
    )
}

function OrderActions({
    order,
    onStatus,
    onPayment,
}: {
    order: IOrder
    onStatus: () => void
    onPayment: () => void
}) {
    return (
        <div className="flex items-center justify-end gap-2">
            <Button variant="outline" size="icon-sm" className="size-9 rounded-md" render={<Link href={`/dashboard/orders/${order._id}`} />}>
                <Eye className="size-4" />
                <span className="sr-only">View order</span>
            </Button>
            <Button variant="outline" size="icon-sm" className="size-9 rounded-md">
                <Printer className="size-4" />
                <span className="sr-only">Print order</span>
            </Button>
            <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="outline" size="icon-sm" className="size-9 rounded-md" />}>
                    <MoreVertical className="size-4" />
                    <span className="sr-only">Order actions</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem disabled={getAllowedOrderStatuses(order).length === 0} onClick={onStatus}>
                        Update status
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled={getAllowedPaymentStatuses(order).length === 0} onClick={onPayment}>
                        Update payment
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}

function MobileOrderCard({
    order,
    index,
}: {
    order: IOrder
    index: number
}) {
    const itemCount = order.item_count || order.order_items?.length || 0
    const mobileDate = formatMobileOrderDate(order.created_at)
    const renderStatusBadge = () => (
        <span className={cn(getStatusBadgeClass(order.status), "max-w-full truncate border-0 px-2 py-1 text-[10px] leading-none")}>
            {ORDER_STATUS_LABELS[order.status]}
        </span>
    )
    const renderItemChip = () => (
        <span className="inline-flex h-8 items-center gap-1 rounded-lg bg-slate-100 px-2 text-xs font-semibold text-[#34466d]">
            <Package className="size-4" />
            {itemCount} Item{itemCount !== 1 ? "s" : ""}
        </span>
    )
    const renderActionButtons = () => (
        <div className="flex gap-2">
            <Link
                href={`/dashboard/orders/${order._id}`}
                className="inline-flex size-9 items-center justify-center rounded-lg border border-blue-200 bg-white text-blue-600 shadow-xs"
                aria-label={`View ${order.order_number}`}
            >
                <Eye className="size-5" />
            </Link>
            <a
                href={`tel:${getCustomerPhone(order)}`}
                className="inline-flex size-9 items-center justify-center rounded-lg border border-emerald-200 bg-white text-emerald-600 shadow-xs"
                aria-label={`Call ${getCustomerName(order)}`}
            >
                <Phone className="size-5" />
            </a>
        </div>
    )

    return (
        <article className="relative min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_10px_26px_rgba(15,23,42,0.055)]">
            <span className={cn("absolute inset-y-0 left-0 w-1.5", STATUS_ACCENT_CLASSES[order.status])} />

            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_4.85rem] gap-x-2 gap-y-2 p-3 pl-5 min-[390px]:grid-cols-[minmax(0,1fr)_4.7rem_4.35rem]">
                <div className="min-w-0">
                    <div className="flex min-w-0 items-start gap-2">
                        <Link href={`/dashboard/orders/${order._id}`} className="block min-w-0 flex-1 truncate text-base font-semibold leading-5 tracking-normal text-[#050b2f]">
                            {order.order_number || getOrderShortCode(order, index)}
                        </Link>
                    </div>
                    <span className="mt-1 inline-flex min-[390px]:hidden">
                        {renderStatusBadge()}
                    </span>
                    <p className="mt-2.5 truncate text-sm font-semibold leading-4 text-[#34466d] min-[390px]:mt-2 min-[390px]:font-medium">{getCustomerName(order)}</p>
                    <div className="mt-2 space-y-1.5 text-xs font-medium leading-4 text-[#34466d] min-[390px]:mt-1.5 min-[390px]:space-y-1">
                        <p className="flex min-w-0 items-center gap-2">
                            <Phone className="size-3.5 shrink-0" />
                            <span className="truncate">{getCustomerPhone(order)}</span>
                        </p>
                        <p className="flex min-w-0 items-center gap-2">
                            <MapPin className="size-3.5 shrink-0" />
                            <span className="truncate">{getCustomerLocation(order) || order.shipping_address_line}</span>
                        </p>
                        <p className="flex min-w-0 items-center gap-2">
                            <CalendarDays className="size-3.5 shrink-0" />
                            <span className="truncate">
                                {mobileDate.date}
                                <span className="px-1.5" aria-hidden="true">&bull;</span>
                                {mobileDate.time}
                            </span>
                        </p>
                    </div>
                </div>

                <div className="hidden min-w-0 flex-col items-center justify-between gap-3 py-0.5 min-[390px]:flex">
                    {renderStatusBadge()}
                    {renderItemChip()}
                </div>

                <div className="flex min-w-0 flex-col items-end justify-between gap-2 py-0.5">
                    <div className="min-w-0 text-right">
                        <p className="truncate text-sm font-semibold leading-5 text-[#050b2f]">{formatCurrency(order.total)}</p>
                        <span className={cn("mt-1 inline-flex rounded-md px-2 py-1 text-[10px] font-semibold leading-none", getPaymentMethodClass(order.payment_method))}>
                            {getPaymentMethodLabel(order.payment_method)}
                        </span>
                    </div>
                    <div className="hidden min-[390px]:block">
                        {renderActionButtons()}
                    </div>
                </div>

                <div className="col-span-2 flex min-w-0 items-center justify-end gap-2 min-[390px]:hidden">
                    {renderItemChip()}
                    {renderActionButtons()}
                </div>
            </div>
        </article>
    )
}

function PaginationFooter({
    currentPage,
    pageSize,
    totalOrders,
    totalPages,
    loading,
    setCurrentPage,
    setPageSize,
}: {
    currentPage: number
    pageSize: number
    totalOrders: number
    totalPages: number
    loading: boolean
    setCurrentPage: React.Dispatch<React.SetStateAction<number>>
    setPageSize: React.Dispatch<React.SetStateAction<number>>
}) {
    const pages = Array.from({ length: Math.min(totalPages, 3) }, (_, index) => index + 1)
    const shownStart = totalOrders > 0 ? (currentPage - 1) * pageSize + 1 : 0
    const shownEnd = Math.min(currentPage * pageSize, totalOrders)

    return (
        <div className="flex min-w-0 flex-col gap-4 border-t px-3 py-4 min-[360px]:px-4 md:flex-row md:items-center md:justify-between md:px-5">
            <p className="text-xs font-medium text-muted-foreground min-[360px]:text-sm">
                {totalOrders > 0
                    ? `Showing ${shownStart} to ${shownEnd} of ${totalOrders} orders`
                    : "Showing 0 orders"}
            </p>

            <div className="flex min-w-0 items-center justify-between gap-3 md:justify-end">
                <div className="flex min-w-0 items-center gap-1 min-[360px]:gap-2">
                    <Button
                        variant="outline"
                        size="icon-sm"
                        className="size-9 rounded-md min-[360px]:size-10"
                        disabled={currentPage === 1 || loading}
                        onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                    >
                        <ChevronLeft className="size-4" />
                    </Button>
                    {pages.map((page) => (
                        <Button
                            key={page}
                            variant={currentPage === page ? "default" : "outline"}
                            className={cn(
                                "size-9 rounded-md p-0 min-[360px]:size-10",
                                currentPage === page && "bg-black text-white hover:bg-black/90"
                            )}
                            disabled={loading}
                            onClick={() => setCurrentPage(page)}
                        >
                            {page}
                        </Button>
                    ))}
                    {totalPages > 4 ? (
                        <>
                            <span className="px-1 text-muted-foreground">...</span>
                            <Button
                                variant="outline"
                                className="size-9 rounded-md p-0 min-[360px]:size-10"
                                disabled={loading}
                                onClick={() => setCurrentPage(totalPages)}
                            >
                                {totalPages}
                            </Button>
                        </>
                    ) : null}
                    <Button
                        variant="outline"
                        size="icon-sm"
                        className="size-9 rounded-md min-[360px]:size-10"
                        disabled={currentPage === totalPages || loading}
                        onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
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
                    <SelectTrigger className="hidden h-10 w-32 rounded-md md:flex">
                        <SelectValue />
                        <span className="text-muted-foreground">/ page</span>
                        <ChevronDown className="size-4" />
                    </SelectTrigger>
                    <SelectContent>
                        {[10, 20, 50, 100].map((size) => (
                            <SelectItem key={size} value={`${size}`}>
                                {size}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    )
}
