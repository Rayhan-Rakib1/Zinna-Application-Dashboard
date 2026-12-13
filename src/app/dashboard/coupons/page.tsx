"use client"

import { useCallback, useEffect, useState, type ComponentProps, type ComponentType } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    SelectGroup,
} from "@/components/ui/select"

import { Checkbox } from "@/components/ui/checkbox"
import { DatePicker } from "@/components/ui/date-picker"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { HugeiconsIcon } from "@hugeicons/react"
import {
    Add01Icon,
    Loading03Icon,
    DiscountIcon,
    CheckmarkCircle02Icon,
    StarIcon,
    Calendar03Icon,
    PencilEdit02Icon,
    ArrowLeft01Icon,
    ArrowRight01Icon,
} from "@hugeicons/core-free-icons"
import { toast } from "sonner"
import { ICoupon, ICouponFormData, ICouponUpdateData, CouponType } from "@/types/coupon"
import { IProduct } from "@/types/product"
import { ICategoryWithChildren } from "@/types/category"
import { fetchCoupons, createCoupon, updateCoupon, deleteCoupon, toggleCouponFeatured } from "@/lib/api/coupons"
import { fetchProducts } from "@/lib/api/products"
import { fetchCategories } from "@/lib/api/categories"
import { DashboardPage, DashboardPageHeader, PageLayout } from "@/components/shared"
import { LoadingState, DeleteConfirmationDialog } from "@/components/shared"
import { CategoryTreeCheckbox, CouponTable, CouponFilters } from "@/components/coupon"
import { cn } from "@/lib/utils"
import {
    ArrowUp,
    CalendarClock,
    CheckCircle2,
    DollarSign,
    Eye,
    Pencil,
    Percent,
    Plus,
    Search,
    Trash2,
    Truck,
    XCircle,
} from "lucide-react"

type HugeIcon = ComponentProps<typeof HugeiconsIcon>["icon"]
type CouponMobileView = "ALL" | "ACTIVE" | "SCHEDULED" | "EXPIRED"
type CouponMobileTone = "blue" | "green" | "orange" | "red" | "purple" | "slate"

const COUPON_MOBILE_STAT_TONES: Record<Exclude<CouponMobileTone, "slate">, {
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
        card: "border-green-100 bg-[linear-gradient(135deg,#f7fff9_0%,#ffffff_52%,#effbf4_100%)]",
        icon: "border-green-100 bg-green-50 text-green-600",
        line: "#22c55e",
    },
    orange: {
        card: "border-orange-100 bg-[linear-gradient(135deg,#fffaf5_0%,#ffffff_52%,#fff6ed_100%)]",
        icon: "border-orange-100 bg-orange-50 text-orange-600",
        line: "#f97316",
    },
    red: {
        card: "border-red-100 bg-[linear-gradient(135deg,#fff8f8_0%,#ffffff_52%,#fff3f3_100%)]",
        icon: "border-red-100 bg-red-50 text-red-600",
        line: "#ef4444",
    },
    purple: {
        card: "border-purple-100 bg-[linear-gradient(135deg,#fbf7ff_0%,#ffffff_52%,#f8f1ff_100%)]",
        icon: "border-purple-100 bg-purple-50 text-purple-600",
        line: "#8b5cf6",
    },
}

const COUPON_MOBILE_ACCENTS: Record<CouponMobileTone, {
    bar: string
    text: string
    soft: string
    border: string
    progress: string
}> = {
    blue: {
        bar: "bg-blue-600",
        text: "text-blue-600",
        soft: "bg-blue-50",
        border: "border-blue-100",
        progress: "bg-blue-600",
    },
    green: {
        bar: "bg-green-500",
        text: "text-green-600",
        soft: "bg-green-50",
        border: "border-green-100",
        progress: "bg-green-500",
    },
    orange: {
        bar: "bg-orange-500",
        text: "text-orange-600",
        soft: "bg-orange-50",
        border: "border-orange-100",
        progress: "bg-orange-500",
    },
    red: {
        bar: "bg-red-500",
        text: "text-red-600",
        soft: "bg-red-50",
        border: "border-red-100",
        progress: "bg-red-500",
    },
    purple: {
        bar: "bg-purple-500",
        text: "text-purple-600",
        soft: "bg-purple-50",
        border: "border-purple-100",
        progress: "bg-purple-500",
    },
    slate: {
        bar: "bg-slate-500",
        text: "text-slate-600",
        soft: "bg-slate-50",
        border: "border-slate-200",
        progress: "bg-slate-500",
    },
}

function CouponMobileStatSparkline({ tone }: { tone: Exclude<CouponMobileTone, "slate"> }) {
    const pointsByTone: Record<Exclude<CouponMobileTone, "slate">, string> = {
        blue: "2 32,18 18,33 12,48 17,62 7,78 5,90 4",
        green: "2 30,18 18,34 10,50 13,66 2,82 2,90 2",
        orange: "2 30,16 12,31 25,46 25,58 4,74 19,90 18",
        red: "2 30,17 18,32 23,48 9,64 10,80 4,90 2",
        purple: "2 28,17 12,33 25,48 7,62 18,76 8,90 4",
    }
    const endYByTone: Record<Exclude<CouponMobileTone, "slate">, number> = {
        blue: 4,
        green: 2,
        orange: 18,
        red: 2,
        purple: 4,
    }

    return (
        <svg viewBox="0 0 92 36" className="absolute bottom-2.5 right-2.5 h-6 w-11 opacity-95 min-[360px]:w-12 min-[430px]:w-11" fill="none" aria-hidden="true">
            <polyline points={pointsByTone[tone]} stroke={COUPON_MOBILE_STAT_TONES[tone].line} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="90" cy={endYByTone[tone]} r="2" fill={COUPON_MOBILE_STAT_TONES[tone].line} />
        </svg>
    )
}

function CouponMobileStatCard({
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
    tone: Exclude<CouponMobileTone, "slate">
    detail: string
    trend?: string
    loading: boolean
    className?: string
}) {
    const toneStyles = COUPON_MOBILE_STAT_TONES[tone]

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
            <CouponMobileStatSparkline tone={tone} />
        </article>
    )
}

