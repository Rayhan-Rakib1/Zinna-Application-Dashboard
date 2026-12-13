"use client"

import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
    CalendarClock,
    CheckCircle2,
    Copy,
    Edit3,
    ExternalLink,
    Loader2,
    Megaphone,
    MoreVertical,
    PackagePlus,
    Plus,
    Search,
    Trash2,
    Truck,
} from "lucide-react"
import { toast } from "sonner"
import { DashboardPage, PageLayout } from "@/components/shared"
import { DeleteConfirmationDialog } from "@/components/shared"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { fetchProducts } from "@/lib/api/products"
import {
    createLandingPage,
    deleteLandingPage,
    fetchLandingPages,
    updateLandingPage,
} from "@/lib/api/landing-pages"
import { cn, getImageUrl } from "@/lib/utils"
import type { ILandingPage, ILandingPagePayload, LandingDeliveryChargeType, LandingPageStatus } from "@/types/landing-page"
import type { IProduct, IProductVariant } from "@/types/product"

type DraftOffer = {
    localId: string
    productId: string
    product: IProduct
}

type FormState = {
    title: string
    slug: string
    status: LandingPageStatus
    hero_title: string
    hero_subtitle: string
    offer_badge: string
    description: string
    cta_label: string
    video_url: string
    proof_image_url: string
    guarantee_text: string
    benefits: string
    warnings: string
    delivery_charge_type: LandingDeliveryChargeType
    delivery_charge: string
    starts_at: string
    ends_at: string
    offer_price: string
    max_orders_per_session: string
    min_submit_interval_seconds: string
}

const EMPTY_FORM: FormState = {
    title: "",
    slug: "",
    status: "DRAFT",
    hero_title: "",
    hero_subtitle: "",
    offer_badge: "",
    description: "",
    cta_label: "Order Now",
    video_url: "",
    proof_image_url: "",
    guarantee_text: "Cash on delivery available across Bangladesh.",
    benefits: "Fast COD delivery\nQuality checked before dispatch\nEasy phone support",
    warnings: "Limited campaign stock\nOffer may end when stock runs out",
    delivery_charge_type: "FIXED",
    delivery_charge: "130",
    starts_at: "",
    ends_at: "",
    offer_price: "",
    max_orders_per_session: "3",
    min_submit_interval_seconds: "90",
}

const STATUS_TABS: Array<{ value: LandingPageStatus | "ALL"; label: string }> = [
    { value: "ALL", label: "All" },
    { value: "ACTIVE", label: "Active" },
    { value: "DRAFT", label: "Draft" },
    { value: "PAUSED", label: "Paused" },
    { value: "ARCHIVED", label: "Ended" },
]

const STATUS_CLASSES: Record<LandingPageStatus, string> = {
    ACTIVE: "border-green-200 bg-green-50 text-green-700",
    DRAFT: "border-slate-200 bg-slate-50 text-slate-700",
    PAUSED: "border-orange-200 bg-orange-50 text-orange-700",
    ARCHIVED: "border-red-200 bg-red-50 text-red-700",
}

const STATUS_LABELS: Record<LandingPageStatus, string> = {
    ACTIVE: "ACTIVE",
    DRAFT: "DRAFT",
    PAUSED: "PAUSED",
    ARCHIVED: "ENDED",
}

function slugify(value: string) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9_-]+/g, "-")
        .replace(/-{2,}/g, "-")
        .replace(/^[-_]+|[-_]+$/g, "")
        .slice(0, 80)
}

function splitLines(value: string) {
    return value
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean)
}

function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency: "BDT",
        minimumFractionDigits: 0,
    }).format(amount).replace("BDT", "BDT ")
}

function getStorefrontBaseUrl() {
    return (
        process.env.NEXT_PUBLIC_STOREFRONT_URL ||
        process.env.NEXT_PUBLIC_SITE_URL ||
        "https://zinniabd.com"
    ).replace(/\/$/, "")
}

function getCampaignUrl(slug: string) {
    return `${getStorefrontBaseUrl()}/campaign/${slug}`
}

function getActiveVariants(product: IProduct) {
    return (product.variants || []).filter((variant) => variant.is_active)
}

function getVariantLabel(variant: IProductVariant) {
    return variant.variant?.map((option) => `${option.name}: ${option.value}`).join(" / ") || variant.sku || "Variant"
}

