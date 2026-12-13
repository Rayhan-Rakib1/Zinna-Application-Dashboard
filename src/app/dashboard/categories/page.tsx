"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import type { ComponentType } from "react"
import { toast } from "sonner"
import { CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Edit3, Eye, Folder, Layers3, Network, Plus, Star, Trash2 } from "lucide-react"
import { ICategoryWithChildren, ICategoryFormData, ICategoryUpdateData } from "@/types/category"
import { fetchCategories, createCategory, updateCategory, deleteCategory } from "@/lib/api/categories"
import { DashboardPage, DashboardPageHeader, PageLayout } from "@/components/shared"
import { CategoryAddSheet, CategoryEditSheet } from "@/components/category"
import { DeleteConfirmationDialog } from "@/components/shared"
import { Folder01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
    Select,
    SelectContent,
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
import { cn, getImageUrl } from "@/lib/utils"

type CategoryMobileStatTone = "blue" | "green" | "orange" | "purple"

const CATEGORY_MOBILE_STAT_TONES: Record<CategoryMobileStatTone, { card: string; icon: string; line: string }> = {
    blue: {
        card: "border-blue-100 bg-[linear-gradient(135deg,#f7fbff_0%,#ffffff_52%,#f2f7ff_100%)]",
        icon: "border-blue-100 bg-blue-50 text-blue-600",
        line: "#2563eb",
    },
    green: {
        card: "border-green-100 bg-[linear-gradient(135deg,#f7fff9_0%,#ffffff_52%,#f1fbf4_100%)]",
        icon: "border-green-100 bg-green-50 text-green-600",
        line: "#22c55e",
    },
    orange: {
        card: "border-orange-100 bg-[linear-gradient(135deg,#fffaf5_0%,#ffffff_52%,#fff7ed_100%)]",
        icon: "border-orange-100 bg-orange-50 text-orange-500",
        line: "#f97316",
    },
    purple: {
        card: "border-purple-100 bg-[linear-gradient(135deg,#fbf7ff_0%,#ffffff_52%,#f8f1ff_100%)]",
        icon: "border-purple-100 bg-purple-50 text-purple-600",
        line: "#a855f7",
    },
}

function CategoryMobileStatSparkline({ tone }: { tone: CategoryMobileStatTone }) {
    const pointsByTone: Record<CategoryMobileStatTone, string> = {
        blue: "2 30,18 20,34 14,50 16,66 7,82 5,90 5",
        green: "2 30,18 20,34 12,50 15,66 5,82 4,90 4",
        orange: "2 30,16 16,32 21,48 12,64 17,80 8,90 10",
        purple: "2 28,17 17,33 22,48 10,63 15,78 7,90 5",
    }
    const endYByTone: Record<CategoryMobileStatTone, number> = {
        blue: 5,
        green: 4,
        orange: 10,
        purple: 5,
    }

    return (
        <svg viewBox="0 0 92 36" className="absolute bottom-2.5 right-2.5 h-6 w-11 opacity-95 min-[360px]:w-12 min-[430px]:w-11" fill="none" aria-hidden="true">
            <polyline points={pointsByTone[tone]} stroke={CATEGORY_MOBILE_STAT_TONES[tone].line} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="90" cy={endYByTone[tone]} r="2" fill={CATEGORY_MOBILE_STAT_TONES[tone].line} />
        </svg>
    )
}

function CategoryMobileStatCard({
    label,
    value,
    icon: Icon,
    tone,
    detail,
}: {
    label: string
    value: number
    icon: ComponentType<{ className?: string }>
    tone: CategoryMobileStatTone
    detail: string
}) {
    const toneStyles = CATEGORY_MOBILE_STAT_TONES[tone]

    return (
        <article className={cn("relative min-h-[5.45rem] overflow-hidden rounded-xl border p-2.5 shadow-[0_10px_30px_rgba(15,23,42,0.035)]", toneStyles.card)}>
            <div className="flex min-w-0 items-start gap-2 min-[430px]:gap-1.5">
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl border min-[430px]:size-9", toneStyles.icon)}>
                    <Icon className="size-5 min-[430px]:size-[1.125rem]" />
                </span>
                <div className="min-w-0 flex-1">
                    <p className="truncate whitespace-nowrap text-[12px] font-semibold leading-4 text-[#050b2f] min-[430px]:text-[11px]">{label}</p>
                    <p className="mt-0.5 text-2xl font-semibold leading-7 tracking-[-0.01em] text-[#050b2f] tabular-nums min-[430px]:text-[1.38rem] min-[430px]:leading-7">{value}</p>
                </div>
            </div>
            <p className="mt-2 whitespace-nowrap text-[11px] leading-4 text-slate-600 min-[430px]:text-[10px]">{detail}</p>
            <CategoryMobileStatSparkline tone={tone} />
        </article>
    )
}


export default function CategoriesPage() {
    const [categories, setCategories] = useState<ICategoryWithChildren[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")
    const [categoryView, setCategoryView] = useState<"ALL" | "PARENT" | "SUBCATEGORY" | "INACTIVE">("ALL")
    const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL")
    const [sortOrder, setSortOrder] = useState<"NEWEST" | "OLDEST" | "NAME_ASC">("NEWEST")
    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({})
    const [isAddSheetOpen, setIsAddSheetOpen] = useState(false)
    const [isEditSheetOpen, setIsEditSheetOpen] = useState(false)
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
    const [selectedCategory, setSelectedCategory] = useState<ICategoryWithChildren | null>(null)
    const [formSubmitting, setFormSubmitting] = useState(false)
    const [addImageFile, setAddImageFile] = useState<File | null>(null)
    const [editImageFile, setEditImageFile] = useState<File | null>(null)
    const [editExistingImage, setEditExistingImage] = useState<string>("")

    // Add form state
    const [addForm, setAddForm] = useState<ICategoryFormData>({
        name: "",
        slug: "",
        parent_id: "",
        is_active: true,
    })

    // Edit form state
    const [editForm, setEditForm] = useState<ICategoryUpdateData>({
        name: "",
        is_active: true,
    })

    useEffect(() => {
        loadCategories()
    }, [])

    useEffect(() => {
        const handleCategoriesSearch = (event: Event) => {
            const value = (event as CustomEvent<string>).detail || ""
            setSearchQuery(value)
            setCurrentPage(1)
        }

        const handleCategoriesAdd = () => {
            setAddForm({ name: "", slug: "", parent_id: "", is_active: true })
            setAddImageFile(null)
            setIsAddSheetOpen(true)
        }

        window.addEventListener("categories-search-change", handleCategoriesSearch as EventListener)
        window.addEventListener("categories-add-request", handleCategoriesAdd)

        return () => {
            window.removeEventListener("categories-search-change", handleCategoriesSearch as EventListener)
            window.removeEventListener("categories-add-request", handleCategoriesAdd)
        }
    }, [])

    const loadCategories = async () => {
        try {
            setLoading(true)
            const data = await fetchCategories()
            setCategories(data)
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load categories")
        } finally {
            setLoading(false)
        }
    }

    const handleAddCategory = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!addForm.name.trim() || !addForm.slug.trim()) {
            toast.error("Name and slug are required")
            return
        }

        try {
            setFormSubmitting(true)
            const dataToSend = {
                ...addForm,
                parent_id: addForm.parent_id || undefined,
            }
            await createCategory(dataToSend, addImageFile)
            toast.success("Category created successfully")
            setIsAddSheetOpen(false)
            setAddForm({ name: "", slug: "", parent_id: "", is_active: true })
            setAddImageFile(null)
            loadCategories()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to create category")
        } finally {
            setFormSubmitting(false)
        }
    }

    const handleEditCategory = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!selectedCategory || !editForm.name.trim()) {
            toast.error("Name is required")
            return
        }

        try {
            setFormSubmitting(true)
            await updateCategory(
                selectedCategory._id,
                editForm,
                editImageFile
            )
            toast.success("Category updated successfully")
            setIsEditSheetOpen(false)
            setSelectedCategory(null)
            setEditImageFile(null)
            setEditExistingImage("")
            loadCategories()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to update category")
        } finally {
            setFormSubmitting(false)
        }
    }

    const handleDeleteCategory = async () => {
        if (!selectedCategory) return

        try {
            setFormSubmitting(true)
            await deleteCategory(selectedCategory._id)
            toast.success("Category deleted successfully")
            setIsDeleteDialogOpen(false)
            setSelectedCategory(null)
            loadCategories()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to delete category")
        } finally {
            setFormSubmitting(false)
        }
    }

    const openEditSheet = (category: ICategoryWithChildren) => {
        setSelectedCategory(category)
        setEditForm({
            name: category.name,
            is_active: category.is_active,
        })
        setEditImageFile(null)
        setEditExistingImage(category.category_image || "")
        setIsEditSheetOpen(true)
    }

    const openDeleteDialog = (category: ICategoryWithChildren) => {
        setSelectedCategory(category)
        setIsDeleteDialogOpen(true)
    }

    const openAddSheetWithParent = (parentCategory: ICategoryWithChildren) => {
        setAddForm({
            name: "",
            slug: "",
            parent_id: parentCategory._id,
            is_active: true,
        })
        setAddImageFile(null)
        setIsAddSheetOpen(true)
    }

    type CategoryRow = {
        category: ICategoryWithChildren
        level: number
        hasChildren: boolean
        isLastChild: boolean
        parentChain: boolean[]
    }

    const countAllCategories = (items: ICategoryWithChildren[]): number => {
        return items.reduce((count, category) => count + 1 + countAllCategories(category.children || []), 0)
    }

    const flattenRows = (
        items: ICategoryWithChildren[],
        level = 0,
        parentChain: boolean[] = []
    ): CategoryRow[] => {
        return items.flatMap((category, index) => {
            const children = category.children || []
            const isLastChild = index === items.length - 1
            const row: CategoryRow = {
                category,
                level,
                hasChildren: children.length > 0,
                isLastChild,
                parentChain,
            }
            const isExpanded = expandedCategories[category._id] ?? true

            return [
                row,
                ...(isExpanded ? flattenRows(children, level + 1, [...parentChain, isLastChild]) : []),
            ]
        })
    }

    const sortCategories = (items: ICategoryWithChildren[]): ICategoryWithChildren[] => {
        const sorted = [...items].sort((a, b) => {
            if (sortOrder === "NAME_ASC") return a.name.localeCompare(b.name)
            const left = new Date(a.created_at).getTime()
            const right = new Date(b.created_at).getTime()
            return sortOrder === "OLDEST" ? left - right : right - left
        })

        return sorted.map((category) => ({
            ...category,
            children: sortCategories(category.children || []),
        }))
    }

    const getCategoryProductCount = (category: ICategoryWithChildren): number => {
        const withCounts = category as ICategoryWithChildren & {
            product_count?: number
            products_count?: number
            total_products?: number
        }

        if (typeof withCounts.product_count === "number") return withCounts.product_count
        if (typeof withCounts.products_count === "number") return withCounts.products_count
        if (typeof withCounts.total_products === "number") return withCounts.total_products

        return (category.children || []).reduce<number>((count, child) => count + 1 + getCategoryProductCount(child), 0)
    }

    const getStatusClassName = (isActive: boolean) => {
        return isActive
            ? "border-green-100 bg-green-50 text-green-600"
            : "border-red-100 bg-red-50 text-red-600"
    }

    const formatUpdatedAt = (value?: string) => {
        if (!value) return "Not updated"

        return new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        }).format(new Date(value))
    }

    const allRows = flattenRows(sortCategories(categories))
    const normalizedSearch = searchQuery.trim().toLowerCase()
    const filteredRows = allRows.filter(({ category, level }) => {
        const matchesSearch = normalizedSearch.length === 0
            || category.name.toLowerCase().includes(normalizedSearch)
            || category.slug.toLowerCase().includes(normalizedSearch)
        const matchesStatus = statusFilter === "ALL"
            || (statusFilter === "ACTIVE" && category.is_active)
            || (statusFilter === "INACTIVE" && !category.is_active)
        const matchesView = categoryView === "ALL"
            || (categoryView === "PARENT" && level === 0)
            || (categoryView === "SUBCATEGORY" && level > 0)
            || (categoryView === "INACTIVE" && !category.is_active)

        return matchesSearch && matchesStatus && matchesView
    })
    const totalCategories = countAllCategories(categories)
    const activeCategories = allRows.filter(({ category }) => category.is_active).length
    const parentCategories = categories.length
    const subcategories = Math.max(totalCategories - parentCategories, 0)
    const totalPages = Math.max(Math.ceil(filteredRows.length / pageSize), 1)
    const currentPageRows = filteredRows.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    const pageStart = filteredRows.length > 0 ? (currentPage - 1) * pageSize + 1 : 0
    const pageEnd = Math.min(currentPage * pageSize, filteredRows.length)

    const toggleExpanded = (categoryId: string) => {
        setExpandedCategories((current) => ({
            ...current,
            [categoryId]: !(current[categoryId] ?? true),
        }))
    }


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
            <DashboardPage className="@container/main">
                    <DashboardPageHeader
                        className="hidden"
                        title="Categories"
                        description="Manage product categories, hierarchy, featured placement, and storefront visibility."
                        icon={Folder01Icon}
                        meta={`${categories.length} root categor${categories.length === 1 ? "y" : "ies"}`}
                        actions={
                        <CategoryAddSheet
                            open={isAddSheetOpen}
                            onOpenChange={(open) => {
                                setIsAddSheetOpen(open)
                                if (!open) {
                                    setAddForm({ name: "", slug: "", parent_id: "", is_active: true })
                                    setAddImageFile(null)
                                }
                            }}
                            onSubmit={handleAddCategory}
                            form={addForm}
                            onFormChange={setAddForm}
                            isSubmitting={formSubmitting}
                            categories={categories}
                            imageFile={addImageFile}
                            onImageFileChange={setAddImageFile}
                        />
                        }
                    />

                    <div className="grid min-w-0 grid-cols-2 gap-3 md:hidden">
                        <CategoryMobileStatCard
                            label="Total Categories"
                            value={totalCategories}
                            icon={Folder}
                            tone="blue"
                            detail="All categories"
                        />
                        <CategoryMobileStatCard
                            label="Active Categories"
                            value={activeCategories}
                            icon={CheckCircle2}
                            tone="green"
                            detail={`${totalCategories > 0 ? ((activeCategories / totalCategories) * 100).toFixed(1) : "0.0"}% of total`}
                        />
                        <CategoryMobileStatCard
                            label="Parent Categories"
                            value={parentCategories}
                            icon={Network}
                            tone="orange"
                            detail="Top level"
                        />
                        <CategoryMobileStatCard
                            label="Subcategories"
                            value={subcategories}
                            icon={Layers3}
                            tone="purple"
                            detail={`${totalCategories > 0 ? ((subcategories / totalCategories) * 100).toFixed(1) : "0.0"}% of total`}
                        />
                    </div>

                    <div className="hidden min-w-0 grid-cols-2 gap-1.5 min-[360px]:gap-2 md:grid md:grid-cols-4 md:gap-4">
                        <div className="min-w-0 rounded-xl border bg-card p-2 shadow-xs min-[360px]:p-2.5 md:p-5">
                            <div className="flex min-w-0 items-center gap-2 min-[360px]:gap-2.5">
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 min-[360px]:size-9 sm:size-11 md:size-12">
                                    <Folder className="size-3.5 min-[360px]:size-4 sm:size-5 md:size-6" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[11px] font-semibold leading-4 text-foreground min-[360px]:text-xs md:text-sm">Total Categories</p>
                                    <p className="mt-0.5 truncate text-xl font-semibold leading-7 text-foreground tabular-nums min-[360px]:text-2xl">{totalCategories}</p>
                                    <p className="mt-1 hidden truncate text-xs text-muted-foreground sm:block">All categories in catalog</p>
                                </div>
                            </div>
                        </div>
                        <div className="min-w-0 rounded-xl border bg-card p-2 shadow-xs min-[360px]:p-2.5 md:p-5">
                            <div className="flex min-w-0 items-center gap-2 min-[360px]:gap-2.5">
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600 min-[360px]:size-9 sm:size-11 md:size-12">
                                    <CheckCircle2 className="size-3.5 min-[360px]:size-4 sm:size-5 md:size-6" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[11px] font-semibold leading-4 text-foreground min-[360px]:text-xs md:text-sm">Active Categories</p>
                                    <p className="mt-0.5 truncate text-xl font-semibold leading-7 text-foreground tabular-nums min-[360px]:text-2xl">{activeCategories}</p>
                                    <p className="mt-1 hidden truncate text-xs text-muted-foreground sm:block">Currently active categories</p>
                                </div>
                            </div>
                        </div>
                        <div className="min-w-0 rounded-xl border bg-card p-2 shadow-xs min-[360px]:p-2.5 md:p-5">
                            <div className="flex min-w-0 items-center gap-2 min-[360px]:gap-2.5">
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-500 min-[360px]:size-9 sm:size-11 md:size-12">
                                    <Network className="size-3.5 min-[360px]:size-4 sm:size-5 md:size-6" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[11px] font-semibold leading-4 text-foreground min-[360px]:text-xs md:text-sm">Parent Categories</p>
                                    <p className="mt-0.5 truncate text-xl font-semibold leading-7 text-foreground tabular-nums min-[360px]:text-2xl">{parentCategories}</p>
                                    <p className="mt-1 hidden truncate text-xs text-muted-foreground sm:block">Top level categories</p>
                                </div>
                            </div>
                        </div>
                        <div className="min-w-0 rounded-xl border bg-card p-2 shadow-xs min-[360px]:p-2.5 md:p-5">
                            <div className="flex min-w-0 items-center gap-2 min-[360px]:gap-2.5">
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-purple-50 text-purple-600 min-[360px]:size-9 sm:size-11 md:size-12">
                                    <Layers3 className="size-3.5 min-[360px]:size-4 sm:size-5 md:size-6" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[11px] font-semibold leading-4 text-foreground min-[360px]:text-xs md:text-sm">Subcategories</p>
                                    <p className="mt-0.5 truncate text-xl font-semibold leading-7 text-foreground tabular-nums min-[360px]:text-2xl">{subcategories}</p>
                                    <p className="mt-1 hidden truncate text-xs text-muted-foreground sm:block">Child categories</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex min-w-0 flex-col gap-2 min-[360px]:gap-3 md:flex-row md:items-center md:justify-between">
                        <div className="no-scrollbar flex min-w-0 gap-1.5 overflow-x-auto pb-1 min-[360px]:gap-2">
                            {[
                                ["ALL", "All Categories"],
                                ["PARENT", "Parent"],
                                ["SUBCATEGORY", "Subcategories"],
                                ["INACTIVE", "Inactive"],
                            ].map(([value, label]) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => {
                                        setCategoryView(value as "ALL" | "PARENT" | "SUBCATEGORY" | "INACTIVE")
                                        setCurrentPage(1)
                                    }}
                                    className={cn(
                                        "h-8 shrink-0 rounded-full border px-2.5 text-xs font-semibold shadow-xs transition-colors min-[360px]:h-9 min-[360px]:px-3 min-[3600]:text-sm sm:h-9 sm:px-4",
                                        categoryView === value
                                            ? "border-slate-950 bg-slate-950 text-white"
                                            : "border-border bg-background text-foreground hover:bg-muted/70"
                                    )}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                        <div className="flex min-w-0 items-center gap-1.5 min-[3600]:gap-2 md:w-[500px]">
                            <div className="grid min-w-0 flex-1 grid-cols-2 gap-1.5 min-[3600]:gap-2">
                                <Select value={statusFilter} onValueChange={(value) => {
                                    setStatusFilter(value as "ALL" | "ACTIVE" | "INACTIVE")
                                    setCurrentPage(1)
                                }}>
                                    <SelectTrigger className="h-10 min-w-0 rounded-md border-border bg-background px-3 text-sm shadow-xs min-[360px]:h-11 min-[360px]:px-4">
                                        <SelectValue placeholder="All Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All Status</SelectItem>
                                        <SelectItem value="ACTIVE">Active</SelectItem>
                                        <SelectItem value="INACTIVE">Inactive</SelectItem>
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
                            <button
                                type="button"
                                onClick={() => {
                                    setAddForm({ name: "", slug: "", parent_id: "", is_active: true })
                                    setAddImageFile(null)
                                    setIsAddSheetOpen(true)
                                }}
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-background text-[#050b2f] shadow-xs min-[360px]:h-11 min-[360px]:w-11 md:hidden"
                                aria-label="Add category"
                            >
                                <Plus className="size-5 stroke-[2.1]" />
                            </button>
                        </div>
                    </div>

                    <div className="min-w-0 overflow-hidden rounded-xl border bg-card shadow-xs">
                        <div className="hidden items-center gap-3 border-b px-5 py-4 md:flex">
                            <Folder className="size-5 text-slate-900" />
                            <div>
                                <h2 className="text-lg font-semibold leading-6 text-foreground">All Categories</h2>
                                <p className="text-sm leading-5 text-muted-foreground">Manage your category hierarchy</p>
                            </div>
                        </div>

                        <div className="md:hidden">
                            {loading ? (
                                <div className="grid gap-0">
                                    {Array.from({ length: 8 }).map((_, index) => (
                                        <div key={index} className="border-b p-2.5 min-[360px]:p-3">
                                            <div className="flex items-center gap-2 min-[3600]:gap-3">
                                                <Skeleton className="size-7 rounded-md min-[3600]:size-8" />
                                                <div className="min-w-0 flex-1 space-y-1.5">
                                                    <Skeleton className="h-4 w-2/3" />
                                                    <Skeleton className="h-3 w-1/2" />
                                                </div>
                                                <Skeleton className="h-7 w-16 rounded-md min-[3600]:h-8" />
                                                <Skeleton className="size-8 rounded-md min-[3600]:size-9" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : currentPageRows.length === 0 ? (
                                <div className="m-2.5 flex min-h-72 flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-4 text-center min-[3600]:m-3 min-[3600]:p-6">
                                    <Folder className="size-10 text-muted-foreground/50 min-[3600]:size-12" />
                                    <p className="text-xs text-muted-foreground min-[3600]:text-sm">No categories found</p>
                                    <Button variant="outline" onClick={() => setIsAddSheetOpen(true)} className="gap-2 h-9 text-xs min-[3600]:h-10 min-[3600]:text-sm">
                                        <Plus className="size-3.5 min-[3600]:size-4" />
                                        Add Your First Category
                                    </Button>
                                </div>
                            ) : (
                                <div className="divide-y">
                                    {currentPageRows.map(({ category, level, hasChildren }) => {
                                        const isExpanded = expandedCategories[category._id] ?? true
                                        return (
                                            <div
                                                key={category._id}
                                                className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 bg-background px-2 py-2.5 min-[3600]:py-3 min-[3600]:px-3"
                                                style={{ paddingLeft: `${8 + Math.min(level, 2) * 14}px` }}
                                            >
                                                <div className="flex min-w-0 items-center gap-2 min-[3600]:gap-2.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => hasChildren && toggleExpanded(category._id)}
                                                        className="flex size-6 shrink-0 items-center justify-center rounded-md text-slate-900 min-[3600]:size-7"
                                                        aria-label={isExpanded ? `Collapse ${category.name}` : `Expand ${category.name}`}
                                                    >
                                                        {hasChildren ? (
                                                            <ChevronDown className={cn("size-3.5 transition-transform min-[3600]:size-4", !isExpanded && "-rotate-90")} />
                                                        ) : (
                                                            <span className="size-3.5 min-[3600]:size-4" />
                                                        )}
                                                    </button>
                                                    {category.category_image ? (
                                                        <Image
                                                            src={getImageUrl(category.category_image)}
                                                            alt={category.name}
                                                            width={32}
                                                            height={32}
                                                            className="size-8 shrink-0 rounded-md border object-cover min-[3600]:size-9"
                                                        />
                                                    ) : (
                                                        <Folder className="size-5 shrink-0 text-orange-400 min-[3600]:size-6" />
                                                    )}
                                                    <div className="min-w-0">
                                                        <h3 className="flex min-w-0 items-center gap-1.5 text-sm font-semibold leading-5 text-foreground">
                                                            <span className="truncate">{category.name}</span>
                                                            <Star
                                                                className={cn(
                                                                    "size-3.5 shrink-0",
                                                                    category.is_featured
                                                                        ? "fill-yellow-400 text-yellow-500"
                                                                        : "fill-slate-200 text-slate-300"
                                                                )}
                                                                aria-label={category.is_featured ? "Featured category" : "Not featured"}
                                                            />
                                                        </h3>
                                                        <p className="mt-0.5 text-[11px] text-muted-foreground min-[3600]:mt-1 min-[3600]:text-xs">{getCategoryProductCount(category)} products</p>
                                                    </div>
                                                </div>
                                                <div className="flex shrink-0 items-center gap-1.5 min-[3600]:gap-2">
                                                    <Badge variant="outline" className={cn("h-6 rounded-md px-1.5 text-[10px] font-semibold min-[3600]:h-7 min-[3600]:px-2 min-[3600]:text-xs", getStatusClassName(category.is_active))}>
                                                        <span className="size-1 rounded-full bg-current" />
                                                        {category.is_active ? "Active" : "Inactive"}
                                                    </Badge>
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        onClick={() => openEditSheet(category)}
                                                        className="size-8 rounded-md border-border bg-background min-[3600]:size-9"
                                                        aria-label={`Edit ${category.name}`}
                                                    >
                                                        <Edit3 className="size-3.5 min-[3600]:size-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="hidden md:block">
                            <Table>
                                <TableHeader>
                                    <TableRow className="h-12 bg-muted/30 hover:bg-muted/30">
                                        <TableHead className="w-[48%] px-5 text-xs font-semibold text-slate-700">Category</TableHead>
                                        <TableHead className="text-xs font-semibold text-slate-700">Products</TableHead>
                                        <TableHead className="text-xs font-semibold text-slate-700">Status</TableHead>
                                        <TableHead className="text-xs font-semibold text-slate-700">Updated</TableHead>
                                        <TableHead className="pr-5 text-right text-xs font-semibold text-slate-700">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {loading ? (
                                        Array.from({ length: 10 }).map((_, index) => (
                                            <TableRow key={index} className="h-10">
                                                <TableCell className="px-5"><Skeleton className="h-5 w-52" /></TableCell>
                                                <TableCell><Skeleton className="h-6 w-24 rounded-md" /></TableCell>
                                                <TableCell><Skeleton className="h-5 w-10" /></TableCell>
                                                <TableCell><Skeleton className="h-7 w-20 rounded-md" /></TableCell>
                                                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                                <TableCell className="pr-5"><Skeleton className="ml-auto h-9 w-32" /></TableCell>
                                            </TableRow>
                                        ))
                                    ) : currentPageRows.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} className="h-96">
                                                <div className="flex flex-col items-center justify-center gap-3">
                                                    <Folder className="size-12 text-muted-foreground/50" />
                                                    <p className="text-muted-foreground">No categories found</p>
                                                    <Button variant="outline" onClick={() => setIsAddSheetOpen(true)} className="gap-2">
                                                        <Plus className="size-4" />
                                                        Add Your First Category
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        currentPageRows.map(({ category, level, hasChildren, parentChain, isLastChild }) => {
                                            const isExpanded = expandedCategories[category._id] ?? true
                                            return (
                                                <TableRow key={category._id} className="h-10 hover:bg-muted/20">
                                                    <TableCell className="px-5">
                                                        <div className="flex min-w-0 items-center gap-2">
                                                            <div className="hidden items-center md:flex">
                                                                {parentChain.map((isParentLast, index) => (
                                                                    <div key={`${category._id}-${index}`} className="flex h-10 w-5 items-center justify-center">
                                                                        <div className={cn("h-full w-px", isParentLast ? "bg-transparent" : "bg-border/70")} />
                                                                    </div>
                                                                ))}
                                                                {level > 0 ? (
                                                                    <div className="flex h-10 w-5 items-center justify-center">
                                                                        <div className={cn("h-full w-px", isLastChild ? "bg-transparent" : "bg-border/70")} />
                                                                        <div className="h-px w-3 bg-border/70" />
                                                                    </div>
                                                                ) : null}
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => hasChildren && toggleExpanded(category._id)}
                                                                className="flex size-6 shrink-0 items-center justify-center rounded-md text-slate-900 hover:bg-muted"
                                                                aria-label={isExpanded ? `Collapse ${category.name}` : `Expand ${category.name}`}
                                                            >
                                                                {hasChildren ? (
                                                                    <ChevronDown className={cn("size-4 transition-transform", !isExpanded && "-rotate-90")} />
                                                                ) : (
                                                                    <span className="size-4" />
                                                                )}
                                                            </button>
                                                            {category.category_image ? (
                                                                <Image
                                                                    src={getImageUrl(category.category_image)}
                                                                    alt={category.name}
                                                                    width={32}
                                                                    height={32}
                                                                    className="size-8 shrink-0 rounded-md border object-cover"
                                                                />
                                                            ) : (
                                                                <Folder className="size-5 shrink-0 text-orange-400" />
                                                            )}
                                                            <span className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-foreground">
                                                                <span className="truncate">{category.name}</span>
                                                                <Star
                                                                    className={cn(
                                                                        "size-3.5 shrink-0",
                                                                        category.is_featured
                                                                            ? "fill-yellow-400 text-yellow-500"
                                                                            : "fill-slate-200 text-slate-300"
                                                                    )}
                                                                    aria-label={category.is_featured ? "Featured category" : "Not featured"}
                                                                />
                                                            </span>
                                                            <Badge variant="outline" className="h-5 rounded-full px-2 text-xs text-slate-600">
                                                                {getCategoryProductCount(category)}
                                                            </Badge>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-sm text-slate-700">{getCategoryProductCount(category)}</TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline" className={cn("h-7 rounded-md px-2.5 text-xs font-semibold", getStatusClassName(category.is_active))}>
                                                            <span className="size-1.5 rounded-full bg-current" />
                                                            {category.is_active ? "Active" : "Inactive"}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-sm text-slate-600">{formatUpdatedAt(category.updated_at)}</TableCell>
                                                    <TableCell className="pr-5 text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <Button variant="outline" size="icon" onClick={() => openAddSheetWithParent(category)} className="size-9 rounded-md border-border bg-background" aria-label={`Add subcategory to ${category.name}`}>
                                                                <Plus className="size-4" />
                                                            </Button>
                                                            <Button variant="outline" size="icon" onClick={() => openEditSheet(category)} className="size-9 rounded-md border-border bg-background" aria-label={`View ${category.name}`}>
                                                                <Eye className="size-4" />
                                                            </Button>
                                                            <Button variant="outline" size="icon" onClick={() => openEditSheet(category)} className="size-9 rounded-md border-border bg-background" aria-label={`Edit ${category.name}`}>
                                                                <Edit3 className="size-4" />
                                                            </Button>
                                                            <Button variant="outline" size="icon" onClick={() => openDeleteDialog(category)} className="size-9 rounded-md border-red-100 bg-background text-red-600 hover:bg-red-50 hover:text-red-700" aria-label={`Delete ${category.name}`}>
                                                                <Trash2 className="size-4" />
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
                        <div className="hidden min-w-0 flex-col gap-3 border-t bg-card px-2.5 py-2.5 min-[360px]:gap-4 min-[3600]:px-3 min-[3600]:py-3 md:flex md:flex-row md:items-center md:justify-between md:px-5 md:py-4">
                            <span className="text-xs text-muted-foreground min-[3600]:text-sm">
                                {filteredRows.length > 0 ? `Showing ${pageStart} to ${pageEnd} of ${filteredRows.length} categories` : "Showing 0 categories"}
                            </span>
                            <div className="flex min-w-0 items-center justify-between gap-2 md:justify-end">
                                <div className="flex min-w-0 items-center gap-1 min-[3600]:gap-1.5">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                                        disabled={currentPage === 1 || loading}
                                        className="size-8 rounded-md min-[3600]:size-9"
                                        aria-label="Previous page"
                                    >
                                        <ChevronLeft className="size-3.5 min-[3600]:size-4" />
                                    </Button>
                                    {[1, 2, 3].map((page) => (
                                        page <= totalPages ? (
                                            <Button
                                                key={page}
                                                variant={currentPage === page ? "default" : "outline"}
                                                size="icon"
                                                onClick={() => setCurrentPage(page)}
                                                disabled={loading}
                                                className={cn("size-8 rounded-md min-[3600]:size-9", currentPage === page && "bg-slate-950 text-white hover:bg-slate-900")}
                                            >
                                                {page}
                                            </Button>
                                        ) : null
                                    ))}
                                    {totalPages > 4 ? (
                                        <span className="flex size-8 items-center justify-center rounded-md border text-xs text-muted-foreground min-[3600]:size-9 min-[3600]:text-sm">...</span>
                                    ) : null}
                                    {totalPages > 3 ? (
                                        <Button
                                            variant={currentPage === totalPages ? "default" : "outline"}
                                            size="icon"
                                            onClick={() => setCurrentPage(totalPages)}
                                            disabled={loading}
                                            className={cn("size-8 rounded-md min-[3600]:size-9", currentPage === totalPages && "bg-slate-950 text-white hover:bg-slate-900")}
                                        >
                                            {totalPages}
                                        </Button>
                                    ) : null}
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                                        disabled={currentPage === totalPages || loading}
                                        className="size-8 rounded-md min-[3600]:size-9"
                                        aria-label="Next page"
                                    >
                                        <ChevronRight className="size-3.5 min-[3600]:size-4" />
                                    </Button>
                                </div>
                                <Select
                                    value={`${pageSize}`}
                                    onValueChange={(value) => {
                                        setPageSize(Number(value))
                                        setCurrentPage(1)
                                    }}
                                >
                                    <SelectTrigger id="categories-page-size" className="h-9 w-24 rounded-md text-xs min-[3600]:h-10 min-[3600]:w-28 min-[3600]:text-sm">
                                        <SelectValue />
                                        <span className="text-xs min-[3600]:text-sm">/ page</span>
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
                    </div>
            </DashboardPage>

            <CategoryEditSheet
                open={isEditSheetOpen}
                onOpenChange={(open) => {
                    setIsEditSheetOpen(open)
                    if (!open) {
                        setEditImageFile(null)
                        setEditExistingImage("")
                    }
                }}
                onSubmit={handleEditCategory}
                form={editForm}
                onFormChange={setEditForm}
                isSubmitting={formSubmitting}
                selectedCategory={selectedCategory}
                existingImage={editExistingImage}
                imageFile={editImageFile}
                onImageFileChange={setEditImageFile}
                onRemoveExistingImage={() => setEditExistingImage("")}
            />

            <DeleteConfirmationDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                title="Delete Category"
                description={`Are you sure you want to delete "${selectedCategory?.name}"? This action cannot be undone.`}
                isSubmitting={formSubmitting}
                onConfirm={handleDeleteCategory}
                warningMessage={selectedCategory && selectedCategory.children && selectedCategory.children.length > 0
                    ? `This category has ${selectedCategory.children.length} child subcategor${selectedCategory.children.length > 1 ? 'ies' : 'y'}. Deleting it will affect the hierarchy.`
                    : undefined
                }
            />
        </PageLayout>
    )
}
