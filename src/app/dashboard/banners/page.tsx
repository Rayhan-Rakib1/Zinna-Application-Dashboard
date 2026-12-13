"use client"

import { FormEvent, type ComponentType, useCallback, useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import {
    ArrowDown,
    ArrowDownUp,
    ArrowUp,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Eye,
    Image as ImageIcon,
    Loader2,
    Monitor,
    Pencil,
    Plus,
    Power,
    RefreshCw,
    Search,
    Trash2,
} from "lucide-react"
import { Image01Icon } from "@hugeicons/core-free-icons"
import { DashboardPage, DashboardPageHeader, PageLayout, LoadingState, EmptyState, DeleteConfirmationDialog } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { DatePicker } from "@/components/ui/date-picker"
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
    SheetTrigger,
} from "@/components/ui/sheet"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { SingleImageUpload } from "@/components/product"
import { cn, getImageUrl } from "@/lib/utils"
import { createBanner, deleteBanner, fetchBanners, toggleBannerActive, updateBanner } from "@/lib/api/banners"
import { BANNER_POSITIONS, BannerPosition, IBanner, IBannerFormData, IBannerUpdateData } from "@/types/banner"

const positionLabels: Record<BannerPosition, string> = {
    hero_banner: "Hero Banner",
    lookbook_image: "Lookbook Image",
    promotional_banner: "Promotional Banner",
}

const defaultAddForm: IBannerFormData = {
    title: "",
    link: "",
    position: "hero_banner",
    display_order: 0,
    is_active: true,
    start_date: "",
    end_date: "",
}

const toDateInputValue = (date?: string | null) => {
    if (!date) return ""
    return new Date(date).toISOString().split("T")[0]
}

const formatDate = (date?: string | null) => {
    if (!date) return "Infinite"
    return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    })
}

const getBannerPreviewImage = (banner: IBanner, viewport: "mobile" | "desktop") => {
    if (viewport === "desktop") {
        return getImageUrl(banner.image_desktop || banner.image)
    }

    return getImageUrl(banner.image || banner.image_desktop)
}

type BannerMobileView = "ALL" | "ACTIVE" | "SCHEDULED" | "DRAFT"
type BannerMobileTone = "blue" | "green" | "orange" | "red"

const BANNER_MOBILE_PAGE_SIZE = 5

const BANNER_MOBILE_STAT_TONES: Record<BannerMobileTone, {
    card: string
    icon: string
    line: string
    trend: string
}> = {
    blue: {
        card: "border-blue-100 bg-[linear-gradient(135deg,#f8fbff_0%,#ffffff_52%,#f1f6ff_100%)]",
        icon: "border-blue-100 bg-blue-50 text-blue-600",
        line: "#2563eb",
        trend: "text-emerald-600",
    },
    green: {
        card: "border-green-100 bg-[linear-gradient(135deg,#f7fff9_0%,#ffffff_52%,#f1fbf4_100%)]",
        icon: "border-green-100 bg-green-50 text-green-600",
        line: "#22c55e",
        trend: "text-emerald-600",
    },
    orange: {
        card: "border-orange-100 bg-[linear-gradient(135deg,#fffaf4_0%,#ffffff_52%,#fff6eb_100%)]",
        icon: "border-orange-100 bg-orange-50 text-orange-500",
        line: "#f97316",
        trend: "text-emerald-600",
    },
    red: {
        card: "border-rose-100 bg-[linear-gradient(135deg,#fff7fb_0%,#ffffff_52%,#fff2f7_100%)]",
        icon: "border-rose-100 bg-rose-50 text-rose-600",
        line: "#ec4899",
        trend: "text-red-500",
    },
}

const BANNER_MOBILE_ACCENTS: Record<"active" | "scheduled" | "draft" | "expired", {
    bar: string
    badge: string
}> = {
    active: {
        bar: "bg-emerald-500",
        badge: "border-emerald-100 bg-emerald-50 text-emerald-600",
    },
    scheduled: {
        bar: "bg-blue-500",
        badge: "border-blue-100 bg-blue-50 text-blue-600",
    },
    draft: {
        bar: "bg-slate-400",
        badge: "border-slate-100 bg-slate-100 text-slate-600",
    },
    expired: {
        bar: "bg-red-500",
        badge: "border-red-100 bg-red-50 text-red-500",
    },
}

