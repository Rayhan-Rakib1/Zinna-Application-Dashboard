"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import { HugeiconsIcon } from "@hugeicons/react"
import {
    ArrowLeft01Icon,
    CallIcon,
    Clock01Icon,
    CreditCardIcon,
    DeliveryTruck01Icon,
    Home01Icon,
    InformationCircleIcon,
    Note01Icon,
    PackageIcon,
    ShoppingBasketIcon,
} from "@hugeicons/core-free-icons"
import { PageLayout } from "@/components/shared"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { fetchOrderById } from "@/lib/api/orders"
import { IOrder, IOrderItem, OrderStatus, PaymentStatus } from "@/types/order"

const STATUS_BADGE_BASE_CLASS = "rounded-full border px-3 py-1 text-sm font-semibold"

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

const ORDER_STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
    PENDING: "border-border bg-muted/40 text-foreground",
    CONFIRMED: "border-primary/30 bg-primary/10 text-primary",
    PROCESSING: "border-primary/30 bg-primary/10 text-primary",
    SHIPPED: "border-primary/30 bg-primary/10 text-primary",
    DELIVERED: "border-primary/30 bg-primary/10 text-primary",
    COMPLETED: "border-primary/30 bg-primary/10 text-primary",
    CANCELLED: "border-destructive/30 bg-destructive/10 text-destructive",
    RETURNED: "border-destructive/30 bg-destructive/10 text-destructive",
    REFUNDED: "border-destructive/30 bg-destructive/10 text-destructive",
}

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
    UNPAID: "Unpaid",
    PAID: "Paid",
    REFUND_PENDING: "Refund Pending",
    REFUNDED: "Refunded",
    FAILED: "Failed",
}

const PAYMENT_STATUS_BADGE_CLASSES: Record<PaymentStatus, string> = {
    UNPAID: "border-border bg-muted/40 text-foreground",
    PAID: "border-primary/30 bg-primary/10 text-primary",
    REFUND_PENDING: "border-border bg-muted/40 text-foreground",
    REFUNDED: "border-destructive/30 bg-destructive/10 text-destructive",
    FAILED: "border-destructive/30 bg-destructive/10 text-destructive",
}

function formatDate(dateString?: string | null) {
    if (!dateString) return "Not set"

    return new Date(dateString).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    })
}

function formatCurrency(amount?: number | null) {
    return new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency: "BDT",
        minimumFractionDigits: 0,
    }).format(amount || 0)
}

function normalizePaymentStatus(status: string): PaymentStatus {
    if (status === "PENDING" || status === "PROCESSING") return "UNPAID"
    return status as PaymentStatus
}

function getOrderStatusBadgeClass(status: OrderStatus) {
    return `${STATUS_BADGE_BASE_CLASS} ${ORDER_STATUS_BADGE_CLASSES[status]}`
}

function getPaymentStatusBadgeClass(status: string) {
    return `${STATUS_BADGE_BASE_CLASS} ${PAYMENT_STATUS_BADGE_CLASSES[normalizePaymentStatus(status)]}`
}

function getCustomerName(order: IOrder) {
    if (!order.customer || typeof order.customer === "string") return order.shipping_full_name
    return order.customer.name || order.shipping_full_name
}

function getCustomerEmail(order: IOrder) {
    if (!order.customer || typeof order.customer === "string") return null
    return order.customer.email || null
}

function getCustomerPhone(order: IOrder) {
    if (!order.customer || typeof order.customer === "string") return order.shipping_phone
    return order.customer.phone || order.shipping_phone
}

type AttributeRecord = Record<string, unknown>

function formatAttribute(attribute: unknown) {
    if (typeof attribute === "object" && attribute !== null && !Array.isArray(attribute)) {
        const record = attribute as AttributeRecord
        const firstKey = Object.keys(record)[0]
        const labelValue = record.name ?? record.label ?? record.key ?? firstKey
        const label = typeof labelValue === "string" ? labelValue : firstKey
        const rawValue = record.value ?? record.val ?? (label ? record[label] : undefined)

        if (label && rawValue !== undefined && rawValue !== null && typeof rawValue !== "object") {
            return `${label}: ${String(rawValue)}`
        }

        return JSON.stringify(record)
    }

    return String(attribute)
}

function formatAttributes(item: IOrderItem) {
    if (!item.attributes) return []

    const rawAttributes: unknown = item.attributes

    if (Array.isArray(rawAttributes)) {
        return rawAttributes.map(formatAttribute)
    }

    if (typeof rawAttributes === "object") {
        return Object.entries(item.attributes).map(([key, value]) => {
            if (value && typeof value === "object") {
                return `${key}: ${JSON.stringify(value)}`
            }
            return `${key}: ${String(value)}`
        })
    }

    return []
}

