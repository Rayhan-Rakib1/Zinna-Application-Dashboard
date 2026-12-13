"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useMemo, useState, type ReactNode } from "react"
import { PageLayout } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { fetchDashboardAnalytics, type AnalyticsOrderStatus, type AnalyticsRangeDays, type DashboardAnalyticsOverview } from "@/lib/api/analytics"
import { getImageUrl } from "@/lib/utils"
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BadgeCheck,
  Clock3,
  DollarSign,
  Eye,
  LineChart,
  RefreshCw,
  ShoppingBag,
  Truck,
  Users,
} from "lucide-react"

const rangeOptions: AnalyticsRangeDays[] = [7, 30, 90]

const metricToneClasses = {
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
  red: {
    card: "border-rose-100 bg-[linear-gradient(135deg,#fff7fb_0%,#ffffff_52%,#fff2f7_100%)]",
    icon: "border-rose-100 bg-rose-50 text-rose-600",
    line: "#ec4899",
  },
}

const statusClasses: Record<string, string> = {
  DELIVERED: "bg-green-50 text-green-600",
  COMPLETED: "bg-green-50 text-green-600",
  SHIPPED: "bg-blue-50 text-blue-600",
  PROCESSING: "bg-purple-50 text-purple-600",
  CONFIRMED: "bg-orange-50 text-orange-600",
  PENDING: "bg-amber-50 text-amber-600",
  CANCELLED: "bg-red-50 text-red-600",
  RETURNED: "bg-slate-100 text-slate-600",
  REFUNDED: "bg-slate-100 text-slate-600",
}

const statusDotClasses: Record<AnalyticsOrderStatus, string> = {
  PENDING: "bg-amber-500",
  CONFIRMED: "bg-orange-500",
  PROCESSING: "bg-purple-500",
  SHIPPED: "bg-blue-500",
  DELIVERED: "bg-green-500",
  COMPLETED: "bg-emerald-600",
  CANCELLED: "bg-red-500",
  RETURNED: "bg-slate-500",
  REFUNDED: "bg-zinc-500",
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount || 0)
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value || 0)
}

function formatPercent(value: number) {
  return `${Math.abs(value || 0).toFixed(1)}%`
}

function formatCompactNumber(value: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: value >= 1000 ? 1 : 0,
  }).format(value || 0)
}

function formatDate(dateString: string) {
  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateString))
}

function titleCaseStatus(status: string) {
  return status.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())
}

export default function Page() {
  const [rangeDays, setRangeDays] = useState<AnalyticsRangeDays>(30)
  const [overview, setOverview] = useState<DashboardAnalyticsOverview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    let active = true

    queueMicrotask(() => {
      if (!active) return
      setIsLoading(true)
      setError(null)
    })

    fetchDashboardAnalytics(rangeDays)
      .then((data) => {
        if (!active) return
        setOverview(data)
      })
      .catch((err: Error) => {
        if (!active) return
        setError(err.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [rangeDays, retryKey])

  return (
    <PageLayout>
      <main className="dashboard-home min-w-0 px-2 py-2 min-[360px]:px-3 min-[360px]:py-3 sm:px-4 md:px-6 md:py-5">
        <div className="mb-3 flex flex-col gap-2 rounded-xl border border-border bg-card p-3 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-semibold leading-7 text-foreground">Dashboard Overview</h1>
            <p className="text-xs font-medium text-muted-foreground">
              {overview ? `Live admin analytics generated ${formatDate(overview.generatedAt)}` : "Loading live admin analytics"}
            </p>
          </div>
          <div className="flex w-fit max-w-full rounded-md border border-border p-1 text-xs font-semibold">
            {rangeOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setRangeDays(option)}
                className={`rounded-md px-2 py-1.5 min-[360px]:px-3 ${rangeDays === option ? "bg-black text-white" : "text-muted-foreground"}`}
              >
                {option} Days
              </button>
            ))}
          </div>
        </div>

        {error ? <DashboardError message={error} onRetry={() => setRetryKey((value) => value + 1)} /> : null}
        {isLoading && !overview ? <DashboardLoading /> : null}
        {overview ? <DashboardContent overview={overview} rangeDays={rangeDays} isRefreshing={isLoading} /> : null}
      </main>
    </PageLayout>
  )
}