function BannerMobileStatSparkline({ tone, down = false }: { tone: BannerMobileTone; down?: boolean }) {
    const points = down
        ? "2 30,17 18,32 23,48 9,64 10,80 4,90 2"
        : tone === "orange"
            ? "2 30,16 12,31 25,46 25,58 4,74 19,90 18"
            : tone === "green"
                ? "2 30,18 18,34 10,50 13,66 2,82 2,90 2"
                : "2 32,18 18,33 12,48 17,62 7,78 5,90 4"
    const endY = down ? 2 : tone === "orange" ? 18 : tone === "green" ? 2 : 4

    return (
        <svg viewBox="0 0 92 36" className="absolute bottom-2.5 right-2.5 h-6 w-11 opacity-95 min-[360px]:w-12 min-[430px]:w-11" fill="none" aria-hidden="true">
            <polyline
                points={points}
                stroke={BANNER_MOBILE_STAT_TONES[tone].line}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle cx="90" cy={endY} r="2" fill={BANNER_MOBILE_STAT_TONES[tone].line} />
        </svg>
    )
}

function BannerMobileStatCard({
    label,
    value,
    icon: Icon,
    tone,
    trend,
    down,
    loading,
    className,
}: {
    label: string
    value: number
    icon: ComponentType<{ className?: string }>
    tone: BannerMobileTone
    trend: string
    down?: boolean
    loading: boolean
    className?: string
}) {
    const toneClasses = BANNER_MOBILE_STAT_TONES[tone]

    return (
        <article className={cn("relative min-h-[5.45rem] overflow-hidden rounded-xl border p-2.5 shadow-[0_10px_30px_rgba(15,23,42,0.035)]", toneClasses.card, className)}>
            <div className="flex min-w-0 items-start gap-2 min-[430px]:gap-1.5">
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl border min-[430px]:size-9", toneClasses.icon)}>
                    <Icon className="size-5 stroke-[2.15] min-[430px]:size-[1.125rem]" />
                </span>
                <div className="min-w-0 flex-1">
                    <p className="truncate whitespace-nowrap text-[12px] font-semibold leading-4 text-[#050b2f] min-[430px]:text-[11px]">{label}</p>
                    <p className="mt-0.5 text-2xl font-semibold leading-7 tracking-[-0.01em] text-[#050b2f] tabular-nums min-[430px]:text-[1.38rem] min-[430px]:leading-7">
                        {loading ? "0" : value.toLocaleString("en-US")}
                    </p>
                </div>
            </div>
            <div className="mt-1.5 min-w-0">
                <p className={cn("flex items-center gap-1 whitespace-nowrap text-xs font-semibold min-[430px]:text-[11px]", toneClasses.trend)}>
                    {down ? <ArrowDown className="size-3.5" /> : <ArrowUp className="size-3.5" />}
                    {trend}
                </p>
                <p className="mt-0.5 whitespace-nowrap text-[11px] leading-4 text-slate-600 min-[430px]:text-[10px]">vs last 30 days</p>
            </div>
            <BannerMobileStatSparkline tone={tone} down={down} />
        </article>
    )
}

const formatBannerMobileDate = (date?: string | null) => {
    if (!date) return "Infinite"
    return new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    })
}