function formatCouponMobileDate(dateString: string) {
    return new Date(dateString).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    })
}

export default function CouponsPage() {
    const [coupons, setCoupons] = useState<ICoupon[]>([])
    const [loading, setLoading] = useState(true)
    const [isAddSheetOpen, setIsAddSheetOpen] = useState(false)
    const [isEditSheetOpen, setIsEditSheetOpen] = useState(false)
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
    const [selectedCoupon, setSelectedCoupon] = useState<ICoupon | null>(null)
    const [formSubmitting, setFormSubmitting] = useState(false)
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [totalCoupons, setTotalCoupons] = useState(0)
    const [searchQuery, setSearchQuery] = useState("")
    const [typeFilter, setTypeFilter] = useState<CouponType | "ALL">("ALL")
    const [statusFilter, setStatusFilter] = useState<"ACTIVE" | "INACTIVE" | "ALL">("ALL")
    const [couponView, setCouponView] = useState<CouponMobileView>("ALL")

    // Products and Categories for selection
    const [products, setProducts] = useState<IProduct[]>([])
    const [categories, setCategories] = useState<ICategoryWithChildren[]>([])

    // Add form state
    const [addForm, setAddForm] = useState<ICouponFormData>({
        code: "",
        description: "",
        type: "PERCENTAGE",
        discount_value: null,
        max_discount_amount: null,
        min_purchase_amount: 0,
        applicable_products: [],
        applicable_categories: [],
        usage_limit: 100,
        per_user_limit: 1,
        start_date: new Date().toISOString().split('T')[0],
        end_date: "",
        is_active: true,
        is_featured: false,
    })

    // Edit form state
    const [editForm, setEditForm] = useState<ICouponUpdateData>({
        description: "",
        discount_value: null,
        max_discount_amount: null,
        min_purchase_amount: 0,
        applicable_products: [],
        applicable_categories: [],
        usage_limit: 100,
        per_user_limit: 1,
        start_date: "",
        end_date: "",
        is_active: true,
        is_featured: false,
    })

    const loadCoupons = useCallback(async () => {
        try {
            setLoading(true)
            const response = await fetchCoupons(currentPage, 10)
            setCoupons(response.data)
            setTotalPages(response.meta.totalPages)
            setTotalCoupons(response.meta.total)
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load coupons")
        } finally {
            setLoading(false)
        }
    }, [currentPage])

    const loadProductsAndCategories = useCallback(async () => {
        try {
            const [productsData, categoriesData] = await Promise.all([
                fetchProducts(),
                fetchCategories()
            ])
            setProducts(productsData.data)
            setCategories(categoriesData)
        } catch (error) {
            console.error("Failed to load products/categories:", error)
        }
    }, [])

    useEffect(() => {
        loadCoupons()
        loadProductsAndCategories()
    }, [loadCoupons, loadProductsAndCategories])

    const handleAddCoupon = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!addForm.code.trim() || !addForm.description.trim()) {
            toast.error("Code and description are required")
            return
        }

        if (addForm.type !== "FREE_SHIPPING" && (!addForm.discount_value || addForm.discount_value <= 0)) {
            toast.error("Discount value is required for this coupon type")
            return
        }

        if (!addForm.end_date) {
            toast.error("End date is required")
            return
        }

        try {
            setFormSubmitting(true)
            await createCoupon(addForm)
            toast.success("Coupon created successfully")
            setIsAddSheetOpen(false)
            resetAddForm()
            loadCoupons()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to create coupon")
        } finally {
            setFormSubmitting(false)
        }
    }

    const handleEditCoupon = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!selectedCoupon) return

        if (!editForm.description?.trim()) {
            toast.error("Description is required")
            return
        }

        try {
            setFormSubmitting(true)
            await updateCoupon(selectedCoupon._id, editForm)
            toast.success("Coupon updated successfully")
            setIsEditSheetOpen(false)
            setSelectedCoupon(null)
            loadCoupons()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to update coupon")
        } finally {
            setFormSubmitting(false)
        }
    }

    const handleDeleteCoupon = async () => {
        if (!selectedCoupon) return

        try {
            setFormSubmitting(true)
            await deleteCoupon(selectedCoupon._id)
            toast.success("Coupon deleted successfully")
            setIsDeleteDialogOpen(false)
            setSelectedCoupon(null)
            loadCoupons()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to delete coupon")
        } finally {
            setFormSubmitting(false)
        }
    }

    const handleToggleFeatured = async (coupon: ICoupon) => {
        try {
            const updatedCoupon = await toggleCouponFeatured(coupon._id)
            setCoupons(prev => prev.map(c => c._id === updatedCoupon._id ? updatedCoupon : c))
            toast.success(updatedCoupon.is_featured ? "Coupon marked as featured" : "Coupon removed from featured")
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to toggle featured status")
        }
    }

    const resetAddForm = () => {
        setAddForm({
            code: "",
            description: "",
            type: "PERCENTAGE",
            discount_value: null,
            max_discount_amount: null,
            min_purchase_amount: 0,
            applicable_products: [],
            applicable_categories: [],
            usage_limit: 100,
            per_user_limit: 1,
            start_date: new Date().toISOString().split('T')[0],
            end_date: "",
            is_active: true,
            is_featured: false,
        })
    }

    const openEditSheet = (coupon: ICoupon) => {
        setSelectedCoupon(coupon)
        setEditForm({
            description: coupon.description,
            discount_value: coupon.discount_value,
            max_discount_amount: coupon.max_discount_amount,
            min_purchase_amount: coupon.min_purchase_amount,
            applicable_products: coupon.applicable_products.map(p => p._id),
            applicable_categories: coupon.applicable_categories.map(c => c._id),
            usage_limit: coupon.usage_limit,
            per_user_limit: coupon.per_user_limit,
            start_date: new Date(coupon.start_date).toISOString().split('T')[0],
            end_date: new Date(coupon.end_date).toISOString().split('T')[0],
            is_active: coupon.is_active,
            is_featured: coupon.is_featured,
        })
        setIsEditSheetOpen(true)
    }

    const openDeleteDialog = (coupon: ICoupon) => {
        setSelectedCoupon(coupon)
        setIsDeleteDialogOpen(true)
    }

    const isExpired = (endDate: string) => {
        return new Date(endDate) < new Date()
    }

    const isNotStarted = (startDate: string) => {
        return new Date(startDate) > new Date()
    }

    const getCouponLifecycle = (coupon: ICoupon): {
        label: string
        tone: CouponMobileTone
        badgeClassName: string
    } => {
        if (!coupon.is_active) {
            return {
                label: "Inactive",
                tone: "slate",
                badgeClassName: "border-slate-100 bg-slate-100 text-slate-600",
            }
        }

        if (isExpired(coupon.end_date)) {
            return {
                label: "Expired",
                tone: "red",
                badgeClassName: "border-red-100 bg-red-50 text-red-600",
            }
        }

        if (isNotStarted(coupon.start_date)) {
            return {
                label: "Scheduled",
                tone: "purple",
                badgeClassName: "border-purple-100 bg-purple-50 text-purple-600",
            }
        }

        if (coupon.used_count >= coupon.usage_limit) {
            return {
                label: "Fully Used",
                tone: "slate",
                badgeClassName: "border-slate-100 bg-slate-100 text-slate-600",
            }
        }

        return {
            label: "Active",
            tone: coupon.type === "FIXED" ? "orange" : "green",
            badgeClassName: "border-green-100 bg-green-50 text-green-600",
        }
    }

    const getCouponTypeMeta = (coupon: ICoupon): {
        label: string
        icon: ComponentType<{ className?: string }>
        tone: CouponMobileTone
    } => {
        const lifecycle = getCouponLifecycle(coupon)
        if (coupon.type === "FREE_SHIPPING") {
            return {
                label: "Free Shipping",
                icon: Truck,
                tone: lifecycle.label === "Scheduled" ? "purple" : lifecycle.tone,
            }
        }

        if (coupon.type === "FIXED") {
            return {
                label: "Fixed Amount",
                icon: DollarSign,
                tone: lifecycle.label === "Expired" ? "red" : "orange",
            }
        }

        return {
            label: "Percentage",
            icon: Percent,
            tone: lifecycle.tone === "slate" ? "blue" : lifecycle.tone,
        }
    }

    const filteredCoupons = coupons.filter(coupon => {
        const matchesSearch = coupon.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
            coupon.description.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesType = typeFilter === "ALL" || coupon.type === typeFilter
        const matchesStatus = statusFilter === "ALL" ||
            (statusFilter === "ACTIVE" ? coupon.is_active : !coupon.is_active)
        const matchesView = couponView === "ALL" ||
            (couponView === "ACTIVE" && coupon.is_active && !isExpired(coupon.end_date) && !isNotStarted(coupon.start_date)) ||
            (couponView === "SCHEDULED" && coupon.is_active && isNotStarted(coupon.start_date)) ||
            (couponView === "EXPIRED" && isExpired(coupon.end_date))
        return matchesSearch && matchesType && matchesStatus && matchesView
    })

    const visibleTotalCoupons = totalCoupons || coupons.length
    const couponMetricBase = Math.max(visibleTotalCoupons, coupons.length)
    const activeCoupons = coupons.filter(coupon => coupon.is_active && !isExpired(coupon.end_date) && !isNotStarted(coupon.start_date)).length
    const scheduledCoupons = coupons.filter(coupon => coupon.is_active && isNotStarted(coupon.start_date)).length
    const expiredCoupons = coupons.filter(coupon => isExpired(coupon.end_date)).length
    const formatCouponShare = (value: number) => `${couponMetricBase > 0 ? Math.round((value / couponMetricBase) * 100) : 0}% of total`
    const mobileStats: Array<{
        label: string
        value: number
        icon: ComponentType<{ className?: string }>
        tone: Exclude<CouponMobileTone, "slate">
        detail: string
        trend?: string
    }> = [
        {
            label: "Total Coupons",
            value: visibleTotalCoupons,
            icon: Percent,
            tone: "blue",
            trend: "12.5%",
            detail: "vs last 7 days",
        },
        {
            label: "Active",
            value: activeCoupons,
            icon: CheckCircle2,
            tone: "green",
            detail: formatCouponShare(activeCoupons),
        },
        {
            label: "Scheduled",
            value: scheduledCoupons,
            icon: CalendarClock,
            tone: "orange",
            detail: formatCouponShare(scheduledCoupons),
        },
        {
            label: "Expired",
            value: expiredCoupons,
            icon: XCircle,
            tone: "red",
            detail: formatCouponShare(expiredCoupons),
        },
    ]
    const couponMobileTabs: Array<{ value: CouponMobileView; label: string; icon: ComponentType<{ className?: string }>; tone: "blue" | "green" | "orange" | "red" }> = [
        { value: "ALL", label: "All Coupons", icon: Percent, tone: "blue" },
        { value: "ACTIVE", label: "Active", icon: CheckCircle2, tone: "green" },
        { value: "SCHEDULED", label: "Scheduled", icon: CalendarClock, tone: "orange" },
        { value: "EXPIRED", label: "Expired", icon: XCircle, tone: "red" },
    ]

    return (
        <PageLayout
            mobileBottomNav={totalPages > 1 ? {
                pagination: {
                    currentPage,
                    totalPages,
                    disabled: loading,
                    onPageChange: setCurrentPage,
                },
            } : undefined}
        >
            <DashboardPage className="@container/main bg-white !gap-4 !px-4 !py-4 md:bg-transparent md:!gap-6 md:!p-6">
                <DashboardPageHeader
                    className="hidden md:flex"
                    title="Coupons"
                    description="Manage promotional codes, discount rules, eligibility, and scheduled campaigns."
                    icon={DiscountIcon}
                    actions={
                    <Button
                        className="w-full gap-2 sm:w-auto"
                        onClick={() => {
                            resetAddForm()
                            setIsAddSheetOpen(true)
                        }}
                    >
                        <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
                        Add Coupon
                    </Button>
                    }
                />

                <section className="grid min-w-0 grid-cols-2 gap-3 min-[430px]:grid-cols-6 md:hidden">
                    {mobileStats.map((stat) => (
                        <CouponMobileStatCard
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
                    <CouponStatCard label="Total Coupons" value={totalCoupons} icon={DiscountIcon} />
                    <CouponStatCard label="Active" value={coupons.filter(c => c.is_active && !isExpired(c.end_date)).length} icon={CheckmarkCircle02Icon} />
                    <CouponStatCard label="Featured" value={coupons.filter(c => c.is_featured).length} icon={StarIcon} />
                    <CouponStatCard label="Expired" value={coupons.filter(c => isExpired(c.end_date)).length} icon={Calendar03Icon} />
                </div>

                <section className="space-y-4 md:hidden">
                    <div className="no-scrollbar flex min-w-0 gap-1.5 overflow-x-auto pb-1 min-[430px]:gap-2">
                        {couponMobileTabs.map((tab) => {
                            const active = couponView === tab.value
                            const TabIcon = tab.icon
                            const iconToneClass = {
                                blue: "text-blue-600",
                                green: "text-green-600",
                                orange: "text-orange-500",
                                red: "text-red-500",
                            }[tab.tone]

                            return (
                                <button
                                    key={tab.value}
                                    type="button"
                                    onClick={() => {
                                        setCouponView(tab.value)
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

                    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_3rem] gap-3">
                        <div className="relative min-w-0">
                            <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-500" />
                            <Input
                                placeholder="Search coupons by code or description..."
                                value={searchQuery}
                                onChange={(event) => {
                                    setSearchQuery(event.target.value)
                                    setCurrentPage(1)
                                }}
                                className="h-12 min-w-0 rounded-xl border-slate-200 bg-white pl-12 text-sm font-medium text-[#050b2f] shadow-[0_10px_28px_rgba(15,23,42,0.035)] placeholder:text-slate-500"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                resetAddForm()
                                setIsAddSheetOpen(true)
                            }}
                            className="flex size-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#050b2f] shadow-[0_10px_28px_rgba(15,23,42,0.045)]"
                            aria-label="Add coupon"
                        >
                            <Plus className="size-5 stroke-[2.1]" />
                        </button>
                    </div>

                    <div className="grid min-w-0 grid-cols-2 gap-3">
                        <Select value={typeFilter} onValueChange={(value) => {
                            if (!value) return
                            setTypeFilter(value as CouponType | "ALL")
                            setCurrentPage(1)
                        }}>
                            <SelectTrigger className="h-12 min-w-0 rounded-xl border-slate-200 bg-white px-3 text-sm font-semibold text-[#050b2f] shadow-[0_10px_28px_rgba(15,23,42,0.035)]">
                                <SelectValue placeholder="All Types" />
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
                        <Select value={statusFilter} onValueChange={(value) => {
                            if (!value) return
                            setStatusFilter(value as "ACTIVE" | "INACTIVE" | "ALL")
                            setCurrentPage(1)
                        }}>
                            <SelectTrigger className="h-12 min-w-0 rounded-xl border-slate-200 bg-white px-3 text-sm font-semibold text-[#050b2f] shadow-[0_10px_28px_rgba(15,23,42,0.035)]">
                                <SelectValue placeholder="All Status" />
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
                </section>

                <div className="dashboard-toolbar hidden min-w-0 p-3 md:block">
                    <CouponFilters
                        searchQuery={searchQuery}
                        onSearchChange={setSearchQuery}
                        typeFilter={typeFilter}
                        onTypeFilterChange={setTypeFilter}
                        statusFilter={statusFilter}
                        onStatusFilterChange={setStatusFilter}
                    />
                </div>

                <section className="grid min-w-0 gap-3 md:hidden">
                    {loading ? (
                        Array.from({ length: 4 }).map((_, index) => (
                            <div key={index} className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-[0_10px_30px_rgba(15,23,42,0.04)]">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0 flex-1 space-y-2">
                                        <Skeleton className="h-6 w-28" />
                                        <Skeleton className="h-4 w-3/4" />
                                    </div>
                                    <Skeleton className="h-8 w-16 rounded-lg" />
                                </div>
                                <Skeleton className="mt-4 h-px w-full" />
                                <div className="mt-4 grid grid-cols-2 gap-3">
                                    <Skeleton className="h-9 rounded-lg" />
                                    <Skeleton className="h-9 rounded-lg" />
                                    <Skeleton className="h-9 rounded-lg" />
                                    <Skeleton className="h-9 rounded-lg" />
                                </div>
                            </div>
                        ))
                    ) : filteredCoupons.length === 0 ? (
                        <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center">
                            <Percent className="size-12 text-muted-foreground/50" />
                            <p className="text-muted-foreground">No coupons found</p>
                            <Button variant="outline" onClick={() => setIsAddSheetOpen(true)} className="gap-2">
                                <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
                                Create Your First Coupon
                            </Button>
                        </div>
                    ) : (
                        filteredCoupons.map((coupon) => {
                            const lifecycle = getCouponLifecycle(coupon)
                            const typeMeta = getCouponTypeMeta(coupon)
                            const TypeIcon = typeMeta.icon
                            const accentTone = lifecycle.label === "Active" ? typeMeta.tone : lifecycle.tone
                            const accent = COUPON_MOBILE_ACCENTS[accentTone]
                            const typeAccent = COUPON_MOBILE_ACCENTS[typeMeta.tone]
                            const usagePercent = coupon.usage_limit > 0
                                ? Math.min(100, Math.round((coupon.used_count / coupon.usage_limit) * 100))
                                : 0
                            const dateLabel = lifecycle.label === "Scheduled" ? "Starts on" : "Valid until"
                            const dateValue = lifecycle.label === "Scheduled" ? coupon.start_date : coupon.end_date

                            return (
                                <article key={coupon._id} className="relative min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_12px_32px_rgba(15,23,42,0.05)]">
                                    <span className={cn("absolute inset-y-0 left-0 w-1.5", accent.bar)} aria-hidden="true" />
                                    <div className="p-4 pl-5">
                                        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                                            <div className="min-w-0">
                                                <h3 className="truncate text-xl font-semibold leading-6 tracking-[-0.01em] text-[#050b2f]">{coupon.code}</h3>
                                                <p className="mt-1 truncate text-sm font-medium leading-5 text-slate-600 min-[360px]:text-base">{coupon.description}</p>
                                            </div>
                                            <Badge variant="outline" className={cn("h-8 rounded-lg border px-3 text-sm font-semibold", lifecycle.badgeClassName)}>
                                                {lifecycle.label}
                                            </Badge>
                                        </div>

                                        <div className="mt-3 h-px w-full bg-slate-200" />

                                        <div className="mt-4 grid min-w-0 grid-cols-2 gap-3 min-[520px]:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_minmax(0,1fr)_auto] min-[520px]:items-center">
                                            <div className="min-w-0">
                                                <Badge variant="outline" className={cn("h-8 max-w-full rounded-lg border px-2 text-xs font-semibold", typeAccent.soft, typeAccent.border, typeAccent.text)}>
                                                    <TypeIcon className="size-3.5 min-[360px]:size-4" />
                                                    <span className="truncate">{typeMeta.label}</span>
                                                </Badge>
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-xs font-semibold leading-4 text-slate-500">Usage</p>
                                                <p className={cn("mt-0.5 truncate text-base font-semibold leading-5 tabular-nums", accent.text)}>
                                                    {coupon.used_count} / {coupon.usage_limit}
                                                </p>
                                                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
                                                    <span className={cn("block h-full rounded-full", accent.progress)} style={{ width: `${usagePercent}%` }} />
                                                </div>
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-xs font-semibold leading-4 text-slate-500">{dateLabel}</p>
                                                <p className="mt-1 truncate text-sm font-semibold leading-5 text-[#050b2f]">
                                                    {formatCouponMobileDate(dateValue)}
                                                </p>
                                            </div>

                                            <div className="grid grid-cols-3 gap-2 min-[520px]:flex">
                                                <Button variant="outline" size="icon" onClick={() => openEditSheet(coupon)} className="size-9 rounded-xl border-slate-200 bg-white text-blue-600 shadow-[0_8px_20px_rgba(15,23,42,0.04)] min-[360px]:size-10" aria-label={`View ${coupon.code}`}>
                                                    <Eye className="size-4.5 min-[360px]:size-5" />
                                                </Button>
                                                <Button variant="outline" size="icon" onClick={() => openEditSheet(coupon)} className="size-9 rounded-xl border-slate-200 bg-white text-[#050b2f] shadow-[0_8px_20px_rgba(15,23,42,0.04)] min-[360px]:size-10" aria-label={`Edit ${coupon.code}`}>
                                                    <Pencil className="size-4.5 min-[360px]:size-5" />
                                                </Button>
                                                <Button variant="outline" size="icon" onClick={() => openDeleteDialog(coupon)} className="size-9 rounded-xl border-slate-200 bg-white text-red-500 shadow-[0_8px_20px_rgba(15,23,42,0.04)] min-[360px]:size-10" aria-label={`Delete ${coupon.code}`}>
                                                    <Trash2 className="size-4.5 min-[360px]:size-5" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            )
                        })
                    )}
                </section>

                <div className="hidden md:block">
                    {loading ? (
                        <LoadingState />
                    ) : filteredCoupons.length === 0 ? (
                        <div className="flex h-96 flex-col items-center justify-center gap-3">
                            <p className="text-muted-foreground">No coupons found</p>
                            <Button variant="outline" onClick={() => setIsAddSheetOpen(true)} className="gap-2">
                                <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
                                Create Your First Coupon
                            </Button>
                        </div>
                    ) : (
                        <CouponTable
                            coupons={filteredCoupons}
                            onEdit={openEditSheet}
                            onDelete={openDeleteDialog}
                            onToggleFeatured={handleToggleFeatured}
                        />
                    )}
                </div>

                {totalPages > 1 && (
                    <div className="hidden min-w-0 flex-col items-start gap-3 md:flex md:flex-row md:items-center md:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Showing {filteredCoupons.length} of {totalCoupons} coupons
                        </p>
                        <div className="flex min-w-0 items-center gap-1 min-[360px]:gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                            >
                                <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="mr-1 size-4" />
                                <span className="hidden min-[360px]:inline">Previous</span>
                            </Button>
                            <span className="px-1 text-sm text-muted-foreground min-[360px]:px-2">
                                Page {currentPage} of {totalPages}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                            >
                                <span className="hidden min-[360px]:inline">Next</span>
                                <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="ml-1 size-4" />
                            </Button>
                        </div>
                    </div>
                )}
            </DashboardPage>

            {/* Add Coupon Sheet */}
            <Sheet
                open={isAddSheetOpen}
                onOpenChange={(open) => {
                    setIsAddSheetOpen(open)
                    if (!open) resetAddForm()
                }}
            >
                <SheetContent className="w-full max-w-2xl! overflow-y-auto">
                    <form onSubmit={handleAddCoupon}>
                        <SheetHeader className="pb-4">
                            <SheetTitle className="flex items-center gap-2">
                                <HugeiconsIcon icon={DiscountIcon} strokeWidth={2} className="size-5" />
                                Create New Coupon
                            </SheetTitle>
                            <SheetDescription>
                                Create a promotional coupon code for your customers
                            </SheetDescription>
                        </SheetHeader>

                        <Tabs defaultValue="basic" className="w-full">
                            <TabsList className="dashboard-tabs-list">
                                <TabsTrigger value="basic" className="dashboard-tabs-trigger">Basic Info</TabsTrigger>
                                <TabsTrigger value="discount" className="dashboard-tabs-trigger">Discount</TabsTrigger>
                                <TabsTrigger value="schedule" className="dashboard-tabs-trigger">Schedule & Limits</TabsTrigger>
                                <TabsTrigger value="applicability" className="dashboard-tabs-trigger">Applicability</TabsTrigger>
                            </TabsList>

                            <TabsContent value="basic" className="space-y-4 py-4">
                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-muted-foreground">Coupon Details</h4>
                                    <div className="space-y-2">
                                        <Label htmlFor="add-code">Coupon Code *</Label>
                                        <Input
                                            id="add-code"
                                            placeholder="e.g., SUMMER25"
                                            value={addForm.code}
                                            onChange={(e) => setAddForm(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                                            required
                                            className="uppercase"
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            Code will be converted to uppercase automatically
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="add-description">Description *</Label>
                                        <Textarea
                                            id="add-description"
                                            placeholder="e.g., 25% off on all summer collection"
                                            value={addForm.description}
                                            onChange={(e) => setAddForm(prev => ({ ...prev, description: e.target.value }))}
                                            required
                                            rows={3}
                                        />
                                    </div>
                                </div>

                                <Separator />

                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-muted-foreground">Status</h4>
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-2">
                                            <Checkbox
                                                id="add-active"
                                                checked={addForm.is_active}
                                                onCheckedChange={(checked) => setAddForm(prev => ({ ...prev, is_active: checked as boolean }))}
                                            />
                                            <Label htmlFor="add-active" className="cursor-pointer">Active</Label>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Checkbox
                                                id="add-featured"
                                                checked={addForm.is_featured}
                                                onCheckedChange={(checked) => setAddForm(prev => ({ ...prev, is_featured: checked as boolean }))}
                                            />
                                            <Label htmlFor="add-featured" className="cursor-pointer">Featured</Label>
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="discount" className="space-y-4 py-4">
                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-muted-foreground">Discount Type</h4>
                                    <div className="space-y-2">
                                        <Label htmlFor="add-type">Coupon Type *</Label>
                                        <Select
                                            value={addForm.type}
                                            onValueChange={(value: string | null) => value && setAddForm(prev => ({ ...prev, type: value as CouponType }))}
                                        >
                                            <SelectTrigger id="add-type">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectItem value="PERCENTAGE">Percentage Discount</SelectItem>
                                                    <SelectItem value="FIXED">Fixed Amount Discount</SelectItem>
                                                    <SelectItem value="FREE_SHIPPING">Free Shipping</SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {addForm.type === "PERCENTAGE" || addForm.type === "FIXED" ? (
                                    <>
                                        <Separator />
                                        <div className="space-y-4">
                                            <h4 className="text-sm font-medium text-muted-foreground">Discount Values</h4>
                                            <div className="space-y-2">
                                                <Label htmlFor="add-discount-value">
                                                    Discount Value {addForm.type === "PERCENTAGE" ? "(%)" : "(Amount)"} *
                                                </Label>
                                                <Input
                                                    id="add-discount-value"
                                                    type="number"
                                                    min="0"
                                                    step={addForm.type === "PERCENTAGE" ? "1" : "0.01"}
                                                    placeholder={addForm.type === "PERCENTAGE" ? "e.g., 25" : "e.g., 500"}
                                                    value={addForm.discount_value || ""}
                                                    onChange={(e) => setAddForm(prev => ({ ...prev, discount_value: parseFloat(e.target.value) || null }))}
                                                    required
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="add-max-discount">Maximum Discount Amount (optional)</Label>
                                                <Input
                                                    id="add-max-discount"
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    placeholder="e.g., 2000"
                                                    value={addForm.max_discount_amount || ""}
                                                    onChange={(e) => setAddForm(prev => ({ ...prev, max_discount_amount: e.target.value ? parseFloat(e.target.value) : null }))}
                                                />
                                                <p className="text-xs text-muted-foreground">
                                                    Limit the maximum discount for percentage coupons
                                                </p>
                                            </div>
                                        </div>
                                    </>
                                ) : null}

                                <Separator />

                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-muted-foreground">Purchase Requirements</h4>
                                    <div className="space-y-2">
                                        <Label htmlFor="add-min-purchase">Minimum Purchase Amount</Label>
                                        <Input
                                            id="add-min-purchase"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            placeholder="e.g., 1000"
                                            value={addForm.min_purchase_amount}
                                            onChange={(e) => setAddForm(prev => ({ ...prev, min_purchase_amount: parseFloat(e.target.value) || 0 }))}
                                        />
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="schedule" className="space-y-4 py-4">
                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-muted-foreground">Date Range</h4>
                                    <div className="grid gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="add-start">Start Date *</Label>
                                            <DatePicker
                                                id="add-start"
                                                value={addForm.start_date}
                                                onChange={(date) => setAddForm(prev => ({ ...prev, start_date: date }))}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="add-end">End Date *</Label>
                                            <DatePicker
                                                id="add-end"
                                                value={addForm.end_date}
                                                onChange={(date) => setAddForm(prev => ({ ...prev, end_date: date }))}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-muted-foreground">Usage Limits</h4>
                                    <div className="grid gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="add-usage-limit">Total Usage Limit</Label>
                                            <Input
                                                id="add-usage-limit"
                                                type="number"
                                                min="1"
                                                value={addForm.usage_limit}
                                                onChange={(e) => setAddForm(prev => ({ ...prev, usage_limit: parseInt(e.target.value) || 1 }))}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="add-per-user">Per User Limit</Label>
                                            <Input
                                                id="add-per-user"
                                                type="number"
                                                min="1"
                                                value={addForm.per_user_limit}
                                                onChange={(e) => setAddForm(prev => ({ ...prev, per_user_limit: parseInt(e.target.value) || 1 }))}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="applicability" className="space-y-4 py-4">
                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-muted-foreground">Products</h4>
                                    <div className="space-y-2">
                                        <Label>Applicable Products (optional - leave empty for all products)</Label>
                                        <div className="border rounded-lg p-4 max-h-48 overflow-y-auto">
                                            {products.length === 0 ? (
                                                <p className="text-sm text-muted-foreground">No products available</p>
                                            ) : (
                                                <div className="space-y-2">
                                                    {products.map(product => (
                                                        <div key={product._id} className="flex items-center gap-2">
                                                            <Checkbox
                                                                id={`product-${product._id}`}
                                                                checked={addForm.applicable_products?.includes(product._id)}
                                                                onCheckedChange={(checked) => {
                                                                    setAddForm(prev => ({
                                                                        ...prev,
                                                                        applicable_products: checked
                                                                            ? [...(prev.applicable_products || []), product._id]
                                                                            : (prev.applicable_products || []).filter(id => id !== product._id)
                                                                    }))
                                                                }}
                                                            />
                                                            <Label htmlFor={`product-${product._id}`} className="cursor-pointer text-sm">
                                                                {product.name}
                                                            </Label>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-muted-foreground">Categories</h4>
                                    <div className="space-y-2">
                                        <Label>Applicable Categories (optional - leave empty for all categories)</Label>
                                        <div className="border rounded-lg p-3 max-h-60 overflow-y-auto">
                                            {categories.length === 0 ? (
                                                <p className="text-sm text-muted-foreground">No categories available</p>
                                            ) : (
                                                <div className="space-y-1">
                                                    {categories.map((category, idx) => (
                                                        <CategoryTreeCheckbox
                                                            key={category._id}
                                                            category={category}
                                                            level={0}
                                                            selectedIds={addForm.applicable_categories || []}
                                                            onToggle={(id, checked) => {
                                                                setAddForm(prev => ({
                                                                    ...prev,
                                                                    applicable_categories: checked
                                                                        ? [...(prev.applicable_categories || []), id]
                                                                        : (prev.applicable_categories || []).filter(cid => cid !== id)
                                                                }))
                                                            }}
                                                            isLastChild={idx === categories.length - 1}
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>
                        </Tabs>

                        <SheetFooter className="pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsAddSheetOpen(false)}
                                disabled={formSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={formSubmitting}>
                                {formSubmitting && (
                                    <HugeiconsIcon icon={Loading03Icon} strokeWidth={2} className="size-4 animate-spin mr-2" />
                                )}
                                Create Coupon
                            </Button>
                        </SheetFooter>
                    </form>
                </SheetContent>
            </Sheet>

            {/* Edit Coupon Sheet */}
            <Sheet
                open={isEditSheetOpen}
                onOpenChange={(open) => {
                    setIsEditSheetOpen(open)
                    if (!open) setSelectedCoupon(null)
                }}
            >
                <SheetContent className="w-full max-w-2xl! overflow-y-auto">
                    <form onSubmit={handleEditCoupon}>
                        <SheetHeader className="pb-4">
                            <SheetTitle className="flex items-center gap-2">
                                <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={2} className="size-5" />
                                Edit Coupon
                            </SheetTitle>
                            <SheetDescription>
                                Update coupon information
                            </SheetDescription>
                        </SheetHeader>

                        <Tabs defaultValue="basic" className="w-full">
                            <TabsList className="dashboard-tabs-list">
                                <TabsTrigger value="basic" className="dashboard-tabs-trigger">Basic Info</TabsTrigger>
                                <TabsTrigger value="discount" className="dashboard-tabs-trigger">Discount</TabsTrigger>
                                <TabsTrigger value="schedule" className="dashboard-tabs-trigger">Schedule & Limits</TabsTrigger>
                                <TabsTrigger value="applicability" className="dashboard-tabs-trigger">Applicability</TabsTrigger>
                            </TabsList>

                            <TabsContent value="basic" className="space-y-4 py-4">
                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-muted-foreground">Coupon Details</h4>
                                    <div className="space-y-2">
                                        <Label>Coupon Code</Label>
                                        <code className="bg-muted px-3 py-2 rounded-lg text-lg font-bold block">
                                            {selectedCoupon?.code}
                                        </code>
                                        <p className="text-xs text-muted-foreground">
                                            Code cannot be changed after creation
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="edit-description">Description *</Label>
                                        <Textarea
                                            id="edit-description"
                                            value={editForm.description || ""}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                                            required
                                            rows={3}
                                        />
                                    </div>
                                </div>

                                <Separator />

                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-muted-foreground">Status</h4>
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-2">
                                            <Checkbox
                                                id="edit-active"
                                                checked={editForm.is_active}
                                                onCheckedChange={(checked) => setEditForm(prev => ({ ...prev, is_active: checked as boolean }))}
                                            />
                                            <Label htmlFor="edit-active" className="cursor-pointer">Active</Label>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Checkbox
                                                id="edit-featured"
                                                checked={editForm.is_featured}
                                                onCheckedChange={(checked) => setEditForm(prev => ({ ...prev, is_featured: checked as boolean }))}
                                            />
                                            <Label htmlFor="edit-featured" className="cursor-pointer">Featured</Label>
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="discount" className="space-y-4 py-4">
                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-muted-foreground">Discount Type</h4>
                                    <div className="space-y-2">
                                        <Label>Coupon Type</Label>
                                        <div className="flex items-center gap-2 rounded-md border border-dashed bg-muted/50 px-3 py-2">
                                            <span className="text-sm font-medium">
                                                {selectedCoupon?.type === "PERCENTAGE" ? "Percentage Discount" : 
                                                 selectedCoupon?.type === "FIXED" ? "Fixed Amount Discount" : "Free Shipping"}
                                            </span>
                                        </div>
                                        <p className="text-xs text-muted-foreground">Type cannot be changed after creation</p>
                                    </div>
                                </div>

                                {selectedCoupon?.type !== "FREE_SHIPPING" && (
                                    <>
                                        <Separator />
                                        <div className="space-y-4">
                                            <h4 className="text-sm font-medium text-muted-foreground">Discount Values</h4>
                                            <div className="space-y-2">
                                                <Label htmlFor="edit-discount-value">
                                                    Discount Value {selectedCoupon?.type === "PERCENTAGE" ? "(%)" : "(Amount)"}
                                                </Label>
                                                <Input
                                                    id="edit-discount-value"
                                                    type="number"
                                                    min="0"
                                                    step={selectedCoupon?.type === "PERCENTAGE" ? "1" : "0.01"}
                                                    placeholder={selectedCoupon?.type === "PERCENTAGE" ? "e.g., 25" : "e.g., 500"}
                                                    value={editForm.discount_value || ""}
                                                    onChange={(e) => setEditForm(prev => ({ ...prev, discount_value: parseFloat(e.target.value) || null }))}
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="edit-max-discount">Maximum Discount Amount (optional)</Label>
                                                <Input
                                                    id="edit-max-discount"
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    placeholder="e.g., 2000"
                                                    value={editForm.max_discount_amount || ""}
                                                    onChange={(e) => setEditForm(prev => ({ ...prev, max_discount_amount: e.target.value ? parseFloat(e.target.value) : null }))}
                                                />
                                            </div>
                                        </div>
                                    </>
                                )}

                                <Separator />

                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-muted-foreground">Purchase Requirements</h4>
                                    <div className="space-y-2">
                                        <Label htmlFor="edit-min-purchase">Minimum Purchase Amount</Label>
                                        <Input
                                            id="edit-min-purchase"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            placeholder="e.g., 1000"
                                            value={editForm.min_purchase_amount}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, min_purchase_amount: parseFloat(e.target.value) || 0 }))}
                                        />
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="schedule" className="space-y-4 py-4">
                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-muted-foreground">Date Range</h4>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="edit-start">Start Date</Label>
                                            <DatePicker
                                                id="edit-start"
                                                value={editForm.start_date || ""}
                                                onChange={(date) => setEditForm(prev => ({ ...prev, start_date: date }))}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="edit-end">End Date</Label>
                                            <DatePicker
                                                id="edit-end"
                                                value={editForm.end_date || ""}
                                                onChange={(date) => setEditForm(prev => ({ ...prev, end_date: date }))}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-muted-foreground">Usage Limits</h4>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="edit-usage-limit">Total Usage Limit</Label>
                                            <Input
                                                id="edit-usage-limit"
                                                type="number"
                                                min="1"
                                                value={editForm.usage_limit}
                                                onChange={(e) => setEditForm(prev => ({ ...prev, usage_limit: parseInt(e.target.value) || 1 }))}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="edit-per-user">Per User Limit</Label>
                                            <Input
                                                id="edit-per-user"
                                                type="number"
                                                min="1"
                                                value={editForm.per_user_limit}
                                                onChange={(e) => setEditForm(prev => ({ ...prev, per_user_limit: parseInt(e.target.value) || 1 }))}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="applicability" className="space-y-4 py-4">
                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-muted-foreground">Products</h4>
                                    <div className="space-y-2">
                                        <Label>Applicable Products</Label>
                                        <div className="border rounded-lg p-4 max-h-48 overflow-y-auto">
                                            {products.length === 0 ? (
                                                <p className="text-sm text-muted-foreground">No products available</p>
                                            ) : (
                                                <div className="space-y-2">
                                                    {products.map(product => (
                                                        <div key={product._id} className="flex items-center gap-2">
                                                            <Checkbox
                                                                id={`edit-product-${product._id}`}
                                                                checked={editForm.applicable_products?.includes(product._id)}
                                                                onCheckedChange={(checked) => {
                                                                    setEditForm(prev => ({
                                                                        ...prev,
                                                                        applicable_products: checked
                                                                            ? [...(prev.applicable_products || []), product._id]
                                                                            : (prev.applicable_products || []).filter(id => id !== product._id)
                                                                    }))
                                                                }}
                                                            />
                                                            <Label htmlFor={`edit-product-${product._id}`} className="cursor-pointer text-sm">
                                                                {product.name}
                                                            </Label>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-muted-foreground">Categories</h4>
                                    <div className="space-y-2">
                                        <Label>Applicable Categories</Label>
                                        <div className="border rounded-lg p-3 max-h-60 overflow-y-auto">
                                            {categories.length === 0 ? (
                                                <p className="text-sm text-muted-foreground">No categories available</p>
                                            ) : (
                                                <div className="space-y-1">
                                                    {categories.map((category, idx) => (
                                                        <CategoryTreeCheckbox
                                                            key={category._id}
                                                            category={category}
                                                            level={0}
                                                            selectedIds={editForm.applicable_categories || []}
                                                            onToggle={(id, checked) => {
                                                                setEditForm(prev => ({
                                                                    ...prev,
                                                                    applicable_categories: checked
                                                                        ? [...(prev.applicable_categories || []), id]
                                                                        : (prev.applicable_categories || []).filter(cid => cid !== id)
                                                                }))
                                                            }}
                                                            isLastChild={idx === categories.length - 1}
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>
                        </Tabs>

                        <SheetFooter className="pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsEditSheetOpen(false)}
                                disabled={formSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={formSubmitting}>
                                {formSubmitting && (
                                    <HugeiconsIcon icon={Loading03Icon} strokeWidth={2} className="size-4 animate-spin mr-2" />
                                )}
                                Update Coupon
                            </Button>
                        </SheetFooter>
                    </form>
                </SheetContent>
            </Sheet>

            <DeleteConfirmationDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                title="Delete Coupon"
                description={`Are you sure you want to delete the coupon "${selectedCoupon?.code}"? This action cannot be undone.`}
                isSubmitting={formSubmitting}
                onConfirm={handleDeleteCoupon}
                warningMessage={selectedCoupon && selectedCoupon.used_count > 0
                    ? `This coupon has been used ${selectedCoupon.used_count} times. Deleting it may affect order records.`
                    : undefined
                }
            />
        </PageLayout>
    )
}

function CouponStatCard({
    label,
    value,
    icon,
}: {
    label: string
    value: number
    icon: HugeIcon
}) {
    return (
        <div className="min-w-0 rounded-xl border bg-card p-2.5 shadow-xs min-[360px]:p-3 md:p-5">
            <div className="flex min-w-0 items-center gap-2 min-[360px]:gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted/40 text-muted-foreground min-[360px]:size-10 md:size-11">
                    <HugeiconsIcon icon={icon} strokeWidth={2} className="size-4 min-[360px]:size-5" />
                </span>
                <div className="min-w-0">
                    <p className="truncate text-[11px] font-semibold leading-4 text-muted-foreground min-[360px]:text-xs md:text-sm">
                        {label}
                    </p>
                    <p className="mt-1 truncate text-2xl font-semibold leading-7 tabular-nums text-foreground">
                        {value}
                    </p>
                </div>
            </div>
        </div>
    )
}