function DashboardContent({
  overview,
  rangeDays,
  isRefreshing,
}: {
  overview: DashboardAnalyticsOverview
  rangeDays: AnalyticsRangeDays
  isRefreshing: boolean
}) {
  const metrics = [
    {
      title: "Today's Sales",
      value: formatCurrency(overview.metrics.todaySales.value),
      trend: overview.metrics.todaySales.trend,
      helper: "vs yesterday",
      tone: "green" as const,
      icon: DollarSign,
    },
    {
      title: "Total Orders",
      value: formatNumber(overview.metrics.totalOrders.value),
      trend: overview.metrics.totalOrders.trend,
      helper: "today vs yesterday",
      tone: "blue" as const,
      icon: ShoppingBag,
      badge: "Admin API",
    },
    {
      title: "Pending Orders",
      value: formatNumber(overview.metrics.pendingOrders.value),
      helper: "needs attention",
      tone: "orange" as const,
      icon: Clock3,
      badge: "Live",
    },
    {
      title: "Delivered Orders",
      value: formatNumber(overview.metrics.deliveredOrders.value),
      helper: "delivered + completed",
      tone: "green" as const,
      icon: Truck,
      badge: "Live",
    },
    {
      title: "Total Customers",
      value: formatNumber(overview.metrics.totalCustomers.value),
      trend: overview.metrics.totalCustomers.trend,
      helper: "all-time growth",
      tone: "purple" as const,
      icon: Users,
    },
    {
      title: "Low Stock Products",
      value: formatNumber(overview.metrics.lowStockProducts.value),
      helper: "below threshold",
      tone: "red" as const,
      icon: AlertTriangle,
      badge: "Live",
    },
  ]

  return (
    <>
      {isRefreshing ? (
        <p className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <RefreshCw className="size-3 animate-spin" />
          Refreshing analytics...
        </p>
      ) : null}

      <section className="grid min-w-0 grid-cols-2 gap-3 min-[430px]:grid-cols-6 lg:grid-cols-3 2xl:grid-cols-6">
        {metrics.map((metric) => (
          <MetricCard key={metric.title} {...metric} className="min-[430px]:col-span-2 lg:col-span-1" />
        ))}
      </section>

      <section className="mt-2 grid min-w-0 gap-1.5 min-[360px]:mt-3 min-[360px]:gap-2 xl:grid-cols-[1.2fr_1fr]">
        <SalesOverview points={overview.salesOverview} rangeDays={rangeDays} />
        <OrderStatusSummary rows={overview.orderStatusSummary} total={overview.metrics.totalOrders.value} />
      </section>

      <section className="mt-2 grid min-w-0 gap-1.5 min-[360px]:mt-3 min-[360px]:gap-2 xl:grid-cols-[1.45fr_0.9fr_0.9fr]">
        <RecentOrders orders={overview.recentOrders} total={overview.metrics.totalOrders.value} />
        <LowStockAlerts products={overview.lowStockProducts} />
        <TopSellingProducts products={overview.topSellingProducts} />
      </section>

      <section className="mt-2 grid min-w-0 gap-1.5 min-[360px]:mt-3 min-[360px]:gap-2 xl:grid-cols-[1.05fr_1fr]">
        <TrafficAndConversionPanel data={overview.trafficAndConversion} />
        <TrackingPanel
          gaData={overview.trafficAndConversion}
          metaData={overview.metaTracking}
          message={overview.unavailable.trackingEvents}
        />
      </section>
    </>
  )
}

function DashboardError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="mb-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      <p className="font-semibold">Could not load dashboard analytics</p>
      <p className="mt-1">{message}</p>
      <Button type="button" variant="outline" size="sm" className="mt-3 bg-white" onClick={onRetry}>
        Retry
      </Button>
    </div>
  )
}