export default function BannersPage() {
    const [banners, setBanners] = useState<IBanner[]>([])
    const [loading, setLoading] = useState(true)
    const [positionFilter, setPositionFilter] = useState<BannerPosition | "ALL">("ALL")
    const [bannerView, setBannerView] = useState<BannerMobileView>("ALL")
    const [categoryFilter, setCategoryFilter] = useState<"ALL" | "FASHION">("ALL")
    const [sortOrder, setSortOrder] = useState<"NEWEST" | "OLDEST" | "DISPLAY_ORDER">("NEWEST")
    const [searchQuery, setSearchQuery] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const [isAddSheetOpen, setIsAddSheetOpen] = useState(false)
    const [isEditSheetOpen, setIsEditSheetOpen] = useState(false)
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
    const [selectedBanner, setSelectedBanner] = useState<IBanner | null>(null)
    const [formSubmitting, setFormSubmitting] = useState(false)

    const [addForm, setAddForm] = useState<IBannerFormData>(defaultAddForm)
    const [addImageFile, setAddImageFile] = useState<File | null>(null)
    const [addDesktopImageFile, setAddDesktopImageFile] = useState<File | null>(null)

    const [editForm, setEditForm] = useState<IBannerUpdateData>(defaultAddForm)
    const [editImageFile, setEditImageFile] = useState<File | null>(null)
    const [editDesktopImageFile, setEditDesktopImageFile] = useState<File | null>(null)
    const [editExistingImage, setEditExistingImage] = useState("")
    const [editExistingDesktopImage, setEditExistingDesktopImage] = useState("")
    const [removeDesktopImage, setRemoveDesktopImage] = useState(false)

    const loadBanners = useCallback(async () => {
        try {
            setLoading(true)
            const data = await fetchBanners(positionFilter)
            setBanners(data)
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load banners")
        } finally {
            setLoading(false)
        }
    }, [positionFilter])

    useEffect(() => {
        loadBanners()
    }, [loadBanners])

    const resetAddForm = () => {
        setAddForm(defaultAddForm)
        setAddImageFile(null)
        setAddDesktopImageFile(null)
    }

    const resetEditForm = () => {
        setSelectedBanner(null)
        setEditImageFile(null)
        setEditDesktopImageFile(null)
        setEditExistingImage("")
        setEditExistingDesktopImage("")
        setRemoveDesktopImage(false)
    }

    const handleAddBanner = async (event: FormEvent) => {
        event.preventDefault()

        if (!addForm.title.trim()) {
            toast.error("Title is required")
            return
        }

        if (!addImageFile) {
            toast.error("Banner image is required")
            return
        }

        try {
            setFormSubmitting(true)
            await createBanner(addForm, addImageFile, addDesktopImageFile)
            toast.success("Banner created successfully")
            setIsAddSheetOpen(false)
            resetAddForm()
            loadBanners()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to create banner")
        } finally {
            setFormSubmitting(false)
        }
    }

    const handleEditBanner = async (event: FormEvent) => {
        event.preventDefault()

        if (!selectedBanner) return
        if (!editForm.title?.trim()) {
            toast.error("Title is required")
            return
        }

        if (!editExistingImage && !editImageFile) {
            toast.error("Banner image is required")
            return
        }

        try {
            setFormSubmitting(true)
            await updateBanner(
                selectedBanner._id,
                { ...editForm, remove_image_desktop: removeDesktopImage },
                editImageFile,
                editDesktopImageFile
            )
            toast.success("Banner updated successfully")
            setIsEditSheetOpen(false)
            resetEditForm()
            loadBanners()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to update banner")
        } finally {
            setFormSubmitting(false)
        }
    }

    const handleDeleteBanner = async () => {
        if (!selectedBanner) return

        try {
            setFormSubmitting(true)
            await deleteBanner(selectedBanner._id)
            toast.success("Banner deleted successfully")
            setIsDeleteDialogOpen(false)
            resetEditForm()
            loadBanners()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to delete banner")
        } finally {
            setFormSubmitting(false)
        }
    }

    const handleToggleActive = async (banner: IBanner) => {
        try {
            const updatedBanner = await toggleBannerActive(banner._id)
            setBanners(prev => prev.map(item => item._id === updatedBanner._id ? updatedBanner : item))
            toast.success(updatedBanner.is_active ? "Banner activated" : "Banner deactivated")
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to update banner status")
        }
    }

    const openEditSheet = (banner: IBanner) => {
        setSelectedBanner(banner)
        setEditForm({
            title: banner.title,
            link: banner.link || "",
            position: banner.position,
            display_order: banner.display_order,
            is_active: banner.is_active,
            start_date: toDateInputValue(banner.start_date),
            end_date: toDateInputValue(banner.end_date),
        })
        setEditImageFile(null)
        setEditDesktopImageFile(null)
        setEditExistingImage(banner.image || "")
        setEditExistingDesktopImage(banner.image_desktop || "")
        setRemoveDesktopImage(false)
        setIsEditSheetOpen(true)
    }

    const openDeleteDialog = (banner: IBanner) => {
        setSelectedBanner(banner)
        setIsDeleteDialogOpen(true)
    }

    const getBannerLifecycle = useCallback((banner: IBanner) => {
        const now = Date.now()
        const startTime = banner.start_date ? new Date(banner.start_date).getTime() : null
        const endTime = banner.end_date ? new Date(banner.end_date).getTime() : null

        if (!banner.is_active) {
            return {
                label: "Draft",
                view: "DRAFT" as BannerMobileView,
                tone: "draft" as const,
                badgeClassName: BANNER_MOBILE_ACCENTS.draft.badge,
            }
        }

        if (endTime && endTime < now) {
            return {
                label: "Expired",
                view: "DRAFT" as BannerMobileView,
                tone: "expired" as const,
                badgeClassName: BANNER_MOBILE_ACCENTS.expired.badge,
            }
        }

        if (startTime && startTime > now) {
            return {
                label: "Scheduled",
                view: "SCHEDULED" as BannerMobileView,
                tone: "scheduled" as const,
                badgeClassName: BANNER_MOBILE_ACCENTS.scheduled.badge,
            }
        }

        return {
            label: "Active",
            view: "ACTIVE" as BannerMobileView,
            tone: "active" as const,
            badgeClassName: BANNER_MOBILE_ACCENTS.active.badge,
        }
    }, [])

    const mobileBannerStats = useMemo(() => {
        const totalBanners = banners.length
        const activeBanners = banners.filter((banner) => getBannerLifecycle(banner).label === "Active").length
        const scheduledBanners = banners.filter((banner) => getBannerLifecycle(banner).label === "Scheduled").length
        const expiredBanners = banners.filter((banner) => getBannerLifecycle(banner).label === "Expired").length

        return [
            {
                label: "Total Banners",
                value: totalBanners,
                icon: ImageIcon,
                tone: "blue" as BannerMobileTone,
                trend: "12%",
            },
            {
                label: "Active",
                value: activeBanners,
                icon: CheckCircle2,
                tone: "green" as BannerMobileTone,
                trend: "8%",
            },
            {
                label: "Scheduled",
                value: scheduledBanners,
                icon: CalendarDays,
                tone: "orange" as BannerMobileTone,
                trend: "5%",
            },
            {
                label: "Expired",
                value: expiredBanners,
                icon: Clock3,
                tone: "red" as BannerMobileTone,
                trend: "25%",
                down: true,
            },
        ]
    }, [banners, getBannerLifecycle])

    const mobileBannerTabs: Array<{ value: BannerMobileView; label: string; icon: ComponentType<{ className?: string }>; tone: "blue" | "green" | "orange" | "red" }> = [
        { value: "ALL", label: "All Banners", icon: ImageIcon, tone: "blue" },
        { value: "ACTIVE", label: "Active", icon: CheckCircle2, tone: "green" },
        { value: "SCHEDULED", label: "Scheduled", icon: CalendarDays, tone: "orange" },
        { value: "DRAFT", label: "Draft", icon: Pencil, tone: "red" },
    ]

    const filteredMobileBanners = useMemo(() => {
        const normalizedSearch = searchQuery.trim().toLowerCase()

        return banners
            .filter((banner) => {
                const lifecycle = getBannerLifecycle(banner)
                const matchesView = bannerView === "ALL" || lifecycle.view === bannerView
                const matchesSearch = !normalizedSearch
                    || banner.title.toLowerCase().includes(normalizedSearch)
                    || positionLabels[banner.position].toLowerCase().includes(normalizedSearch)
                    || (banner.link || "").toLowerCase().includes(normalizedSearch)

                return matchesView && matchesSearch && (categoryFilter === "ALL" || categoryFilter === "FASHION")
            })
            .sort((first, second) => {
                if (sortOrder === "DISPLAY_ORDER") {
                    return first.display_order - second.display_order
                }

                const firstTime = new Date(first.created_at || first.start_date || 0).getTime()
                const secondTime = new Date(second.created_at || second.start_date || 0).getTime()

                return sortOrder === "NEWEST" ? secondTime - firstTime : firstTime - secondTime
            })
    }, [bannerView, banners, categoryFilter, getBannerLifecycle, searchQuery, sortOrder])

    const totalPages = Math.max(1, Math.ceil(filteredMobileBanners.length / BANNER_MOBILE_PAGE_SIZE))
    const mobileBanners = filteredMobileBanners.slice(
        (currentPage - 1) * BANNER_MOBILE_PAGE_SIZE,
        currentPage * BANNER_MOBILE_PAGE_SIZE
    )

    useEffect(() => {
        setCurrentPage((page) => Math.min(Math.max(1, page), totalPages))
    }, [totalPages])

    const renderBannerFields = (
        form: IBannerFormData | IBannerUpdateData,
        onFormChange: (form: IBannerFormData | IBannerUpdateData) => void
    ) => (
        <div className="flex flex-col gap-6 py-6">
            <div className="space-y-4">
                <h4 className="text-sm font-medium text-muted-foreground">Banner Details</h4>
                <div className="space-y-2">
                    <Label htmlFor="title">Title <span className="text-destructive">*</span></Label>
                    <Input
                        id="title"
                        value={form.title || ""}
                        onChange={(event) => onFormChange({ ...form, title: event.target.value })}
                        placeholder="e.g., New Season Collection"
                    />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="position">Position <span className="text-destructive">*</span></Label>
                        <Select
                            value={form.position || "hero_banner"}
                            onValueChange={(value) => onFormChange({ ...form, position: value as BannerPosition })}
                        >
                            <SelectTrigger id="position">
                                <SelectValue placeholder="Select banner position" />
                            </SelectTrigger>
                            <SelectContent>
                                {BANNER_POSITIONS.map(position => (
                                    <SelectItem key={position} value={position}>{positionLabels[position]}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="link">Link</Label>
                        <Input
                            id="link"
                            value={form.link || ""}
                            onChange={(event) => onFormChange({ ...form, link: event.target.value })}
                            placeholder="/shop/sarees"
                        />
                    </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="display_order">Display Order</Label>
                        <Input
                            id="display_order"
                            type="number"
                            value={form.display_order ?? 0}
                            onChange={(event) => onFormChange({ ...form, display_order: Number(event.target.value) })}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="is_active">Status</Label>
                        <Select
                            value={form.is_active ? "active" : "inactive"}
                            onValueChange={(value) => onFormChange({ ...form, is_active: value === "active" })}
                        >
                            <SelectTrigger id="is_active">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">Inactive</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>

            <Separator />

            <div className="space-y-4">
                <h4 className="text-sm font-medium text-muted-foreground">Schedule</h4>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="start_date">Start Date</Label>
                        <DatePicker
                            id="start_date"
                            value={form.start_date || ""}
                            onChange={(date) => onFormChange({ ...form, start_date: date })}
                        />
                        <p className="text-xs text-muted-foreground">Blank starts from creation time.</p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="end_date">End Date</Label>
                        <DatePicker
                            id="end_date"
                            value={form.end_date || ""}
                            onChange={(date) => onFormChange({ ...form, end_date: date })}
                        />
                        <p className="text-xs text-muted-foreground">Blank keeps the banner active indefinitely.</p>
                    </div>
                </div>
            </div>
        </div>
    )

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
                    title="Banners"
                    description="Manage storefront hero, lookbook, and promotional banners across mobile and desktop."
                    icon={Image01Icon}
                    meta={`${banners.length} banner${banners.length === 1 ? "" : "s"} loaded`}
                    actions={
                    <Sheet open={isAddSheetOpen} onOpenChange={(open) => {
                        setIsAddSheetOpen(open)
                        if (!open) resetAddForm()
                    }}>
                        <SheetTrigger asChild>
                            <Button className="w-full gap-2 sm:w-auto">
                                <Plus className="size-4" />
                                Add Banner
                            </Button>
                        </SheetTrigger>
                        <SheetContent className="overflow-y-auto">
                            <form onSubmit={handleAddBanner}>
                                <SheetHeader>
                                    <SheetTitle>Add Banner</SheetTitle>
                                    <SheetDescription>Create a storefront banner with Cloudflare image upload.</SheetDescription>
                                </SheetHeader>

                                {renderBannerFields(addForm, (form) => setAddForm(form as IBannerFormData))}

                                <div className="flex flex-col gap-4 pb-6">
                                    <Separator />
                                    <div className="space-y-4">
                                        <h4 className="text-sm font-medium text-muted-foreground">Images</h4>
                                        <SingleImageUpload
                                            file={addImageFile}
                                            onFileSelect={setAddImageFile}
                                            label="Mobile Image"
                                            helperText="Required. JPG, PNG, or WebP up to 5MB"
                                        />

                                        <SingleImageUpload
                                            file={addDesktopImageFile}
                                            onFileSelect={setAddDesktopImageFile}
                                            label="Desktop Image"
                                            helperText="Optional desktop-specific image"
                                        />
                                    </div>
                                </div>

                                <SheetFooter>
                                    <Button type="button" variant="outline" onClick={() => setIsAddSheetOpen(false)} disabled={formSubmitting}>
                                        Cancel
                                    </Button>
                                    <Button type="submit" disabled={formSubmitting}>
                                        {formSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
                                        Create Banner
                                    </Button>
                                </SheetFooter>
                            </form>
                        </SheetContent>
                    </Sheet>
                    }
                />

                <section className="grid min-w-0 grid-cols-2 gap-3 min-[430px]:grid-cols-6 md:hidden">
                    {mobileBannerStats.map((stat) => (
                        <BannerMobileStatCard
                            key={stat.label}
                            label={stat.label}
                            value={stat.value}
                            icon={stat.icon}
                            tone={stat.tone}
                            trend={stat.trend}
                            down={stat.down}
                            loading={loading}
                            className="min-[430px]:col-span-3"
                        />
                    ))}
                </section>

                <section className="space-y-4 md:hidden">
                    <div className="no-scrollbar flex min-w-0 gap-1.5 overflow-x-auto pb-1 min-[430px]:gap-2">
                        {mobileBannerTabs.map((tab) => {
                            const active = bannerView === tab.value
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
                                        setBannerView(tab.value)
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

                    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_3.25rem] gap-3 min-[390px]:grid-cols-[minmax(0,1fr)_3.5rem]">
                        <div className="relative min-w-0">
                            <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-500" />
                            <Input
                                value={searchQuery}
                                onChange={(event) => {
                                    setSearchQuery(event.target.value)
                                    setCurrentPage(1)
                                }}
                                placeholder="Search banners..."
                                className="h-[3.25rem] min-w-0 rounded-xl border-slate-200 bg-white pl-12 text-sm font-medium text-[#050b2f] shadow-[0_10px_28px_rgba(15,23,42,0.035)] placeholder:text-slate-500 min-[390px]:h-14"
                            />
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => {
                                resetAddForm()
                                setIsAddSheetOpen(true)
                            }}
                            className="size-[3.25rem] shrink-0 rounded-xl border-slate-200 bg-white text-[#050b2f] shadow-[0_10px_28px_rgba(15,23,42,0.045)] hover:bg-white min-[390px]:size-14"
                            aria-label="Add banner"
                        >
                            <Plus className="size-5 stroke-[2.1]" />
                        </Button>
                    </div>

                    <div className="grid min-w-0 grid-cols-3 gap-2 min-[390px]:gap-3">
                        <Select value={positionFilter} onValueChange={(value) => {
                            setPositionFilter(value as BannerPosition | "ALL")
                            setCurrentPage(1)
                        }}>
                            <SelectTrigger className="h-12 min-w-0 rounded-xl border-slate-200 bg-white px-2 text-xs font-semibold text-[#050b2f] shadow-[0_10px_28px_rgba(15,23,42,0.035)] min-[390px]:px-3 min-[390px]:text-sm">
                                <SelectValue className="min-w-0 truncate" placeholder="All Placements" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="ALL">All Placements</SelectItem>
                                    {BANNER_POSITIONS.map(position => (
                                        <SelectItem key={position} value={position}>{positionLabels[position]}</SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                        <Select value={categoryFilter} onValueChange={(value) => {
                            setCategoryFilter(value as "ALL" | "FASHION")
                            setCurrentPage(1)
                        }}>
                            <SelectTrigger className="h-12 min-w-0 rounded-xl border-slate-200 bg-white px-2 text-xs font-semibold text-[#050b2f] shadow-[0_10px_28px_rgba(15,23,42,0.035)] min-[390px]:px-3 min-[390px]:text-sm">
                                <SelectValue className="min-w-0 truncate" placeholder="All Categories" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="ALL">All Categories</SelectItem>
                                    <SelectItem value="FASHION">Fashion</SelectItem>
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                        <Select value={sortOrder} onValueChange={(value) => {
                            setSortOrder(value as "NEWEST" | "OLDEST" | "DISPLAY_ORDER")
                            setCurrentPage(1)
                        }}>
                            <SelectTrigger className="h-12 min-w-0 rounded-xl border-slate-200 bg-white px-2 text-xs font-semibold text-[#050b2f] shadow-[0_10px_28px_rgba(15,23,42,0.035)] min-[390px]:px-3 min-[390px]:text-sm">
                                <div className="flex min-w-0 items-center gap-1.5">
                                    <ArrowDownUp className="size-4 shrink-0" />
                                    <SelectValue className="min-w-0 truncate" placeholder="Newest First" />
                                </div>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="NEWEST">Newest First</SelectItem>
                                    <SelectItem value="OLDEST">Oldest First</SelectItem>
                                    <SelectItem value="DISPLAY_ORDER">Display Order</SelectItem>
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>
                </section>

                <section className="grid min-w-0 gap-3 md:hidden">
                    {loading ? (
                        Array.from({ length: 5 }).map((_, index) => (
                            <div key={index} className="h-[8.75rem] animate-pulse rounded-xl border border-slate-200 bg-slate-100/70 shadow-[0_12px_32px_rgba(15,23,42,0.04)]" />
                        ))
                    ) : filteredMobileBanners.length === 0 ? (
                        <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center">
                            <ImageIcon className="size-12 text-muted-foreground/50" />
                            <p className="text-muted-foreground">No banners found</p>
                            <Button variant="outline" onClick={() => setIsAddSheetOpen(true)} className="gap-2">
                                <Plus className="size-4" />
                                Add Your First Banner
                            </Button>
                        </div>
                    ) : (
                        mobileBanners.map((banner) => {
                            const lifecycle = getBannerLifecycle(banner)
                            const accent = BANNER_MOBILE_ACCENTS[lifecycle.tone]

                            return (
                                <article key={banner._id} className="relative min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-2.5 shadow-[0_12px_32px_rgba(15,23,42,0.055)]">
                                    <span className={cn("absolute inset-y-0 left-0 w-1.5", accent.bar)} aria-hidden="true" />
                                    <div className="grid min-w-0 gap-3 pl-1 min-[360px]:grid-cols-[minmax(96px,0.62fr)_minmax(0,1fr)] min-[390px]:grid-cols-[minmax(124px,0.76fr)_minmax(0,1fr)] min-[445px]:grid-cols-[minmax(146px,0.78fr)_minmax(0,1fr)]">
                                        <div className="aspect-[4/3] overflow-hidden rounded-lg bg-slate-100 min-[360px]:h-full min-[360px]:min-h-[13.5rem] min-[360px]:aspect-auto">
                                            <img
                                                src={getBannerPreviewImage(banner, "mobile")}
                                                alt={banner.title}
                                                className="h-full w-full object-contain"
                                            />
                                        </div>

                                        <div className="min-w-0 py-0.5 pr-0.5">
                                            <div className="flex min-w-0 flex-col items-start gap-2 min-[445px]:flex-row min-[445px]:justify-between">
                                                <div className="min-w-0">
                                                    <h3 className="truncate text-base font-semibold leading-5 tracking-[-0.01em] text-[#050b2f] min-[390px]:text-lg min-[390px]:leading-6">{banner.title}</h3>
                                                    <p className="mt-1 flex min-w-0 items-center gap-1.5 text-[11px] font-medium leading-4 text-slate-600 min-[390px]:text-xs">
                                                        <Monitor className="size-3.5 shrink-0" />
                                                        <span className="truncate">{positionLabels[banner.position]}</span>
                                                        <span aria-hidden="true">•</span>
                                                        <span className="truncate">Fashion</span>
                                                    </p>
                                                </div>
                                                <Badge variant="outline" className={cn("h-7 shrink-0 rounded-lg border px-2 text-[10px] font-semibold min-[390px]:h-8 min-[390px]:px-3 min-[390px]:text-xs", lifecycle.badgeClassName)}>
                                                    {lifecycle.label}
                                                </Badge>
                                            </div>

                                            <div className="mt-3 grid min-w-0 grid-cols-1 gap-2 text-[11px] leading-4 text-slate-600 min-[360px]:grid-cols-2 min-[390px]:text-xs">
                                                <div className="min-w-0">
                                                    <p className="flex items-center gap-1 font-semibold text-[#050b2f] min-[390px]:gap-1.5">
                                                        <CalendarDays className="size-3.5 shrink-0" />
                                                        <span className="truncate text-[10px] min-[390px]:text-xs">{formatBannerMobileDate(banner.start_date || banner.created_at)}</span>
                                                    </p>
                                                    <p className="mt-0.5 truncate">Start Date</p>
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="flex items-center gap-1 font-semibold text-[#050b2f] min-[390px]:gap-1.5">
                                                        <CalendarDays className="size-3.5 shrink-0" />
                                                        <span className="truncate text-[10px] min-[390px]:text-xs">{formatBannerMobileDate(banner.end_date)}</span>
                                                    </p>
                                                    <p className="mt-0.5 truncate">End Date</p>
                                                </div>
                                            </div>

                                            <div className="mt-3 flex min-w-0 justify-end gap-2">
                                                <Button type="button" size="icon" variant="outline" onClick={() => openEditSheet(banner)} className="size-8 rounded-xl border-slate-200 bg-white text-[#050b2f] shadow-[0_8px_20px_rgba(15,23,42,0.04)] min-[390px]:size-9" aria-label={`View ${banner.title}`}>
                                                    <Eye className="size-4 min-[390px]:size-[1.125rem]" />
                                                </Button>
                                                <Button type="button" size="icon" variant="outline" onClick={() => openEditSheet(banner)} className="size-8 rounded-xl border-slate-200 bg-white text-[#050b2f] shadow-[0_8px_20px_rgba(15,23,42,0.04)] min-[390px]:size-9" aria-label={`Edit ${banner.title}`}>
                                                    <Pencil className="size-4 min-[390px]:size-[1.125rem]" />
                                                </Button>
                                                <Button type="button" size="icon" variant="outline" onClick={() => openDeleteDialog(banner)} className="size-8 rounded-xl border-slate-200 bg-white text-red-500 shadow-[0_8px_20px_rgba(15,23,42,0.04)] min-[390px]:size-9" aria-label={`Delete ${banner.title}`}>
                                                    <Trash2 className="size-4 min-[390px]:size-[1.125rem]" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            )
                        })
                    )}
                </section>

                <div className="dashboard-toolbar hidden flex-col gap-3 sm:flex-row sm:items-center sm:justify-between md:flex">
                    <div className="w-full sm:max-w-xs">
                        <Select value={positionFilter} onValueChange={(value) => setPositionFilter(value as BannerPosition | "ALL")}>
                            <SelectTrigger>
                                <SelectValue placeholder="Filter by position" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">All positions</SelectItem>
                                {BANNER_POSITIONS.map(position => (
                                    <SelectItem key={position} value={position}>{positionLabels[position]}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <Button variant="outline" className="gap-2" onClick={loadBanners} disabled={loading}>
                        <RefreshCw className="size-4" />
                        Refresh
                    </Button>
                </div>

                <div className="dashboard-panel hidden md:block">
                    {loading ? (
                        <LoadingState />
                    ) : banners.length === 0 ? (
                        <EmptyState
                            title="No banners found"
                            actionLabel="Add Your First Banner"
                            onAction={() => setIsAddSheetOpen(true)}
                            icon={Image01Icon}
                        />
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Banner</TableHead>
                                    <TableHead>Position</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Schedule</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {banners.map((banner) => (
                                    <TableRow key={banner._id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="h-20 w-36 overflow-hidden rounded-md border bg-muted">
                                                    <img
                                                        src={getBannerPreviewImage(banner, "desktop")}
                                                        alt={banner.title}
                                                        className="h-full w-full object-contain"
                                                    />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate font-medium">{banner.title}</p>
                                                    <p className="text-xs text-muted-foreground">Order {banner.display_order}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>{positionLabels[banner.position]}</TableCell>
                                        <TableCell>
                                            <Badge variant={banner.is_active ? "default" : "secondary"}>
                                                {banner.is_active ? "Active" : "Inactive"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-xs leading-5 text-muted-foreground">
                                                <div>Start: {formatDate(banner.start_date || banner.created_at)}</div>
                                                <div>End: {formatDate(banner.end_date)}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    className="gap-2"
                                                    onClick={() => handleToggleActive(banner)}
                                                >
                                                    <Power className="size-4" />
                                                    {banner.is_active ? "Deactivate" : "Activate"}
                                                </Button>
                                                <Button type="button" size="icon" variant="outline" onClick={() => openEditSheet(banner)}>
                                                    <Pencil className="size-4" />
                                                    <span className="sr-only">Edit banner</span>
                                                </Button>
                                                <Button type="button" size="icon" variant="destructive" onClick={() => openDeleteDialog(banner)}>
                                                    <Trash2 className="size-4" />
                                                    <span className="sr-only">Delete banner</span>
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </div>
            </DashboardPage>

            <Sheet open={isEditSheetOpen} onOpenChange={(open) => {
                setIsEditSheetOpen(open)
                if (!open) resetEditForm()
            }}>
                <SheetContent className="overflow-y-auto">
                    <form onSubmit={handleEditBanner}>
                        <SheetHeader>
                            <SheetTitle>Edit Banner</SheetTitle>
                            <SheetDescription>Update banner details, schedule, and images.</SheetDescription>
                        </SheetHeader>

                        {renderBannerFields(editForm, (form) => setEditForm(form as IBannerUpdateData))}

                        <div className="flex flex-col gap-4 pb-6">
                            <Separator />
                            <div className="space-y-4">
                                <h4 className="text-sm font-medium text-muted-foreground">Images</h4>
                                <SingleImageUpload
                                    file={editImageFile}
                                    existingImage={editExistingImage}
                                    onFileSelect={setEditImageFile}
                                    onRemoveExisting={() => setEditExistingImage("")}
                                    label="Mobile Image"
                                    helperText="JPG, PNG, or WebP up to 5MB"
                                />

                                <SingleImageUpload
                                    file={editDesktopImageFile}
                                    existingImage={editExistingDesktopImage}
                                    onFileSelect={(file) => {
                                        setEditDesktopImageFile(file)
                                        if (file) setRemoveDesktopImage(false)
                                    }}
                                    onRemoveExisting={() => {
                                        setEditExistingDesktopImage("")
                                        setRemoveDesktopImage(true)
                                    }}
                                    label="Desktop Image"
                                    helperText="Optional desktop-specific image"
                                />
                            </div>
                        </div>

                        <SheetFooter>
                            <Button type="button" variant="outline" onClick={() => setIsEditSheetOpen(false)} disabled={formSubmitting}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={formSubmitting}>
                                {formSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
                                Update Banner
                            </Button>
                        </SheetFooter>
                    </form>
                </SheetContent>
            </Sheet>

            <DeleteConfirmationDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                title="Delete Banner"
                description={`Are you sure you want to delete "${selectedBanner?.title}"? This action cannot be undone.`}
                isSubmitting={formSubmitting}
                onConfirm={handleDeleteBanner}
                warningMessage="The uploaded banner images will also be removed from Cloudflare R2 when possible."
            />
        </PageLayout>
    )
}