function SectionHeader({
    icon,
    title,
    description,
}: {
    icon: typeof ShoppingBasketIcon
    title: string
    description?: string
}) {
    return (
        <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/40">
                <HugeiconsIcon icon={icon} strokeWidth={2} className="size-4 text-muted-foreground" />
            </div>
            <div>
                <h2 className="text-base font-semibold">{title}</h2>
                {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
            </div>
        </div>
    )
}

function Timeline({
    title,
    entries,
}: {
    title: string
    entries: Array<{
        previous_status: string | null
        new_status: string
        changed_at: string
        note?: string | null
    }>
}) {
    return (
        <section className="rounded-lg border bg-card p-4">
            <SectionHeader icon={Clock01Icon} title={title} description="Latest changes are shown in order." />
            <div className="mt-4 space-y-3">
                {entries.length > 0 ? (
                    entries.map((entry, index) => (
                        <div key={`${entry.new_status}-${entry.changed_at}-${index}`} className="relative pl-6">
                            <span className="absolute left-0 top-1.5 size-2.5 rounded-full bg-primary" />
                            {index < entries.length - 1 ? <span className="absolute bottom-[-14px] left-1 top-5 w-px bg-border" /> : null}
                            <div className="rounded-md border bg-background p-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-sm font-medium">
                                        {entry.previous_status || "New"} to {entry.new_status}
                                    </p>
                                    <span className="text-xs text-muted-foreground">{formatDate(entry.changed_at)}</span>
                                </div>
                                {entry.note ? <p className="mt-1 text-sm text-muted-foreground">{entry.note}</p> : null}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                        No history recorded yet.
                    </div>
                )}
            </div>
        </section>
    )
}

function OrderDetailsSkeleton() {
    return (
        <PageLayout>
            <div className="dashboard-page">
                <Skeleton className="h-9 w-24" />
                <Skeleton className="h-20 rounded-lg" />
                <div className="grid gap-5 lg:grid-cols-2">
                    <Skeleton className="h-80 rounded-lg" />
                    <div className="space-y-5">
                        <Skeleton className="h-40 rounded-lg" />
                        <Skeleton className="h-40 rounded-lg" />
                    </div>
                </div>
                <div className="grid gap-5 lg:grid-cols-2">
                    <Skeleton className="h-44 rounded-lg" />
                    <Skeleton className="h-44 rounded-lg" />
                </div>
                <div className="grid gap-5 lg:grid-cols-2">
                    <Skeleton className="h-40 rounded-lg" />
                    <Skeleton className="h-40 rounded-lg" />
                </div>
            </div>
        </PageLayout>
    )
}

export default function OrderDetailsPage() {
    const params = useParams()
    const router = useRouter()
    const orderId = params.id as string
    const [order, setOrder] = useState<IOrder | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const loadOrder = async () => {
            try {
                setLoading(true)
                setOrder(await fetchOrderById(orderId))
            } catch (error) {
                toast.error(error instanceof Error ? error.message : "Failed to load order")
            } finally {
                setLoading(false)
            }
        }

        loadOrder()
    }, [orderId])

    if (loading) return <OrderDetailsSkeleton />

    if (!order) {
        return (
            <PageLayout>
                <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
                    <div className="flex size-14 items-center justify-center rounded-md border bg-muted/40">
                        <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} className="size-7 text-muted-foreground" />
                    </div>
                    <div>
                        <h1 className="text-xl font-semibold">Order not found</h1>
                        <p className="text-sm text-muted-foreground">The order may have been removed or you may not have access.</p>
                    </div>
                    <Button variant="outline" onClick={() => router.push("/dashboard/orders")}>
                        Back to orders
                    </Button>
                </div>
            </PageLayout>
        )
    }

    const orderItems = order.order_items || []
    const paymentStatus = normalizePaymentStatus(order.payment_status)
    const address = [order.shipping_address_line, order.shipping_area, order.shipping_city, order.shipping_district]
        .filter(Boolean)
        .join(", ")

    return (
        <PageLayout>
            <div className="dashboard-page-wide text-foreground">
                {/* 1. Top Bar & Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex flex-col gap-3">
                        <Link href="/dashboard/orders" className="inline-flex w-fit items-center gap-2 rounded-md border bg-background px-3 py-1.5 text-sm font-medium text-muted-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground">
                            <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="size-4" />
                            Back to Orders
                        </Link>
                        <div>
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                                <h1 className="text-2xl font-semibold tracking-normal">Order #{order.order_number}</h1>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant="outline" className={getOrderStatusBadgeClass(order.status)}>
                                        {ORDER_STATUS_LABELS[order.status]}
                                    </Badge>
                                    <Badge variant="outline" className={getPaymentStatusBadgeClass(order.payment_status)}>
                                        {PAYMENT_STATUS_LABELS[paymentStatus]}
                                    </Badge>
                                </div>
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">Placed on {formatDate(order.created_at)}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Left Column (Main Content) */}
                    <div className="flex flex-col gap-6 xl:col-span-2">
                        {/* Order Items */}
                        <section className="overflow-hidden rounded-xl border bg-card shadow-xs">
                            <div className="border-b p-5 bg-muted/10">
                                <SectionHeader icon={PackageIcon} title="Order Details" description="Products purchased in this order." />
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[640px] text-sm">
                                    <thead className="bg-muted/30 text-left text-xs uppercase tracking-wide text-muted-foreground">
                                        <tr>
                                            <th className="px-5 py-3 font-medium">Product</th>
                                            <th className="px-5 py-3 text-right font-medium">Price</th>
                                            <th className="px-5 py-3 text-right font-medium">Qty</th>
                                            <th className="px-5 py-3 text-right font-medium">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {orderItems.length > 0 ? (
                                            orderItems.map((item) => {
                                                const attributes = formatAttributes(item)
                                                return (
                                                    <tr key={item._id} className="align-top hover:bg-muted/10 transition-colors">
                                                        <td className="p-5">
                                                            <div className="flex gap-4">
                                                                <div className="size-16 shrink-0 overflow-hidden rounded-md border bg-muted">
                                                                    {item.product_image ? (
                                                                        <Image
                                                                            src={item.product_image}
                                                                            alt={item.product_name}
                                                                            width={64}
                                                                            height={64}
                                                                            unoptimized
                                                                            className="h-full w-full object-cover"
                                                                        />
                                                                    ) : (
                                                                        <div className="flex h-full w-full items-center justify-center">
                                                                            <HugeiconsIcon icon={PackageIcon} strokeWidth={2} className="size-5 text-muted-foreground" />
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <div className="flex flex-col gap-1 min-w-0">
                                                                    <p className="font-medium text-base">{item.product_name}</p>
                                                                    {item.variant_name && <p className="text-sm text-muted-foreground">{item.variant_name}</p>}
                                                                    {attributes.length > 0 && (
                                                                        <div className="flex flex-wrap gap-1.5 mt-1">
                                                                            {attributes.map((attribute) => (
                                                                                <Badge key={attribute} variant="secondary" className="rounded font-normal text-xs bg-muted/50">
                                                                                    {attribute}
                                                                                </Badge>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="p-5 text-right font-medium text-muted-foreground">{formatCurrency(item.unit_price)}</td>
                                                        <td className="p-5 text-right font-medium text-muted-foreground">x {item.quantity}</td>
                                                        <td className="p-5 text-right font-semibold">{formatCurrency(item.subtotal)}</td>
                                                    </tr>
                                                )
                                            })
                                        ) : (
                                            <tr>
                                                <td colSpan={4} className="p-10 text-center text-muted-foreground">
                                                    No item details available.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Totals Section directly below items */}
                            <div className="border-t bg-muted/5 p-5">
                                <div className="ml-auto w-full max-w-sm space-y-3">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-muted-foreground">Subtotal</span>
                                        <span className="font-medium">{formatCurrency(order.subtotal)}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-muted-foreground">Shipping Cost</span>
                                        <span className="font-medium">{formatCurrency(order.shipping_cost)}</span>
                                    </div>
                                    {order.discount > 0 && (
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">Discount</span>
                                            <span className="font-medium text-primary">-{formatCurrency(order.discount)}</span>
                                        </div>
                                    )}
                                    <div className="mt-3 flex items-center justify-between border-t pt-3">
                                        <span className="font-semibold">Total</span>
                                        <span className="font-bold text-lg">{formatCurrency(order.total)}</span>
                                    </div>
                                    {paymentStatus === "PAID" && (
                                        <div className="flex items-center justify-between pt-1 text-sm text-primary">
                                            <span>Paid</span>
                                            <span className="font-medium">{formatCurrency(order.total)}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* Payment & Fufillment Info side-by-side or stacked */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <section className="rounded-xl border bg-card p-5 shadow-sm space-y-4">
                                <SectionHeader icon={CreditCardIcon} title="Payment Info" />
                                <div className="grid gap-2 text-sm">
                                    <div className="flex justify-between border-b pb-2">
                                        <span className="text-muted-foreground">Method</span>
                                        <span className="font-medium">{order.payment_method || "N/A"}</span>
                                    </div>
                                    <div className="flex justify-between border-b pb-2">
                                        <span className="text-muted-foreground">Transaction ID</span>
                                        <span className="font-medium">{order.transaction_id || "-"}</span>
                                    </div>
                                    {order.paid_at && (
                                        <div className="flex justify-between border-b pb-2">
                                            <span className="text-muted-foreground">Paid At</span>
                                            <span className="font-medium">{formatDate(order.paid_at)}</span>
                                        </div>
                                    )}
                                    {order.refunded_at && (
                                        <div className="flex justify-between border-b pb-2">
                                            <span className="text-muted-foreground">Refunded At</span>
                                            <span className="font-medium">{formatDate(order.refunded_at)}</span>
                                        </div>
                                    )}
                                </div>
                            </section>

                            <section className="rounded-xl border bg-card p-5 shadow-sm space-y-4">
                                <SectionHeader icon={DeliveryTruck01Icon} title="Fulfillment Info" />
                                <div className="grid gap-2 text-sm">
                                    <div className="flex justify-between border-b pb-2">
                                        <span className="text-muted-foreground">Courier</span>
                                        <span className="font-medium">{order.courier_name || "Unassigned"}</span>
                                    </div>
                                    <div className="flex justify-between border-b pb-2">
                                        <span className="text-muted-foreground">Tracking No.</span>
                                        <span className="font-medium">{order.tracking_number || "-"}</span>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Order Timeline */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {(order.status_history?.length ?? 0) > 0 && <Timeline title="Order Timeline" entries={order.status_history || []} />}
                            {(order.payment_status_history?.length ?? 0) > 0 && <Timeline title="Payment Timeline" entries={order.payment_status_history || []} />}
                        </div>
                    </div>

                    {/* Right Column (Sidebar) */}
                    <div className="flex flex-col gap-6">
                        {/* Customer Info */}
                        <section className="rounded-xl border bg-card p-5 shadow-sm">
                            <h3 className="font-semibold mb-4 text-base flex items-center gap-2">
                                <HugeiconsIcon icon={CallIcon} className="size-5 text-muted-foreground" />
                                Customer
                            </h3>
                            <div className="space-y-3 text-sm">
                                <p className="font-medium text-base">{getCustomerName(order)}</p>
                                {getCustomerEmail(order) && (
                                    <p className="flex items-center gap-2 text-muted-foreground">
                                        <a href={`mailto:${getCustomerEmail(order)}`} className="hover:text-primary transition-colors hover:underline">
                                            {getCustomerEmail(order)}
                                        </a>
                                    </p>
                                )}
                                {getCustomerPhone(order) && (
                                    <p className="flex items-center gap-2 text-muted-foreground">
                                        <a href={`tel:${getCustomerPhone(order)}`} className="hover:text-primary transition-colors hover:underline">
                                            {getCustomerPhone(order)}
                                        </a>
                                    </p>
                                )}
                            </div>

                            <hr className="my-5" />

                            <h3 className="font-semibold mb-4 text-base flex items-center gap-2">
                                <HugeiconsIcon icon={Home01Icon} className="size-5 text-muted-foreground" />
                                Shipping Address
                            </h3>
                            <div className="space-y-1 text-sm text-muted-foreground leading-relaxed">
                                <p className="font-medium text-foreground">{order.shipping_full_name}</p>
                                {order.shipping_phone && order.shipping_phone !== getCustomerPhone(order) && (
                                    <p>{order.shipping_phone}</p>
                                )}
                                {address ? (
                                    <p className="mt-1">{address}</p>
                                ) : (
                                    <p className="italic">No address provided</p>
                                )}
                            </div>
                        </section>

                        {/* Notes */}
                        {(order.customer_notes || order.notes) && (
                            <section className="rounded-xl border bg-card p-5 shadow-sm">
                                <h3 className="font-semibold mb-4 text-base flex items-center gap-2">
                                    <HugeiconsIcon icon={Note01Icon} className="size-5 text-muted-foreground" />
                                    Notes
                                </h3>
                                <div className="space-y-4">
                                    {order.customer_notes && (
                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Customer Note</p>
                                            <p className="text-sm bg-muted/30 p-3 rounded-md border border-muted/50">{order.customer_notes}</p>
                                        </div>
                                    )}
                                    {order.notes && (
                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Internal Note</p>
                                            <p className="text-sm bg-muted/30 p-3 rounded-md border border-muted/50">{order.notes}</p>
                                        </div>
                                    )}
                                </div>
                            </section>
                        )}

                        <p className="text-center text-xs text-muted-foreground opacity-60">ID: {order._id}</p>
                    </div>
                </div>
            </div>
        </PageLayout>
    )
}