function getLowestActiveVariant(product: IProduct) {
    return getActiveVariants(product).reduce<IProductVariant | null>((lowest, variant) => {
        if (!lowest || Number(variant.price) < Number(lowest.price)) return variant
        return lowest
    }, null)
}

function getProductPrice(product: IProduct, variant?: IProductVariant | null) {
    return Number(variant?.price ?? product.price ?? getLowestActiveVariant(product)?.price ?? 0)
}

function getProductStock(product: IProduct, variant?: IProductVariant | null) {
    if (variant) return Number(variant.stock_quantity ?? 0)
    if (product.type === "VARIABLE") {
        return getActiveVariants(product).reduce((total, item) => total + Number(item.stock_quantity || 0), 0)
    }
    return Number(product.stock_quantity ?? 0)
}

function getProductImage(product?: IProduct | null) {
    return getImageUrl(product?.images?.[0] || product?.meta_image)
}

function toDateTimeLocal(value?: string | null) {
    if (!value) return ""
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ""
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    return local.toISOString().slice(0, 16)
}

function fromDateTimeLocal(value: string) {
    if (!value) return null
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function getOfferProduct(offer: ILandingPage["offers"][number]) {
    return typeof offer.product === "string" ? null : offer.product
}

function makeDraftOffer(product: IProduct): DraftOffer {
    return {
        localId: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        productId: product._id,
        product,
    }
}

function formFromLandingPage(page: ILandingPage): FormState {
    const firstOffer = page.offers?.[0]
    return {
        title: page.title || "",
        slug: page.slug || "",
        status: page.status || "DRAFT",
        hero_title: page.hero_title || "",
        hero_subtitle: page.hero_subtitle || "",
        offer_badge: page.offer_badge || "",
        description: page.description || "",
        cta_label: page.cta_label || "Order Now",
        video_url: page.video_url || "",
        proof_image_url: page.proof_image_url || "",
        guarantee_text: page.guarantee_text || "",
        benefits: (page.benefits || []).join("\n"),
        warnings: (page.warnings || []).join("\n"),
        delivery_charge_type: page.delivery_charge_type || "FIXED",
        delivery_charge: String(page.delivery_charge ?? 130),
        starts_at: toDateTimeLocal(page.starts_at),
        ends_at: toDateTimeLocal(page.ends_at),
        offer_price: firstOffer?.unit_price ? String(firstOffer.unit_price) : "",
        max_orders_per_session: String(page.max_orders_per_session ?? 3),
        min_submit_interval_seconds: String(page.min_submit_interval_seconds ?? 90),
    }
}

function offersFromLandingPage(page: ILandingPage): DraftOffer[] {
    return (page.offers || []).reduce<DraftOffer[]>((draftOffers, offer, index) => {
            const product = getOfferProduct(offer)
            if (!product) return draftOffers

            draftOffers.push({
                localId: offer._id || `${product._id}-product-${index}`,
                productId: product._id,
                product,
            })

            return draftOffers
        }, [])
}

function pageIsAvailable(page: ILandingPage) {
    const now = Date.now()
    const startsAt = page.starts_at ? new Date(page.starts_at).getTime() : null
    const endsAt = page.ends_at ? new Date(page.ends_at).getTime() : null
    return page.status === "ACTIVE" && (!startsAt || startsAt <= now) && (!endsAt || endsAt >= now)
}

function LandingPageSkeleton() {
    return (
        <div className="grid gap-3">
            {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="rounded-lg border bg-white p-4">
                    <div className="flex gap-4">
                        <Skeleton className="size-14 rounded-md" />
                        <div className="min-w-0 flex-1 space-y-2">
                            <Skeleton className="h-5 w-2/5" />
                            <Skeleton className="h-4 w-4/5" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}

export default function LandingPagesPage() {
    const [landingPages, setLandingPages] = useState<ILandingPage[]>([])
    const [loading, setLoading] = useState(true)
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [totalItems, setTotalItems] = useState(0)
    const [statusFilter, setStatusFilter] = useState<LandingPageStatus | "ALL">("ALL")
    const [searchQuery, setSearchQuery] = useState("")
    const [sheetOpen, setSheetOpen] = useState(false)
    const [editingPage, setEditingPage] = useState<ILandingPage | null>(null)
    const [form, setForm] = useState<FormState>(EMPTY_FORM)
    const [offers, setOffers] = useState<DraftOffer[]>([])
    const [productSearch, setProductSearch] = useState("")
    const [products, setProducts] = useState<IProduct[]>([])
    const [productsLoading, setProductsLoading] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [deleteTarget, setDeleteTarget] = useState<ILandingPage | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)

    const loadLandingPages = useCallback(async () => {
        try {
            setLoading(true)
            const response = await fetchLandingPages({
                page: currentPage,
                limit: 10,
                status: statusFilter,
                searchTerm: searchQuery.trim() || undefined,
            })
            setLandingPages(response.data)
            setTotalPages(Math.max(response.meta.totalPage || 1, 1))
            setTotalItems(response.meta.total || 0)
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load landing pages")
        } finally {
            setLoading(false)
        }
    }, [currentPage, statusFilter, searchQuery])

    useEffect(() => {
        loadLandingPages()
    }, [loadLandingPages])

    useEffect(() => {
        const query = productSearch.trim()
        if (!sheetOpen || !query) {
            setProducts([])
            setProductsLoading(false)
            return
        }

        let cancelled = false
        const timer = window.setTimeout(async () => {
            try {
                setProductsLoading(true)
                const response = await fetchProducts({
                    page: 1,
                    limit: 8,
                    status: "ACTIVE",
                    searchTerm: query,
                })
                if (!cancelled) setProducts(Array.isArray(response.data) ? response.data : [])
            } catch (error) {
                if (!cancelled) toast.error(error instanceof Error ? error.message : "Failed to search products")
            } finally {
                if (!cancelled) setProductsLoading(false)
            }
        }, 250)

        return () => {
            cancelled = true
            window.clearTimeout(timer)
        }
    }, [productSearch, sheetOpen])

    const activeCount = landingPages.filter((page) => page.status === "ACTIVE").length
    const liveCount = landingPages.filter(pageIsAvailable).length

    const selectedOffer = offers[0] || null

    const resetForm = () => {
        setEditingPage(null)
        setForm(EMPTY_FORM)
        setOffers([])
        setProductSearch("")
        setProducts([])
    }

    const openCreateSheet = () => {
        resetForm()
        setSheetOpen(true)
    }

    const openEditSheet = (page: ILandingPage) => {
        setEditingPage(page)
        setForm(formFromLandingPage(page))
        setOffers(offersFromLandingPage(page))
        setProductSearch("")
        setProducts([])
        setSheetOpen(true)
    }

    const removeOffer = (localId: string) => {
        setOffers((current) => current.filter((offer) => offer.localId !== localId))
    }

    const addOffer = (product: IProduct) => {
        setOffers([makeDraftOffer(product)])
        setForm((current) => ({
            ...current,
            title: current.title || product.name,
            hero_title: current.hero_title || product.name,
            slug: current.slug || slugify(product.name),
            offer_price: current.offer_price || String(getProductPrice(product) || ""),
        }))
        setProductSearch("")
        setProducts([])
    }

    const buildPayload = (): ILandingPagePayload | null => {
        if (!offers.length) {
            toast.error("Select a product")
            return null
        }

        const selectedProduct = offers[0].product
        const title = form.title.trim() || selectedProduct.name
        const heroTitle = title
        const offerPrice = Number(form.offer_price)

        if (!Number.isFinite(offerPrice) || offerPrice <= 0) {
            toast.error("Enter a valid offer price")
            return null
        }

        if (!form.starts_at || !form.ends_at) {
            toast.error("Start date and end date are required")
            return null
        }

        const payloadOffers = offers.map((offer) => ({
            product: offer.productId,
            quantity: 1,
            unit_price: offerPrice,
            is_default: true,
            sort_order: 0,
        }))

        return {
            title,
            slug: slugify(form.slug.trim() || title),
            status: form.status,
            hero_title: heroTitle,
            hero_subtitle: form.hero_subtitle.trim() || undefined,
            offer_badge: form.offer_badge.trim() || undefined,
            description: form.description.trim() || selectedProduct.description || undefined,
            cta_label: form.cta_label.trim() || "Order Now",
            video_url: undefined,
            proof_image_url: undefined,
            guarantee_text: form.guarantee_text.trim() || undefined,
            benefits: splitLines(form.benefits),
            warnings: splitLines(form.warnings),
            offers: payloadOffers,
            delivery_charge_type: form.delivery_charge_type,
            delivery_charge: form.delivery_charge_type === "FREE" ? 0 : Math.max(0, Number(form.delivery_charge) || 0),
            starts_at: fromDateTimeLocal(form.starts_at),
            ends_at: fromDateTimeLocal(form.ends_at),
            max_orders_per_session: Math.max(1, Number(form.max_orders_per_session) || 3),
            min_submit_interval_seconds: Math.max(30, Number(form.min_submit_interval_seconds) || 90),
        }
    }

    const handleSubmit = async () => {
        const payload = buildPayload()
        if (!payload) return

        try {
            setIsSubmitting(true)
            if (editingPage) {
                await updateLandingPage(editingPage._id, payload)
                toast.success("Landing page updated")
            } else {
                await createLandingPage(payload)
                toast.success("Landing page created")
            }
            setSheetOpen(false)
            resetForm()
            await loadLandingPages()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to save landing page")
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleDelete = async () => {
        if (!deleteTarget) return

        try {
            setIsDeleting(true)
            await deleteLandingPage(deleteTarget._id)
            toast.success("Landing page deleted")
            setDeleteTarget(null)
            await loadLandingPages()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to delete landing page")
        } finally {
            setIsDeleting(false)
        }
    }

    const copyUrl = async (slug: string) => {
        await navigator.clipboard.writeText(getCampaignUrl(slug))
        toast.success("Campaign URL copied")
    }

    return (
        <PageLayout
            mobileBottomNav={{
                pagination: {
                    currentPage,
                    totalPages,
                    onPageChange: setCurrentPage,
                },
                createAction: {
                    label: "New Landing Page",
                    onClick: openCreateSheet,
                },
            }}
        >
            <DashboardPage className="@container/main bg-white px-3 pb-5 pt-2 min-[360px]:px-4 min-[360px]:pb-5 md:bg-transparent md:px-6 md:py-6">
                <section className="dashboard-page-header">
                    <div className="min-w-0 space-y-1">
                        <div className="dashboard-title-row">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-green-50 text-green-700">
                                <Megaphone className="size-4" />
                            </span>
                            <h1 className="dashboard-title">Landing Pages</h1>
                        </div>
                        <p className="dashboard-subtitle">
                            Build hidden campaign pages for ads, COD orders, custom delivery fees, and timed offers.
                        </p>
                    </div>
                    <Button onClick={openCreateSheet} className="hidden gap-2 sm:inline-flex">
                        <Plus className="size-4" />
                        New Landing Page
                    </Button>
                </section>

                <section className="grid gap-3 md:grid-cols-3">
                    <div className="dashboard-card">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                            <Megaphone className="size-4" />
                            Total campaigns
                        </div>
                        <div className="mt-2 text-2xl font-semibold">{totalItems}</div>
                    </div>
                    <div className="dashboard-card">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                            <CheckCircle2 className="size-4" />
                            Active in this page
                        </div>
                        <div className="mt-2 text-2xl font-semibold">{activeCount}</div>
                    </div>
                    <div className="dashboard-card">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                            <CalendarClock className="size-4" />
                            Live now
                        </div>
                        <div className="mt-2 text-2xl font-semibold">{liveCount}</div>
                    </div>
                </section>

                <section className="dashboard-card space-y-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="relative max-w-xl flex-1">
                            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={searchQuery}
                                onChange={(event) => {
                                    setSearchQuery(event.target.value)
                                    setCurrentPage(1)
                                }}
                                placeholder="Search by title, slug, or hero title"
                                className="pl-9"
                            />
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {STATUS_TABS.map((tab) => (
                                <Button
                                    key={tab.value}
                                    type="button"
                                    variant={statusFilter === tab.value ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => {
                                        setStatusFilter(tab.value)
                                        setCurrentPage(1)
                                    }}
                                >
                                    {tab.label}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {loading ? (
                        <LandingPageSkeleton />
                    ) : landingPages.length === 0 ? (
                        <div className="rounded-lg border border-dashed bg-muted/20 p-8 text-center">
                            <Megaphone className="mx-auto size-9 text-muted-foreground" />
                            <h2 className="mt-3 text-base font-semibold">No landing pages found</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Create the first campaign page and use the URL in your ad.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-3">
                            {landingPages.map((page) => {
                                const firstOffer = page.offers?.[0]
                                const product = firstOffer ? getOfferProduct(firstOffer) : null
                                const live = pageIsAvailable(page)
                                const url = getCampaignUrl(page.slug)

                                return (
                                    <article key={page._id} className="rounded-lg border bg-white p-4 shadow-sm">
                                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                                            <div className="flex min-w-0 flex-1 gap-4">
                                                <div className="relative size-16 shrink-0 overflow-hidden rounded-md border bg-muted">
                                                    <Image
                                                        src={getProductImage(product)}
                                                        alt={product?.name || page.title}
                                                        fill
                                                        sizes="64px"
                                                        className="object-cover"
                                                    />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h2 className="truncate text-base font-semibold">{page.title}</h2>
                                                        <span className={cn("rounded-md border px-2 py-0.5 text-xs font-semibold", STATUS_CLASSES[page.status])}>
                                                            {STATUS_LABELS[page.status]}
                                                        </span>
                                                        {live ? (
                                                            <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                                                                Live
                                                            </span>
                                                        ) : null}
                                                    </div>
                                                    <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{page.hero_title}</p>
                                                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                        <span>{page.offers?.length || 0} offer(s)</span>
                                                        <span className="h-1 w-1 rounded-full bg-muted-foreground/40" />
                                                        <span>
                                                            {page.delivery_charge_type === "FREE"
                                                                ? "Free delivery"
                                                                : `${formatCurrency(page.delivery_charge)} delivery`}
                                                        </span>
                                                        {page.ends_at ? (
                                                            <>
                                                                <span className="h-1 w-1 rounded-full bg-muted-foreground/40" />
                                                                <span>Ends {new Date(page.ends_at).toLocaleString()}</span>
                                                            </>
                                                        ) : null}
                                                    </div>
                                                    <div className="mt-3 flex min-w-0 items-center gap-2 rounded-md bg-muted/40 px-2 py-1.5 text-xs text-muted-foreground">
                                                        <span className="truncate">{url}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => copyUrl(page.slug)}
                                                            className="shrink-0 rounded p-1 text-foreground hover:bg-white"
                                                            aria-label="Copy campaign URL"
                                                        >
                                                            <Copy className="size-3.5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-2">
                                                <Button type="button" variant="outline" size="sm" onClick={() => copyUrl(page.slug)} className="gap-2">
                                                    <Copy className="size-4" />
                                                    Copy
                                                </Button>
                                                <Button type="button" variant="outline" size="sm" className="gap-2" render={<Link href={url} target="_blank" />} >
                                                    <ExternalLink className="size-4" />
                                                    Open
                                                </Button>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        render={
                                                            <Button type="button" variant="ghost" size="icon" aria-label="Landing page actions" />
                                                        }
                                                    >
                                                        <MoreVertical className="size-4" />
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => openEditSheet(page)}>
                                                            <Edit3 className="mr-2 size-4" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            className="text-red-600 focus:text-red-600"
                                                            onClick={() => setDeleteTarget(page)}
                                                        >
                                                            <Trash2 className="mr-2 size-4" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </div>
                                    </article>
                                )
                            })}
                        </div>
                    )}

                    <div className="hidden items-center justify-between border-t pt-4 text-sm text-muted-foreground sm:flex">
                        <span>Page {currentPage} of {totalPages}</span>
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={currentPage <= 1}
                                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                            >
                                Previous
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={currentPage >= totalPages}
                                onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </section>
            </DashboardPage>

            <Sheet open={sheetOpen} onOpenChange={(open) => {
                if (isSubmitting) return
                setSheetOpen(open)
                if (!open) resetForm()
            }}>
                <SheetContent className="w-full max-w-6xl! gap-0 overflow-hidden p-0">
                    <SheetHeader className="border-b px-5 py-4 sm:px-6">
                        <div className="flex items-start gap-3 pr-9">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-green-700 text-white">
                                <Megaphone className="size-5" />
                            </span>
                            <div className="min-w-0">
                                <SheetTitle className="text-lg font-semibold">
                                    {editingPage ? "Edit Landing Page" : "Create Landing Page"}
                                </SheetTitle>
                                <SheetDescription>
                                    Build the hidden campaign URL that ad traffic will use for direct COD conversion.
                                </SheetDescription>
                            </div>
                        </div>
                    </SheetHeader>

                    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                        <div className="mx-auto flex max-w-3xl flex-col gap-5">
                                <section className="space-y-4 rounded-lg border bg-white p-4">
                                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <h3 className="text-sm font-semibold">Product</h3>
                                            <p className="text-xs text-muted-foreground">
                                                Select the product for this landing page. Customers choose quantity before ordering.
                                            </p>
                                        </div>
                                        <Badge variant="secondary">{selectedOffer ? "1 product" : "No product"}</Badge>
                                    </div>

                                    <div className="rounded-lg border bg-muted/20 p-3">
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                            <Input
                                                value={productSearch}
                                                onChange={(event) => setProductSearch(event.target.value)}
                                                placeholder="Search active product"
                                                className="bg-white pl-9"
                                            />
                                        </div>

                                        {productSearch.trim() ? (
                                            <div className="mt-3 grid gap-2">
                                                {productsLoading ? (
                                                    <div className="flex h-20 items-center justify-center rounded-md bg-white">
                                                        <Loader2 className="size-5 animate-spin text-muted-foreground" />
                                                    </div>
                                                ) : products.length > 0 ? (
                                                    products.map((product) => (
                                                        <div key={product._id} className="rounded-md border bg-white p-3">
                                                            <div className="flex gap-3">
                                                                <div className="relative size-12 shrink-0 overflow-hidden rounded-md border bg-muted">
                                                                    <Image
                                                                        src={getProductImage(product)}
                                                                        alt={product.name}
                                                                        fill
                                                                        sizes="48px"
                                                                        className="object-cover"
                                                                    />
                                                                </div>
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="truncate text-sm font-semibold">{product.name}</p>
                                                                    <p className="text-xs text-muted-foreground">
                                                                        {product.type === "VARIABLE"
                                                                            ? `Variable product - ${getActiveVariants(product).length} variant(s), stock ${getProductStock(product)}`
                                                                            : `${formatCurrency(getProductPrice(product))} - stock ${getProductStock(product)}`}
                                                                    </p>
                                                                    {product.type === "VARIABLE" ? (
                                                                        <div className="mt-2 space-y-2">
                                                                            <Button
                                                                                type="button"
                                                                                size="sm"
                                                                                onClick={() => addOffer(product)}
                                                                            >
                                                                                Select product
                                                                            </Button>
                                                                            <p className="text-xs text-muted-foreground">
                                                                                Customers choose color/size on the campaign page.
                                                                            </p>
                                                                        </div>
                                                                    ) : (
                                                                        <Button
                                                                            type="button"
                                                                            size="sm"
                                                                            className="mt-2"
                                                                            onClick={() => addOffer(product)}
                                                                        >
                                                                            Select product
                                                                        </Button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="rounded-md border border-dashed bg-white p-4 text-sm text-muted-foreground">
                                                        No active products found.
                                                    </div>
                                                )}
                                            </div>
                                        ) : null}
                                    </div>

                                    {offers.length === 0 ? (
                                        <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                            Search and select one product.
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {offers.map((offer) => (
                                                <div key={offer.localId} className="rounded-lg border p-3">
                                                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
                                                        <div className="flex min-w-0 flex-1 gap-3">
                                                            <div className="relative size-14 shrink-0 overflow-hidden rounded-md border bg-muted">
                                                                <Image
                                                                    src={getProductImage(offer.product)}
                                                                    alt={offer.product.name}
                                                                    fill
                                                                    sizes="56px"
                                                                    className="object-cover"
                                                                />
                                                            </div>
                                                            <div className="min-w-0 flex-1">
                                                                <div className="flex flex-wrap items-center gap-2">
                                                                    <p className="truncate text-sm font-semibold">{offer.product.name}</p>
                                                                    {offer.product.type === "VARIABLE" ? <Badge variant="outline">Customer chooses variant</Badge> : null}
                                                                </div>
                                                                <p className="mt-1 text-xs text-muted-foreground">
                                                                    Stock {getProductStock(offer.product)} - Original {formatCurrency(getProductPrice(offer.product))}
                                                                </p>
                                                                {offer.product.type === "VARIABLE" ? (
                                                                    <div className="mt-2 flex flex-wrap gap-1.5">
                                                                        {getActiveVariants(offer.product).map((variant) => (
                                                                            <Badge key={variant._id} variant="secondary" className="text-[10px] font-medium">
                                                                                {getVariantLabel(variant)}
                                                                            </Badge>
                                                                        ))}
                                                                    </div>
                                                                ) : null}
                                                            </div>
                                                        </div>
                                                        <Button type="button" variant="ghost" size="icon" onClick={() => removeOffer(offer.localId)} aria-label="Remove offer">
                                                            <Trash2 className="size-4 text-red-600" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </section>

                                <section className="rounded-lg border bg-white p-4">
                                    <h3 className="text-sm font-semibold">Offer price</h3>
                                    <div className="mt-4 space-y-2">
                                        <Label htmlFor="offer-price">Campaign price</Label>
                                        <Input
                                            id="offer-price"
                                            type="number"
                                            min={1}
                                            required
                                            value={form.offer_price}
                                            onChange={(event) => setForm((current) => ({ ...current, offer_price: event.target.value }))}
                                            placeholder="450"
                                        />
                                    </div>
                                </section>

                                <section className="rounded-lg border bg-white p-4">
                                    <h3 className="text-sm font-semibold">Campaign settings</h3>
                                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="landing-start">Start date and time</Label>
                                            <Input
                                                id="landing-start"
                                                type="datetime-local"
                                                required
                                                value={form.starts_at}
                                                onChange={(event) => setForm((current) => ({ ...current, starts_at: event.target.value }))}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="landing-end">End date and time</Label>
                                            <Input
                                                id="landing-end"
                                                type="datetime-local"
                                                required
                                                value={form.ends_at}
                                                onChange={(event) => setForm((current) => ({ ...current, ends_at: event.target.value }))}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Status</Label>
                                            <Select value={form.status} onValueChange={(value) => setForm((current) => ({ ...current, status: value as LandingPageStatus }))}>
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectItem value="DRAFT">Draft</SelectItem>
                                                        <SelectItem value="ACTIVE">Active</SelectItem>
                                                        <SelectItem value="PAUSED">Paused</SelectItem>
                                                        <SelectItem value="ARCHIVED">Ended</SelectItem>
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="landing-slug">URL slug</Label>
                                            <Input
                                                id="landing-slug"
                                                required
                                                value={form.slug}
                                                onChange={(event) => setForm((current) => ({ ...current, slug: slugify(event.target.value) }))}
                                                placeholder="eid_saree-offer"
                                            />
                                        </div>
                                    </div>
                                </section>

                                <section className="rounded-lg border bg-white p-4">
                                    <div className="flex items-center gap-2">
                                        <Truck className="size-4 text-green-700" />
                                        <h3 className="text-sm font-semibold">Delivery charge</h3>
                                    </div>
                                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                                        <Select
                                            value={form.delivery_charge_type}
                                            onValueChange={(value) => setForm((current) => ({
                                                ...current,
                                                delivery_charge_type: value as LandingDeliveryChargeType,
                                                delivery_charge: value === "FREE" ? "0" : current.delivery_charge || "130",
                                            }))}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectItem value="FIXED">Fixed delivery charge</SelectItem>
                                                    <SelectItem value="FREE">Free delivery</SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                        <div className="space-y-2">
                                            <Label htmlFor="delivery-charge">Delivery charge</Label>
                                            <Input
                                                id="delivery-charge"
                                                type="number"
                                                min={0}
                                                required={form.delivery_charge_type === "FIXED"}
                                                value={form.delivery_charge}
                                                disabled={form.delivery_charge_type === "FREE"}
                                                onChange={(event) => setForm((current) => ({ ...current, delivery_charge: event.target.value }))}
                                            />
                                        </div>
                                    </div>
                                </section>
                        </div>
                    </div>

                    <SheetFooter className="border-t px-5 py-4 sm:px-6">
                        <Button type="button" variant="outline" onClick={() => setSheetOpen(false)} disabled={isSubmitting}>
                            Cancel
                        </Button>
                        <Button type="button" onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
                            {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <PackagePlus className="size-4" />}
                            {editingPage ? "Save Changes" : "Create Landing Page"}
                        </Button>
                    </SheetFooter>
                </SheetContent>
            </Sheet>

            <DeleteConfirmationDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => {
                    if (!open) setDeleteTarget(null)
                }}
                title="Delete landing page?"
                description={deleteTarget ? `This will remove "${deleteTarget.title}" and its public campaign URL.` : ""}
                isSubmitting={isDeleting}
                onConfirm={handleDelete}
                warningMessage="Orders already created from this campaign remain in the orders list."
            />
        </PageLayout>
    )
}