function DashboardLoading() {
  return (
    <div className="grid min-w-0 grid-cols-2 gap-3 min-[430px]:grid-cols-6 lg:grid-cols-3 2xl:grid-cols-6">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="min-h-[5.45rem] animate-pulse rounded-xl border border-border bg-muted/50 min-[430px]:col-span-2 lg:col-span-1" />
      ))}
    </div>
  )
}

function MetricSparkline({ tone, down }: { tone: keyof typeof metricToneClasses; down: boolean }) {
  const points = down
    ? "2 30,17 18,32 23,48 9,64 10,80 4,90 2"
    : tone === "orange"
      ? "2 30,16 12,31 25,46 25,58 4,74 19,90 18"
      : tone === "purple"
        ? "2 28,17 12,33 25,48 7,62 18,76 8,90 4"
        : tone === "green"
          ? "2 30,18 18,34 10,50 13,66 2,82 2,90 2"
          : "2 32,18 18,33 12,48 17,62 7,78 5,90 4"
  const endY = down ? 2 : tone === "orange" ? 18 : tone === "green" ? 2 : 4

  return (
    <svg viewBox="0 0 92 36" className="absolute bottom-2.5 right-2.5 h-6 w-11 opacity-95 min-[360px]:w-12 min-[430px]:w-11" fill="none" aria-hidden="true">
      <polyline points={points} stroke={metricToneClasses[tone].line} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="90" cy={endY} r="2" fill={metricToneClasses[tone].line} />
    </svg>
  )
}

function MetricCard({
  title,
  value,
  trend,
  helper,
  tone,
  icon: Icon,
  className,
}: {
  title: string
  value: string
  trend?: number
  helper: string
  tone: keyof typeof metricToneClasses
  icon: typeof DollarSign
  badge?: string
  className?: string
}) {
  const down = (trend || 0) < 0
  const TrendIcon = down ? ArrowDown : ArrowUp
  const toneStyle = metricToneClasses[tone]
  const hasLongValue = value.length > 8

  return (
    <div className={`relative min-h-[5.45rem] overflow-hidden rounded-xl border p-2.5 shadow-[0_10px_30px_rgba(15,23,42,0.035)] ${toneStyle.card} ${className || ""}`}>
      <div className="flex min-w-0 items-start gap-2 min-[430px]:gap-1.5">
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl border min-[430px]:size-9 ${toneStyle.icon}`}>
          <Icon className="size-5 min-[430px]:size-[1.125rem]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate whitespace-nowrap text-[12px] font-semibold leading-4 text-[#050b2f] min-[430px]:text-[11px]">{title}</p>
          <p className={`${hasLongValue ? "text-[1.08rem] leading-7 tracking-[-0.045em] min-[360px]:text-[1.18rem] min-[430px]:text-[1.02rem]" : "text-2xl leading-7 tracking-[-0.01em] min-[430px]:text-[1.38rem] min-[430px]:leading-7"} mt-0.5 truncate font-semibold text-[#050b2f] tabular-nums`}>{value}</p>
        </div>
      </div>
      <div className="mt-1.5 min-w-0">
        {trend !== undefined ? (
          <p className={`flex items-center gap-1 whitespace-nowrap text-xs font-semibold min-[430px]:text-[11px] ${down ? "text-red-600" : "text-green-600"}`}>
            <TrendIcon className="size-3.5" />
            {formatPercent(trend)}
          </p>
        ) : null}
        <p className={`whitespace-nowrap text-[11px] leading-4 text-slate-600 min-[430px]:text-[10px] ${trend !== undefined ? "mt-0.5" : "mt-2"}`}>{helper}</p>
      </div>
      <MetricSparkline tone={tone} down={down} />
    </div>
  )
}

function SalesOverview({ points, rangeDays }: { points: Array<{ label: string; value: number }>; rangeDays: AnalyticsRangeDays }) {
  const chartWidth = 680
  const chartHeight = 210
  const max = Math.max(...points.map((point) => point.value), 1)
  const plottedPoints = points.map((point, index) => {
    const x = points.length > 1 ? (index / (points.length - 1)) * chartWidth : 0
    const y = chartHeight - (point.value / max) * chartHeight
    return `${x},${y}`
  })
  const line = plottedPoints.join(" ")
  const area = `0,${chartHeight} ${line} ${chartWidth},${chartHeight}`
  const labels = useMemo(() => points.filter((_, index) => {
    if (rangeDays === 7) return true
    if (rangeDays === 30) return index % 4 === 0 || index === points.length - 1
    return index % 14 === 0 || index === points.length - 1
  }), [points, rangeDays])

  return (
    <div className="min-w-0 rounded-xl border border-border bg-card p-3 shadow-xs md:p-4">
      <div className="flex flex-col gap-3 min-[380px]:flex-row min-[380px]:items-start min-[380px]:justify-between">
        <div className="min-w-0">
          <h2 className="text-base font-semibold leading-6 text-foreground">Sales Overview</h2>
          <p className="text-xs leading-5 text-muted-foreground">Revenue from active orders over the selected range</p>
        </div>
        <span className="w-fit rounded-md border border-border px-2 py-1 text-xs font-semibold text-muted-foreground">
          {rangeDays} days
        </span>
      </div>

      <div className="mt-4 min-w-0 overflow-hidden">
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight + 36}`} className="h-[200px] w-full min-[360px]:h-[230px]">
          <defs>
            <linearGradient id="salesArea" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3, 4].map((tick) => {
            const y = tick * (chartHeight / 4)
            const value = max - (tick * max) / 4
            return (
              <g key={tick}>
                <line x1="0" y1={y} x2={chartWidth} y2={y} stroke="#EBEBEE" />
                <text x="0" y={y - 6} className="fill-muted-foreground text-[10px] font-medium">
                  {formatCurrency(value)}
                </text>
              </g>
            )
          })}
          <polygon points={area} fill="url(#salesArea)" />
          <polyline points={line} fill="none" stroke="#22c55e" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
          {points.map((point, index) => {
            const x = points.length > 1 ? (index / (points.length - 1)) * chartWidth : 0
            const y = chartHeight - (point.value / max) * chartHeight
            return <circle key={`${point.label}-${index}`} cx={x} cy={y} r="4" fill="#22c55e" stroke="#FFFFFF" strokeWidth="2" />
          })}
          {labels.map((point) => {
            const index = points.indexOf(point)
            return (
              <text key={`${point.label}-${index}`} x={(index / (points.length - 1)) * chartWidth} y={chartHeight + 26} textAnchor={index === 0 ? "start" : index === points.length - 1 ? "end" : "middle"} className="fill-muted-foreground text-[11px] font-medium">
                {point.label}
              </text>
            )
          })}
        </svg>
      </div>
    </div>
  )
}

function OrderStatusSummary({ rows, total }: { rows: DashboardAnalyticsOverview["orderStatusSummary"]; total: number }) {
  const conicGradient = rows.reduce((acc, row, index) => {
    const previous = rows.slice(0, index).reduce((sum, item) => sum + item.percent, 0)
    const next = previous + row.percent
    const color = {
      PENDING: "#f59e0b",
      CONFIRMED: "#f97316",
      PROCESSING: "#8b5cf6",
      SHIPPED: "#3b82f6",
      DELIVERED: "#22c55e",
      COMPLETED: "#059669",
      CANCELLED: "#ef4444",
      RETURNED: "#64748b",
      REFUNDED: "#71717a",
    }[row.status]
    return `${acc}${acc ? "," : ""}${color} ${previous}% ${next}%`
  }, "")

  return (
    <div className="min-w-0 rounded-xl border border-border bg-card p-3 shadow-xs md:p-4">
      <h2 className="text-base font-semibold leading-6 text-foreground">Order Status Summary</h2>
      <div className="mt-5 grid min-w-0 gap-5 sm:grid-cols-[220px_1fr] sm:items-center">
        <div className="mx-auto flex size-36 items-center justify-center rounded-full min-[360px]:size-44" style={{ background: total > 0 ? `conic-gradient(${conicGradient})` : "#f1f5f9" }}>
          <div className="flex size-20 flex-col items-center justify-center rounded-full bg-card shadow-xs min-[360px]:size-24">
            <span className="text-2xl font-semibold leading-7 min-[360px]:text-3xl min-[360px]:leading-8">{formatNumber(total)}</span>
            <span className="text-xs font-medium text-muted-foreground">Total Orders</span>
          </div>
        </div>
        <div className="min-w-0 space-y-3">
          {rows.map((row) => (
            <div key={row.status} className="grid min-w-0 grid-cols-[minmax(0,1fr)_36px_46px] items-center gap-2 text-xs min-[360px]:grid-cols-[minmax(0,1fr)_44px_52px] min-[360px]:gap-3 min-[360px]:text-sm">
              <span className="flex min-w-0 items-center gap-2 truncate text-muted-foreground">
                <span className={`size-2 rounded-full ${statusDotClasses[row.status]}`} />
                {titleCaseStatus(row.status)}
              </span>
              <span className="text-right font-semibold text-foreground">{formatNumber(row.count)}</span>
              <span className="text-right font-semibold text-muted-foreground">{row.percent.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function RecentOrders({ orders, total }: { orders: DashboardAnalyticsOverview["recentOrders"]; total: number }) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-card p-3 shadow-xs md:p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold leading-6 text-foreground">Recent Orders</h2>
        <Link href="/dashboard/orders" className="text-xs font-semibold text-foreground hover:underline md:hidden">View All</Link>
      </div>
      {orders.length === 0 ? <EmptyPanel message="No orders yet." /> : null}
      <div className="space-y-2 md:hidden">
        {orders.map((order) => (
          <div key={order._id} className="rounded-lg border border-border p-2.5">
            <div className="flex min-w-0 items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{order.order_number}</p>
                <p className="mt-1 truncate text-xs font-medium text-muted-foreground">{order.customer_name}</p>
              </div>
              <StatusBadge status={order.status} />
            </div>
            <div className="mt-2 flex min-w-0 items-center justify-between gap-2 text-xs">
              <span className="truncate text-muted-foreground">{formatDate(order.created_at)}</span>
              <span className="shrink-0 font-semibold text-foreground">{formatCurrency(order.total)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">{order.payment_method}</span>
              <Link href={`/dashboard/orders/${order._id}`} className="font-semibold text-foreground hover:underline">Open</Link>
            </div>
          </div>
        ))}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b text-xs font-semibold text-muted-foreground">
              <th className="px-2 py-2">Order ID</th>
              <th className="px-2 py-2">Customer</th>
              <th className="px-2 py-2">Status</th>
              <th className="px-2 py-2">Amount</th>
              <th className="px-2 py-2">Date</th>
              <th className="px-2 py-2">Payment</th>
              <th className="px-2 py-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id} className="border-b last:border-0">
                <td className="px-2 py-2 font-semibold text-foreground">{order.order_number}</td>
                <td className="px-2 py-2 text-foreground">{order.customer_name}</td>
                <td className="px-2 py-2"><StatusBadge status={order.status} /></td>
                <td className="px-2 py-2 font-medium">{formatCurrency(order.total)}</td>
                <td className="px-2 py-2 text-muted-foreground">{formatDate(order.created_at)}</td>
                <td className="px-2 py-2 font-medium">{order.payment_method}</td>
                <td className="px-2 py-2 text-right">
                  <Link href={`/dashboard/orders/${order._id}`} className="inline-flex size-7 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-muted" aria-label={`Open ${order.order_number}`}>
                    <Eye className="size-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 hidden items-center justify-between text-xs text-muted-foreground md:flex">
        <span>Showing {orders.length ? `1 to ${orders.length}` : "0"} of {formatNumber(total)} orders</span>
        <Link href="/dashboard/orders" className="font-semibold text-foreground hover:underline">View All Orders</Link>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: AnalyticsOrderStatus }) {
  return <span className={`rounded-md px-2 py-1 text-xs font-semibold ${statusClasses[status] || "bg-muted text-muted-foreground"}`}>{titleCaseStatus(status)}</span>
}

function LowStockAlerts({ products }: { products: DashboardAnalyticsOverview["lowStockProducts"] }) {
  return (
    <ProductPanel title="Low Stock Alerts" href="/dashboard/products">
      {products.length === 0 ? <EmptyPanel message="No products are below their low stock threshold." /> : products.map((product) => <ProductRow key={product._id} product={product} mode="stock" />)}
    </ProductPanel>
  )
}

function TopSellingProducts({ products }: { products: DashboardAnalyticsOverview["topSellingProducts"] }) {
  return (
    <ProductPanel title="Top Selling Products" href="/dashboard/products">
      {products.length === 0 ? <EmptyPanel message="No sales data is available yet." /> : products.map((product, index) => <ProductRow key={`${product._id || product.name}-${index}`} product={product} rank={index + 1} mode="sales" />)}
    </ProductPanel>
  )
}

function ProductPanel({ title, href, children }: { title: string; href: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-card p-3 shadow-xs md:p-4">
      <div className="mb-3 flex min-w-0 items-center justify-between gap-3">
        <h2 className="text-base font-semibold leading-6 text-foreground">{title}</h2>
        <Link href={href} className="text-xs font-semibold text-foreground hover:underline">View All</Link>
      </div>
      <div className="min-w-0 space-y-3">{children}</div>
    </div>
  )
}

function ProductRow({
  product,
  mode,
  rank,
}: {
  product: DashboardAnalyticsOverview["lowStockProducts"][number] | DashboardAnalyticsOverview["topSellingProducts"][number]
  mode: "stock" | "sales"
  rank?: number
}) {
  const lowStockProduct = product as DashboardAnalyticsOverview["lowStockProducts"][number]
  const salesProduct = product as DashboardAnalyticsOverview["topSellingProducts"][number]

  return (
    <div className={rank ? "grid min-w-0 grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-2 min-[360px]:gap-3" : "grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 min-[360px]:gap-3"}>
      {rank ? <span className="flex size-7 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">{rank}</span> : null}
      <Image src={getImageUrl(product.image)} alt={product.name} width={44} height={44} className="size-10 rounded-md border border-border object-cover min-[360px]:size-11" />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold leading-5 text-foreground">{product.name}</p>
        <p className="truncate text-xs leading-4 text-muted-foreground">
          {mode === "stock" ? `SKU: ${lowStockProduct.sku || "N/A"} · threshold ${lowStockProduct.threshold}` : `${formatNumber(salesProduct.sold)} sold`}
        </p>
      </div>
      <div className="max-w-24 shrink-0 text-right max-[340px]:hidden">
        {mode === "stock" ? (
          <>
            <p className="text-base font-semibold leading-5 text-red-600 min-[360px]:text-lg">{formatNumber(lowStockProduct.stock)}</p>
            <p className="text-xs font-semibold text-red-500">in stock</p>
          </>
        ) : (
          <p className="truncate text-xs font-semibold text-foreground min-[360px]:text-sm">{formatCurrency(salesProduct.revenue)}</p>
        )}
      </div>
    </div>
  )
}

function TrafficAndConversionPanel({ data }: { data: DashboardAnalyticsOverview["trafficAndConversion"] }) {
  const maxDailySessions = Math.max(...data.daily.map((point) => point.sessions), 1)
  const maxChannelSessions = Math.max(...data.channels.map((channel) => channel.sessions), 1)
  const statusLabel = {
    connected: "Connected",
    needs_credentials: "Credentials needed",
    not_configured: "Not configured",
    error: "Connection error",
  }[data.status]
  const statusClass = data.status === "connected" ? "bg-green-50 text-green-700" : data.status === "error" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"

  return (
    <div id="analytics" className="min-w-0 rounded-xl border border-border bg-card p-3 shadow-xs md:p-4">
      <div className="flex flex-col gap-2 min-[380px]:flex-row min-[380px]:items-start min-[380px]:justify-between">
        <div className="min-w-0">
          <h2 className="text-base font-semibold leading-6 text-foreground">Traffic & Conversion (GA4)</h2>
          <p className="truncate text-xs leading-5 text-muted-foreground">
            {data.measurementId ? `${data.measurementId}${data.propertyId ? ` · Property ${data.propertyId}` : ""}` : "Google Analytics 4"}
          </p>
        </div>
        <span className={`w-fit rounded-md px-2 py-1 text-xs font-semibold ${statusClass}`}>{statusLabel}</span>
      </div>

      {data.status !== "connected" ? (
        <div className="mt-5 flex min-h-28 items-center gap-3 rounded-lg border border-dashed border-border bg-muted/30 p-4">
          <LineChart className="size-8 shrink-0 text-muted-foreground" />
          <div>
            <p className="text-sm font-semibold text-foreground">
              {data.status === "needs_credentials" ? "GA4 tag found, Data API credentials missing" : "Google Analytics is not available in the dashboard yet"}
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{data.message}</p>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-2 min-[430px]:grid-cols-4">
            <AnalyticsStat label="Sessions" value={formatNumber(data.totals.sessions)} />
            <AnalyticsStat label="Active Users" value={formatNumber(data.totals.activeUsers)} />
            <AnalyticsStat label="Page Views" value={formatNumber(data.totals.screenPageViews)} />
            <AnalyticsStat label="Engagement" value={formatPercent(data.totals.engagementRate)} />
          </div>

          <div className="mt-4 rounded-lg border border-border bg-muted/20 p-3">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Sessions trend</p>
              <p className="text-xs font-semibold text-foreground">{formatCompactNumber(data.totals.eventCount)} events</p>
            </div>
            <div className="flex h-24 min-w-0 items-end gap-1">
              {data.daily.map((point, index) => (
                <div key={`${point.label}-${index}`} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t bg-blue-500/80"
                    style={{ height: `${Math.max((point.sessions / maxDailySessions) * 100, point.sessions > 0 ? 8 : 2)}%` }}
                    title={`${point.label}: ${formatNumber(point.sessions)} sessions`}
                  />
                  {index === 0 || index === data.daily.length - 1 ? <span className="max-w-10 truncate text-[10px] font-medium text-muted-foreground">{point.label}</span> : null}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="min-w-0">
              <p className="mb-3 text-sm font-semibold text-foreground">Channel breakdown</p>
              <div className="space-y-2">
                {data.channels.length === 0 ? <EmptyPanel message="No channel data is available for this range." /> : null}
                {data.channels.map((channel) => (
                  <div key={channel.channel} className="min-w-0">
                    <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-medium text-muted-foreground">{channel.channel}</span>
                      <span className="font-semibold text-foreground">{formatNumber(channel.sessions)}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-green-500" style={{ width: `${Math.max((channel.sessions / maxChannelSessions) * 100, 3)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="min-w-0">
              <p className="mb-3 text-sm font-semibold text-foreground">Top events</p>
              <div className="space-y-2">
                {data.topEvents.length === 0 ? <EmptyPanel message="No event data is available for this range." /> : null}
                {data.topEvents.map((event) => (
                  <div key={event.eventName} className="flex min-w-0 items-center justify-between gap-3 rounded-md border border-border p-2 text-xs">
                    <span className="truncate font-medium text-muted-foreground">{event.eventName}</span>
                    <span className="shrink-0 font-semibold text-foreground">{formatNumber(event.eventCount)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function AnalyticsStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-border bg-muted/20 p-2.5">
      <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 truncate text-lg font-semibold leading-6 text-foreground">{value}</p>
    </div>
  )
}

function getTrackingTone(status: DashboardAnalyticsOverview["trafficAndConversion"]["status"]) {
  if (status === "connected") return "success"
  if (status === "error") return "error"
  return "warning"
}

function getTrackingStatusLabel(status: DashboardAnalyticsOverview["trafficAndConversion"]["status"]) {
  if (status === "connected") return "Connected"
  if (status === "needs_credentials") return "Needs credentials"
  if (status === "error") return "API error"
  return "Needs setup"
}

function TrackingPanel({
  gaData,
  metaData,
  message,
}: {
  gaData: DashboardAnalyticsOverview["trafficAndConversion"];
  metaData: DashboardAnalyticsOverview["metaTracking"];
  message: string;
}) {
  const gaStatus = getTrackingStatusLabel(gaData.status)
  const gaTone = getTrackingTone(gaData.status)
  const metaReady =
    metaData.pixel.status === "connected" &&
    metaData.conversionsApi.status === "connected" &&
    metaData.catalog.status === "connected"
  const metaMessage = metaReady
    ? `Meta Pixel, Conversions API, and Catalog sync are configured for ${metaData.currency}.`
    : [metaData.pixel, metaData.conversionsApi, metaData.catalog]
      .filter((item) => item.status !== "connected")
      .map((item) => item.message)
      .join(" ")
      || message

  return (
    <div className="min-w-0 rounded-xl border border-border bg-card p-3 shadow-xs md:p-4">
      <h2 className="text-base font-semibold leading-6 text-foreground">Meta Pixel & Tracking</h2>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        Meta uses Graph API {metaData.apiVersion} for server events and catalog sync.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <TrackingSource
          name="Meta Pixel"
          logo="M"
          statusLabel={getTrackingStatusLabel(metaData.pixel.status)}
          tone={getTrackingTone(metaData.pixel.status)}
        />
        <TrackingSource
          name="Conversions API"
          logo="C"
          statusLabel={getTrackingStatusLabel(metaData.conversionsApi.status)}
          tone={getTrackingTone(metaData.conversionsApi.status)}
        />
        <TrackingSource
          name="Meta Catalog"
          logo="P"
          statusLabel={getTrackingStatusLabel(metaData.catalog.status)}
          tone={getTrackingTone(metaData.catalog.status)}
        />
        <TrackingSource name="Google Analytics 4" logo="GA" statusLabel={gaStatus} tone={gaTone} />
      </div>
      <p className="mt-4 flex min-w-0 items-start gap-2 rounded-lg border border-dashed border-border bg-muted/30 p-3 text-xs font-medium leading-5 text-muted-foreground">
        <BadgeCheck className={`size-4 shrink-0 ${metaReady && gaData.status === "connected" ? "text-green-600" : "text-amber-600"}`} />
        {gaData.status === "connected" && metaReady ? `${gaData.message} ${metaMessage}` : `${gaData.message} ${metaMessage}`}
      </p>
    </div>
  )
}

function TrackingSource({
  name,
  logo,
  statusLabel,
  tone,
}: {
  name: string;
  logo: string;
  statusLabel: string;
  tone: "success" | "warning" | "error";
}) {
  const statusClass = {
    success: "bg-green-50 text-green-700",
    warning: "bg-amber-50 text-amber-700",
    error: "bg-red-50 text-red-700",
  }[tone]

  return (
    <div className="flex min-w-0 items-center justify-between gap-3 rounded-md border border-border p-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-md bg-muted text-xl font-semibold text-blue-600">{logo}</span>
        <span className="truncate text-sm font-semibold text-foreground">{name}</span>
      </div>
      <span className={`shrink-0 rounded-md px-2 py-1 text-xs font-semibold ${statusClass}`}>{statusLabel}</span>
    </div>
  )
}

function EmptyPanel({ message }: { message: string }) {
  return <div className="rounded-lg border border-dashed border-border bg-muted/30 p-4 text-center text-xs font-medium text-muted-foreground">{message}</div>
}
