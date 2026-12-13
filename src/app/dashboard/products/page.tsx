"use client"

import { useEffect, useState, useCallback, type ComponentType, type KeyboardEvent } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertTriangle, Box, CheckCircle2, ChevronLeft, ChevronRight, Edit3, Eye, MoreVertical, Plus, Search, Trash2, XCircle } from "lucide-react"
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    SelectGroup,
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
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { HugeiconsIcon } from "@hugeicons/react"
import {
    Add01Icon,
    PencilEdit02Icon,
    Loading03Icon,
    PackageIcon,
    Image01Icon,
    Delete02Icon,
} from "@hugeicons/core-free-icons"
import { toast } from "sonner"
import { IProduct, IProductFormData, IProductSpecification, IProductUpdateData, ProductStatus, ProductType } from "@/types/product"
import { ICategoryWithChildren } from "@/types/category"
import { fetchProducts, createProduct, updateProduct, deleteProduct } from "@/lib/api/products"
import { fetchCategories } from "@/lib/api/categories"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { cn, getImageUrl } from "@/lib/utils"
import { DashboardPage, DashboardPageHeader, PageLayout } from "@/components/shared"
import { DeleteConfirmationDialog } from "@/components/shared"
import { ImageUploadPreview, SingleImageUpload, VariantForm } from "@/components/product"

interface SpecificationFieldsProps {
    value?: IProductSpecification[];
    onChange: (value: IProductSpecification[]) => void;
}

interface KeywordInputProps {
    id: string;
    label: string;
    value?: string[];
    onChange: (value: string[]) => void;
    placeholder?: string;
    helperText?: string;
}

const flattenCategoryTree = (
    categories: ICategoryWithChildren[],
    level = 0
): Array<{ _id: string; name: string; level: number }> => {
    return categories.flatMap((category) => [
        { _id: category._id, name: category.name, level },
        ...flattenCategoryTree(category.children || [], level + 1),
    ]);
};

function KeywordInput({ id, label, value = [], onChange, placeholder, helperText }: KeywordInputProps) {
    const [draft, setDraft] = useState("");

    const addKeywords = (rawValue: string) => {
        const nextKeywords = rawValue
            .split(",")
            .map((keyword) => keyword.trim())
            .filter(Boolean);

        if (nextKeywords.length === 0) {
            setDraft("");
            return;
        }

        const existing = new Set(value.map((keyword) => keyword.toLowerCase()));
        const merged = [...value];
        nextKeywords.forEach((keyword) => {
            const normalized = keyword.toLowerCase();
            if (!existing.has(normalized)) {
                existing.add(normalized);
                merged.push(keyword);
            }
        });

        onChange(merged);
        setDraft("");
    };

    const removeKeyword = (keywordToRemove: string) => {
        onChange(value.filter((keyword) => keyword !== keywordToRemove));
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            addKeywords(draft);
        }
    };

    return (
        <div className="space-y-2">
            <Label htmlFor={id}>{label}</Label>
            <div className="rounded-md border border-input bg-background px-3 py-2 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                <div className="flex flex-wrap gap-2">
                    {value.map((keyword) => (
                        <Badge key={keyword} variant="secondary" className="gap-1 pr-1">
                            {keyword}
                            <button
                                type="button"
                                onClick={() => removeKeyword(keyword)}
                                className="rounded-sm p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
                                aria-label={`Remove ${keyword}`}
                            >
                                <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="size-3" />
                            </button>
                        </Badge>
                    ))}
                    <input
                        id={id}
                        value={draft}
                        onChange={(event) => {
                            const nextValue = event.target.value;
                            if (nextValue.includes(",")) {
                                addKeywords(nextValue);
                            } else {
                                setDraft(nextValue);
                            }
                        }}
                        onKeyDown={handleKeyDown}
                        onBlur={() => addKeywords(draft)}
                        placeholder={value.length === 0 ? placeholder : ""}
                        className="min-w-40 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    />
                </div>
            </div>
            {helperText && <p className="text-xs text-muted-foreground">{helperText}</p>}
        </div>
    );
}

const toDateInputValue = (value?: string | null) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toISOString().slice(0, 10);
};

interface ProductHighlightFieldsProps<T extends IProductFormData | IProductUpdateData> {
    form: T;
    setForm: React.Dispatch<React.SetStateAction<T>>;
    prefix: "add" | "edit";
}

function ProductHighlightFields<T extends IProductFormData | IProductUpdateData>({
    form,
    setForm,
    prefix,
}: ProductHighlightFieldsProps<T>) {
    const isNewArrival = Boolean(form.is_new_arrival);

    return (
        <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
            <div>
                <h3 className="text-sm font-semibold">Homepage Sections</h3>
                <p className="text-xs text-muted-foreground">
                    Choose where this product should be promoted on the storefront homepage.
                </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-2 rounded-md border bg-background p-3">
                    <Checkbox
                        id={`${prefix}-featured`}
                        checked={Boolean(form.is_featured)}
                        onCheckedChange={(checked) => setForm(prev => ({ ...prev, is_featured: checked as boolean }))}
                    />
                    <Label htmlFor={`${prefix}-featured`} className="cursor-pointer">
                        Mark as Top Selling / Featured
                    </Label>
                </div>

                <div className="flex items-center gap-2 rounded-md border bg-background p-3">
                    <Checkbox
                        id={`${prefix}-new-arrival`}
                        checked={isNewArrival}
                        onCheckedChange={(checked) => setForm(prev => ({ ...prev, is_new_arrival: checked as boolean }))}
                    />
                    <Label htmlFor={`${prefix}-new-arrival`} className="cursor-pointer">
                        Mark as New Arrival
                    </Label>
                </div>
            </div>

            {isNewArrival && (
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor={`${prefix}-arrival-date`}>Arrival Date</Label>
                        <Input
                            id={`${prefix}-arrival-date`}
                            type="date"
                            value={form.arrival_date || ""}
                            onChange={(e) => setForm(prev => ({ ...prev, arrival_date: e.target.value }))}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`${prefix}-new-arrival-sort-order`}>New Arrival Sort Order</Label>
                        <Input
                            id={`${prefix}-new-arrival-sort-order`}
                            type="number"
                            value={form.new_arrival_sort_order ?? 0}
                            onChange={(e) => setForm(prev => ({ ...prev, new_arrival_sort_order: parseInt(e.target.value) || 0 }))}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`${prefix}-new-arrival-start`}>New Arrival Start Date</Label>
                        <Input
                            id={`${prefix}-new-arrival-start`}
                            type="date"
                            value={form.new_arrival_start || ""}
                            onChange={(e) => setForm(prev => ({ ...prev, new_arrival_start: e.target.value }))}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor={`${prefix}-new-arrival-end`}>New Arrival End Date</Label>
                        <Input
                            id={`${prefix}-new-arrival-end`}
                            type="date"
                            value={form.new_arrival_end || ""}
                            onChange={(e) => setForm(prev => ({ ...prev, new_arrival_end: e.target.value }))}
                        />
                    </div>
                    <p className="text-xs text-muted-foreground sm:col-span-2">
                        Leave dates empty to let the server default New Arrival visibility. Disabling New Arrival keeps these saved dates but hides the product from the section.
                    </p>
                </div>
            )}
        </div>
    );
}

function SpecificationFields({ value = [], onChange }: SpecificationFieldsProps) {
    const specification = value.length > 0 ? value : [{ key: "", value: "" }];

    const updateSpecification = (index: number, field: keyof IProductSpecification, fieldValue: string) => {
        onChange(specification.map((item, itemIndex) => (
            itemIndex === index ? { ...item, [field]: fieldValue } : item
        )));
    };

    const addSpecification = () => {
        onChange([...specification, { key: "", value: "" }]);
    };

    const removeSpecification = (index: number) => {
        const next = specification.filter((_, itemIndex) => itemIndex !== index);
        onChange(next.length > 0 ? next : []);
    };

    return (
        <div className="space-y-3 rounded-lg border bg-muted/20 p-4">
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <Label>Specification</Label>
                    <p className="text-xs text-muted-foreground">Add product facts like material, fit, color, and neckline.</p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={addSpecification} className="gap-2">
                    <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
                    Add Row
                </Button>
            </div>

            <div className="space-y-2">
                {specification.map((item, index) => (
                    <div key={index} className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_auto]">
                        <Input
                            placeholder="Material"
                            value={item.key}
                            onChange={(e) => updateSpecification(index, "key", e.target.value)}
                        />
                        <Input
                            placeholder="100% Combed Cotton (240 GSM)"
                            value={item.value}
                            onChange={(e) => updateSpecification(index, "value", e.target.value)}
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeSpecification(index)}
                            aria-label="Remove specification"
                        >
                            <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="size-4" />
                        </Button>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ProductTableSkeletonRow() {
    return (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-3">
                    <Skeleton className="size-12 rounded-md" />
                    <div className="min-w-0 flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                    </div>
                </div>
            </TableCell>
            <TableCell>
                <Skeleton className="h-6 w-16 rounded-full" />
            </TableCell>
            <TableCell>
                <Skeleton className="h-6 w-20 rounded-full" />
            </TableCell>
            <TableCell>
                <div className="space-y-2">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-3 w-12" />
                </div>
            </TableCell>
            <TableCell>
                <Skeleton className="h-4 w-14" />
            </TableCell>
            <TableCell className="text-center">
                <div className="flex justify-center">
                    <Skeleton className="size-9 rounded-md" />
                </div>
            </TableCell>
            <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                    <Skeleton className="size-8 rounded-md" />
                    <Skeleton className="size-8 rounded-md" />
                    <Skeleton className="size-8 rounded-md" />
                </div>
            </TableCell>
        </TableRow>
    );
}

type ProductStatTone = "blue" | "green" | "orange" | "red";

const PRODUCT_STAT_TONES: Record<ProductStatTone, {
    card: string;
    icon: string;
    line: string;
}> = {
    blue: {
        card: "border-blue-100 bg-[linear-gradient(135deg,#f8fbff_0%,#ffffff_48%,#f1f6ff_100%)]",
        icon: "border-blue-100 bg-blue-50 text-blue-600",
        line: "#2563eb",
    },
    green: {
        card: "border-green-100 bg-[linear-gradient(135deg,#f7fff9_0%,#ffffff_48%,#f1fbf4_100%)]",
        icon: "border-green-100 bg-green-50 text-green-600",
        line: "#16a34a",
    },
    orange: {
        card: "border-orange-100 bg-[linear-gradient(135deg,#fffaf4_0%,#ffffff_48%,#fff6e9_100%)]",
        icon: "border-orange-100 bg-orange-50 text-orange-500",
        line: "#f97316",
    },
    red: {
        card: "border-red-100 bg-[linear-gradient(135deg,#fff7f8_0%,#ffffff_48%,#fff3f5_100%)]",
        icon: "border-red-100 bg-red-50 text-rose-600",
        line: "#f43f5e",
    },
};

function ProductStatSparkline({ tone }: { tone: ProductStatTone }) {
    const pointsByTone: Record<ProductStatTone, string> = {
        blue: "2 34,18 18,32 24,46 29,60 12,76 10,90 2",
        green: "2 29,18 13,34 18,48 24,62 9,78 8,90 1",
        orange: "2 31,18 15,34 20,48 10,62 13,76 3,90 11",
        red: "2 31,18 18,34 10,48 16,62 4,78 8,90 1",
    };
    const endYByTone: Record<ProductStatTone, number> = {
        blue: 2,
        green: 1,
        orange: 11,
        red: 1,
    };

    return (
        <svg
            viewBox="0 0 92 36"
            className="absolute bottom-2.5 right-2.5 h-6 w-11 opacity-95 min-[360px]:w-12 min-[430px]:w-11"
            fill="none"
            aria-hidden="true"
        >
            <polyline
                points={pointsByTone[tone]}
                stroke={PRODUCT_STAT_TONES[tone].line}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle cx="90" cy={endYByTone[tone]} r="2" fill={PRODUCT_STAT_TONES[tone].line} />
        </svg>
    );
}

function ProductMobileStatCard({
    title,
    value,
    icon: Icon,
    tone,
    detail,
    trend,
    className,
}: {
    title: string;
    value: number | string;
    icon: ComponentType<{ className?: string }>;
    tone: ProductStatTone;
    detail: string;
    trend?: string;
    className?: string;
}) {
    const toneClass = PRODUCT_STAT_TONES[tone];

    return (
        <article className={cn("relative min-h-[5.45rem] overflow-hidden rounded-xl border p-2.5 shadow-[0_10px_30px_rgba(15,23,42,0.035)] md:min-h-0 md:bg-card", toneClass.card, className)}>
            <div className="flex min-w-0 items-start gap-2 min-[430px]:gap-1.5">
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl border min-[430px]:size-9", toneClass.icon)}>
                    <Icon className="size-5 min-[430px]:size-[1.125rem]" />
                </span>
                <div className="min-w-0 flex-1">
                    <p className="truncate whitespace-nowrap text-[12px] font-semibold leading-4 text-[#050b2f] min-[430px]:text-[11px]">{title}</p>
                    <p className="mt-0.5 text-2xl font-semibold leading-7 tracking-[-0.01em] text-[#050b2f] tabular-nums min-[430px]:text-[1.38rem] min-[430px]:leading-7">{value}</p>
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
            <ProductStatSparkline tone={tone} />
        </article>
    );
}

function ProductMobileSkeletonCard() {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-[0_10px_28px_rgba(15,23,42,0.045)]">
            <div className="flex gap-3">
                <Skeleton className="size-[4.7rem] rounded-lg" />
                <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-5 w-4/5" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-5 w-1/2" />
                </div>
            </div>
        </div>
    );
}

function ProductMobileCard({
    product,
    categoryName,
    stockCount,
    variantCount,
    statusLabel,
    statusClassName,
    onEdit,
    onView,
}: {
    product: IProduct;
    categoryName: string;
    stockCount: number;
    variantCount: number;
    statusLabel: string;
    statusClassName: string;
    onEdit: () => void;
    onView: () => void;
}) {
    const image = product.images?.[0];
    const variantLabel = `${variantCount} ${variantCount === 1 ? "variant" : "variants"}`;
    const categoryLine = [categoryName, product.tag?.[0]].filter(Boolean).join("  /  ");

    return (
        <article className="relative min-w-0 rounded-xl border border-slate-200 bg-white p-2 shadow-[0_10px_28px_rgba(15,23,42,0.045)] transition active:scale-[0.995]">
            <button
                type="button"
                onClick={onEdit}
                className="absolute right-3 top-4 z-10 inline-flex size-8 items-center justify-center rounded-lg text-[#050b2f] transition hover:bg-slate-100"
                aria-label={`More actions for ${product.name}`}
            >
                <MoreVertical className="size-5 stroke-[2.6]" />
            </button>

            <span className={cn("absolute right-10 top-[3.65rem] z-10 inline-flex h-5 shrink-0 items-center gap-1 rounded-md border px-1.5 text-[10px] font-semibold leading-none", statusClassName)}>
                <span className="size-1 rounded-full bg-current" />
                {statusLabel}
            </span>

            <button
                type="button"
                onClick={onView}
                className="flex w-full min-w-0 items-start gap-3 pr-8 text-left"
            >
                <span className="relative size-[4.5rem] shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    {image ? (
                        <Image
                            src={getImageUrl(image)}
                            alt={product.name}
                            fill
                            sizes="96px"
                            className="object-cover"
                        />
                    ) : (
                        <span className="flex h-full w-full items-center justify-center">
                            <HugeiconsIcon icon={Image01Icon} strokeWidth={2} className="size-7 text-slate-400" />
                        </span>
                    )}
                </span>

                <span className="min-w-0 flex-1 pt-0.5">
                    <span className="block truncate text-sm font-semibold leading-5 text-[#050b2f]">{product.name}</span>
                    <span className="mt-0.5 block truncate text-[13px] font-medium leading-5 text-[#53658f]">
                        SKU: {product.sku || product.slug}
                    </span>
                    <span className="block truncate text-[13px] font-medium leading-5 text-[#53658f]">
                        {categoryLine || "Uncategorized"}
                    </span>
                    <span className="mt-1.5 flex min-w-0 items-center pr-14">
                        <span className="truncate text-xs font-semibold leading-5 text-[#050b2f]">
                            Stock: {stockCount}
                            <span className="mx-2 text-[#53658f]" aria-hidden="true">&bull;</span>
                            {variantLabel}
                        </span>
                    </span>
                </span>
            </button>
        </article>
    );
}

// Main Products Page
export default function ProductsPage() {
    const router = useRouter()
    const [products, setProducts] = useState<IProduct[]>([]);
    const [categories, setCategories] = useState<ICategoryWithChildren[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalPages, setTotalPages] = useState(1);
    const [totalProducts, setTotalProducts] = useState(0);
    const [searchQuery, setSearchQuery] = useState("");
    const [stockFilter, setStockFilter] = useState<ProductStatus | "ALL" | "LOW_STOCK">("ALL");
    const [categoryFilter, setCategoryFilter] = useState("ALL");

    const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
    const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<IProduct | null>(null);
    const [formSubmitting, setFormSubmitting] = useState(false);
    const [addActiveTab, setAddActiveTab] = useState("basic");
    const [editActiveTab, setEditActiveTab] = useState("basic");

    // Image files state
    const [addImages, setAddImages] = useState<File[]>([]);
    const [addMetaImage, setAddMetaImage] = useState<File | null>(null);
    const [editImages, setEditImages] = useState<File[]>([]);
    const [editMetaImage, setEditMetaImage] = useState<File | null>(null);
    const [existingImages, setExistingImages] = useState<string[]>([]);
    const [existingMetaImage, setExistingMetaImage] = useState<string>("");

    // Form states
    const [addForm, setAddForm] = useState<IProductFormData>({
        name: "",
        slug: "",
        description: "",
        type: "SIMPLE",
        status: "DRAFT",
        category: "",
        specification: [],
        cost_price: 0,
        price: 0,
        compare_at_price: undefined,
        sku: "",
        stock_quantity: 0,
        variants: [],
        low_stock_threshold: 10,
        is_featured: false,
        is_new_arrival: false,
        new_arrival_start: "",
        new_arrival_end: "",
        new_arrival_sort_order: 0,
        arrival_date: "",
        meta_title: "",
        meta_description: "",
        meta_keywords: [],
        tag: [],
    });

    const [editForm, setEditForm] = useState<IProductUpdateData>({
        name: "",
        slug: "",
        description: "",
        type: "SIMPLE",
        status: "DRAFT",
        category: "",
        specification: [],
        cost_price: 0,
        price: 0,
        compare_at_price: undefined,
        sku: "",
        stock_quantity: 0,
        variants: [],
        low_stock_threshold: 10,
        is_featured: false,
        is_new_arrival: false,
        new_arrival_start: "",
        new_arrival_end: "",
        new_arrival_sort_order: 0,
        arrival_date: "",
        meta_title: "",
        meta_description: "",
        meta_keywords: [],
        tag: [],
    });

    const loadCategories = useCallback(async () => {
        try {
            const categoriesData = await fetchCategories();
            setCategories(categoriesData);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load categories");
        }
    }, []);

    const loadProducts = useCallback(async () => {
        try {
            setLoading(true);
            const response = await fetchProducts({
                page: currentPage,
                limit: pageSize,
                searchTerm: searchQuery.trim() || undefined,
                status: stockFilter === "LOW_STOCK" || stockFilter === "ALL" ? undefined : stockFilter,
                category: categoryFilter === "ALL" ? undefined : categoryFilter,
            });

            const resolvedTotalPages = Math.max(response.meta.totalPage || 1, 1);
            if (currentPage > resolvedTotalPages) {
                setCurrentPage(resolvedTotalPages);
                return;
            }

            setProducts(response.data);
            setTotalPages(resolvedTotalPages);
            setTotalProducts(response.meta.total);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load products");
        } finally {
            setLoading(false);
        }
    }, [currentPage, pageSize, searchQuery, stockFilter, categoryFilter]);

    useEffect(() => {
        loadCategories();
    }, [loadCategories]);

    useEffect(() => {
        loadProducts();
    }, [loadProducts]);

    useEffect(() => {
        const handleProductsSearch = (event: Event) => {
            const value = (event as CustomEvent<string>).detail || "";
            setSearchQuery(value);
            setCurrentPage(1);
        };

        const handleProductsAdd = () => {
            resetAddForm();
            setIsAddSheetOpen(true);
        };

        window.addEventListener("products-search-change", handleProductsSearch as EventListener);
        window.addEventListener("products-add-request", handleProductsAdd);

        return () => {
            window.removeEventListener("products-search-change", handleProductsSearch as EventListener);
            window.removeEventListener("products-add-request", handleProductsAdd);
        };
    }, []);

    // Generate slug from name
    const generateSlug = (name: string) => {
        return name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");
    };

    // Handle add product
    const handleAddProduct = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!addForm.name.trim() || !addForm.slug.trim() || !addForm.description.trim() || !addForm.category) {
            toast.error("Please fill in all required fields");
            return;
        }

        if (addForm.type === "SIMPLE" && (!addForm.price || addForm.price <= 0)) {
            toast.error("Simple products require a valid price");
            return;
        }

        if (addForm.type === "VARIABLE" && (!addForm.variants || addForm.variants.length === 0)) {
            toast.error("Variable products require at least one variant");
            return;
        }

        try {
            setFormSubmitting(true);
            await createProduct(addForm, {
                images: addImages,
                meta_image: addMetaImage
            });
            toast.success("Product created successfully");
            setIsAddSheetOpen(false);
            resetAddForm();
            await loadProducts();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to create product");
        } finally {
            setFormSubmitting(false);
        }
    };

    // Handle edit product
    const handleEditProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProduct) return;

        if (!editForm.name?.trim() || !editForm.description?.trim()) {
            toast.error("Please fill in all required fields");
            return;
        }

        try {
            setFormSubmitting(true);
            const removedImages = (selectedProduct.images || []).filter((image) => !existingImages.includes(image));
            await updateProduct(
                selectedProduct._id,
                editForm,
                {
                    images: editImages,
                    meta_image: editMetaImage,
                },
                {
                    existing_images: existingImages,
                    removed_images: removedImages,
                }
            );
            toast.success("Product updated successfully");
            setIsEditSheetOpen(false);
            resetEditForm();
            await loadProducts();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to update product");
        } finally {
            setFormSubmitting(false);
        }
    };

    // Handle delete product
    const handleDeleteProduct = async () => {
        if (!selectedProduct) return;

        try {
            setFormSubmitting(true);
            await deleteProduct(selectedProduct._id);
            toast.success("Product deleted successfully");
            setIsDeleteDialogOpen(false);
            setSelectedProduct(null);
            await loadProducts();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to delete product");
        } finally {
            setFormSubmitting(false);
        }
    };

    const resetAddForm = () => {
        setAddForm({
            name: "",
            slug: "",
            description: "",
            type: "SIMPLE",
            status: "DRAFT",
            category: "",
            specification: [],
            cost_price: 0,
            price: 0,
            compare_at_price: undefined,
            sku: "",
            stock_quantity: 0,
            variants: [],
            low_stock_threshold: 10,
            is_featured: false,
            is_new_arrival: false,
            new_arrival_start: "",
            new_arrival_end: "",
            new_arrival_sort_order: 0,
            arrival_date: "",
            meta_title: "",
            meta_description: "",
            meta_keywords: [],
            tag: [],
        });
        setAddImages([]);
        setAddMetaImage(null);
        setAddActiveTab("basic");
    };

    const resetEditForm = () => {
        setEditForm({
            name: "",
            slug: "",
            description: "",
            type: "SIMPLE",
            status: "DRAFT",
            category: "",
            specification: [],
            cost_price: 0,
            price: 0,
            compare_at_price: undefined,
            sku: "",
            stock_quantity: 0,
            variants: [],
            low_stock_threshold: 10,
            is_featured: false,
            is_new_arrival: false,
            new_arrival_start: "",
            new_arrival_end: "",
            new_arrival_sort_order: 0,
            arrival_date: "",
            meta_title: "",
            meta_description: "",
            meta_keywords: [],
            tag: [],
        });
        setEditImages([]);
        setEditMetaImage(null);
        setExistingImages([]);
        setExistingMetaImage("");
        setEditActiveTab("basic");
    };

    const openEditSheet = (product: IProduct) => {
        setSelectedProduct(product);
        setEditForm({
            name: product.name,
            slug: product.slug,
            description: product.description,
            type: product.type,
            status: product.status,
            category: typeof product.category === 'string' ? product.category : product.category._id,
            specification: product.specification || [],
            cost_price: product.cost_price,
            price: product.price,
            compare_at_price: product.compare_at_price,
            sku: product.sku,
            stock_quantity: product.stock_quantity,
            variants: product.variants?.map(v => ({
                sku: v.sku,
                cost_price: v.cost_price,
                price: v.price,
                compare_at_price: v.compare_at_price,
                stock_quantity: v.stock_quantity,
                variant: v.variant,
                is_active: v.is_active
            })) || [],
            low_stock_threshold: product.low_stock_threshold,
            is_featured: product.is_featured,
            is_new_arrival: product.is_new_arrival || false,
            new_arrival_start: toDateInputValue(product.new_arrival_start),
            new_arrival_end: toDateInputValue(product.new_arrival_end),
            new_arrival_sort_order: product.new_arrival_sort_order || 0,
            arrival_date: toDateInputValue(product.arrival_date),
            meta_title: product.meta_title,
            meta_description: product.meta_description,
            meta_keywords: product.meta_keywords || [],
            tag: product.tag || [],
        });
        setExistingImages(product.images || []);
        setExistingMetaImage(product.meta_image || "");
        setIsEditSheetOpen(true);
    };

    const openDeleteDialog = (product: IProduct) => {
        setSelectedProduct(product);
        setIsDeleteDialogOpen(true);
    };

    const getCategoryName = (category: string | { _id: string; name: string }) => {
        return typeof category === 'string' ? 'Unknown' : category.name;
    };

    const categoryOptions = flattenCategoryTree(categories);

    const getStockCount = (product: IProduct) => {
        return product.type === "SIMPLE"
            ? product.stock_quantity || 0
            : product.variants?.reduce((acc, variant) => acc + (variant.stock_quantity || 0), 0) || 0;
    };

    const isProductLowStock = (product: IProduct) => {
        const stockCount = getStockCount(product);
        return stockCount > 0 && stockCount <= (product.low_stock_threshold || 10);
    };

    const isProductOutOfStock = (product: IProduct) => {
        return product.status === "OUT_OF_STOCK" || getStockCount(product) === 0;
    };

    const getVariantCount = (product: IProduct) => {
        return product.type === "VARIABLE" ? product.variants?.length || 0 : 1;
    };

    const formatPrice = (product: IProduct) => {
        if (product.type === "VARIABLE") {
            return `${product.variants?.length || 0} variants`;
        }

        return `BDT ${new Intl.NumberFormat("en-US", {
            maximumFractionDigits: 0,
        }).format(product.price || 0)}`;
    };

    const formatUpdatedAt = (value?: string) => {
        if (!value) return "Not updated";

        return new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        }).format(new Date(value));
    };

    const getProductStatusLabel = (product: IProduct) => {
        if (isProductOutOfStock(product)) return "Out of Stock";
        if (isProductLowStock(product)) return "Low Stock";
        if (product.status === "ACTIVE") return "Active";
        return product.status.replace("_", " ");
    };

    const getProductStatusClassName = (product: IProduct) => {
        if (isProductOutOfStock(product)) {
            return "border-red-100 bg-red-50 text-red-600";
        }

        if (isProductLowStock(product)) {
            return "border-orange-100 bg-orange-50 text-orange-600";
        }

        if (product.status === "ACTIVE") {
            return "border-green-100 bg-green-50 text-green-600";
        }

        return "border-slate-200 bg-slate-50 text-slate-600";
    };

    const visibleProducts = stockFilter === "LOW_STOCK"
        ? products.filter(isProductLowStock)
        : products;

    const activeProductsCount = products.filter((product) => product.status === "ACTIVE" && !isProductOutOfStock(product)).length;
    const lowStockProductsCount = products.filter(isProductLowStock).length;
    const outOfStockProductsCount = products.filter(isProductOutOfStock).length;
    const selectedCategoryName = categoryFilter === "ALL"
        ? "All Categories"
        : categoryOptions.find((category) => category._id === categoryFilter)?.name || "All Categories";
    const getTotalShare = (value: number) => `${totalProducts > 0 ? ((value / totalProducts) * 100).toFixed(1) : "0.0"}% of total`;
    const pageStart = totalProducts > 0 ? (currentPage - 1) * pageSize + 1 : 0;
    const pageEnd = Math.min(currentPage * pageSize, totalProducts);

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
            <DashboardPage className="@container/main bg-white px-3 pb-5 pt-2 min-[360px]:px-4 min-[360px]:pb-5 md:bg-transparent md:px-6 md:py-6">
                    <DashboardPageHeader
                        title="Products"
                        description="Manage catalog content, pricing, inventory, and storefront product visibility."
                        icon={PackageIcon}
                        className="hidden md:flex"
                        actions={
                        <Sheet
                            open={isAddSheetOpen}
                            onOpenChange={(open) => {
                                setIsAddSheetOpen(open);
                                if (!open) resetAddForm();
                            }}
                        >
                            <SheetTrigger asChild>
                                <Button className="w-full gap-2 sm:w-auto" onClick={() => resetAddForm()}>
                                    <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
                                    Add Product
                                </Button>
                            </SheetTrigger>
                            <SheetContent className="w-full max-w-4xl! overflow-y-auto">{/* ! is intentional — overrides SheetContent max-width */}
                                <form onSubmit={handleAddProduct}>
                                    <SheetHeader className="pb-4">
                                        <SheetTitle className="flex items-center gap-2">
                                            <HugeiconsIcon icon={PackageIcon} strokeWidth={2} className="size-5" />
                                            Add New Product
                                        </SheetTitle>
                                        <SheetDescription>
                                            Create a new product for your store
                                        </SheetDescription>
                                    </SheetHeader>

                                    <Tabs value={addActiveTab} onValueChange={setAddActiveTab} className="w-full">
                                        <TabsList className="dashboard-tabs-list">
                                            <TabsTrigger value="basic" className="dashboard-tabs-trigger">Basic Info</TabsTrigger>
                                            <TabsTrigger value="pricing" className="dashboard-tabs-trigger">Pricing</TabsTrigger>
                                            <TabsTrigger value="media" className="dashboard-tabs-trigger">Media</TabsTrigger>
                                            <TabsTrigger value="seo" className="dashboard-tabs-trigger">SEO</TabsTrigger>
                                        </TabsList>

                                        <TabsContent value="basic" className="space-y-6 py-4">
                                            <div>
                                                <h4 className="text-sm font-medium text-muted-foreground">Identity</h4>
                                                <Separator className="my-3" />
                                                <div className="grid gap-4 sm:grid-cols-2">
                                                    <div className="space-y-2 sm:col-span-2">
                                                        <Label htmlFor="add-name">Product Name *</Label>
                                                        <Input
                                                            id="add-name"
                                                            placeholder="Enter product name"
                                                            value={addForm.name}
                                                            onChange={(e) => {
                                                                const name = e.target.value;
                                                                setAddForm(prev => ({
                                                                    ...prev,
                                                                    name,
                                                                    slug: generateSlug(name)
                                                                }));
                                                            }}
                                                            required
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label htmlFor="add-slug">Slug *</Label>
                                                        <Input
                                                            id="add-slug"
                                                            placeholder="product-slug"
                                                            value={addForm.slug}
                                                            onChange={(e) => setAddForm(prev => ({ ...prev, slug: e.target.value }))}
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            <div>
                                                <h4 className="text-sm font-medium text-muted-foreground">Organization</h4>
                                                <Separator className="my-3" />
                                                <div className="grid gap-4 sm:grid-cols-2">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="add-category">Category *</Label>
                                                        <Select
                                                            value={addForm.category}
                                                            onValueChange={(value: string | null) => setAddForm(prev => ({ ...prev, category: value ?? "" }))}
                                                        >
                                                            <SelectTrigger id="add-category">
                                                                <SelectValue placeholder="Select category" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectGroup>
                                                                    {categoryOptions.map(cat => (
                                                                        <SelectItem key={cat._id} value={cat._id}>
                                                                            {`${"  ".repeat(cat.level)}${cat.level > 0 ? "- " : ""}${cat.name}`}
                                                                        </SelectItem>
                                                                    ))}
                                                                </SelectGroup>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label htmlFor="add-type">Product Type *</Label>
                                                        <Select
                                                            value={addForm.type}
                                                            onValueChange={(value: ProductType | null) => value && setAddForm(prev => ({ ...prev, type: value }))}
                                                        >
                                                            <SelectTrigger id="add-type">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectGroup>
                                                                    <SelectItem value="SIMPLE">Simple Product</SelectItem>
                                                                    <SelectItem value="VARIABLE">Variable Product</SelectItem>
                                                                </SelectGroup>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label htmlFor="add-status">Status *</Label>
                                                        <Select
                                                            value={addForm.status}
                                                            onValueChange={(value: ProductStatus | null) => value && setAddForm(prev => ({ ...prev, status: value }))}
                                                        >
                                                            <SelectTrigger id="add-status">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectGroup>
                                                                    <SelectItem value="DRAFT">Draft</SelectItem>
                                                                    <SelectItem value="ACTIVE">Active</SelectItem>
                                                                    <SelectItem value="OUT_OF_STOCK">Out of Stock</SelectItem>
                                                                    <SelectItem value="DISCONTINUED">Discontinued</SelectItem>
                                                                </SelectGroup>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                </div>
                                            </div>

                                            <div>
                                                <h4 className="text-sm font-medium text-muted-foreground">Description</h4>
                                                <Separator className="my-3" />
                                                <div className="space-y-2">
                                                    <Label htmlFor="add-description">Description *</Label>
                                                    <Textarea
                                                        id="add-description"
                                                        placeholder="Enter product description"
                                                        value={addForm.description}
                                                        onChange={(e) => setAddForm(prev => ({ ...prev, description: e.target.value }))}
                                                        required
                                                        rows={4}
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <h4 className="text-sm font-medium text-muted-foreground">Additional</h4>
                                                <Separator className="my-3" />
                                                <div className="space-y-6">
                                                    <KeywordInput
                                                        id="add-product-tags"
                                                        label="Product Search Tags"
                                                        value={addForm.tag || []}
                                                        onChange={(tag) => setAddForm(prev => ({ ...prev, tag }))}
                                                        placeholder="panjabi, cotton, eid wear"
                                                        helperText="Used for product search, filters, and discovery keywords."
                                                    />

                                                    <SpecificationFields
                                                        value={addForm.specification}
                                                        onChange={(specification) => setAddForm(prev => ({ ...prev, specification }))}
                                                    />

                                                    <ProductHighlightFields
                                                        form={addForm}
                                                        setForm={setAddForm}
                                                        prefix="add"
                                                    />
                                                </div>
                                            </div>
                                        </TabsContent>

                                        <TabsContent value="pricing" className="space-y-6 py-4">
                                            <div>
                                                <h4 className="text-sm font-medium text-muted-foreground">Pricing</h4>
                                                <Separator className="my-3" />
                                            </div>
                                            {addForm.type === "SIMPLE" ? (
                                                <div className="grid gap-4 sm:grid-cols-2">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="add-cost-price">Cost Price *</Label>
                                                        <Input
                                                            id="add-cost-price"
                                                            type="number"
                                                            step="0.01"
                                                            placeholder="0.00"
                                                            value={addForm.cost_price || ""}
                                                            onChange={(e) => setAddForm(prev => ({ ...prev, cost_price: parseFloat(e.target.value) || 0 }))}
                                                            required
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="add-price">Selling Price *</Label>
                                                        <Input
                                                            id="add-price"
                                                            type="number"
                                                            step="0.01"
                                                            placeholder="0.00"
                                                            value={addForm.price || ""}
                                                            onChange={(e) => setAddForm(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                                                            required
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="add-compare-price">Compare at Price</Label>
                                                        <Input
                                                            id="add-compare-price"
                                                            type="number"
                                                            step="0.01"
                                                            placeholder="Original price (optional)"
                                                            value={addForm.compare_at_price || ""}
                                                            onChange={(e) => setAddForm(prev => ({ ...prev, compare_at_price: e.target.value ? parseFloat(e.target.value) : undefined }))}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="add-sku">SKU</Label>
                                                        <Input
                                                            id="add-sku"
                                                            placeholder="SKU-001"
                                                            value={addForm.sku || ""}
                                                            onChange={(e) => setAddForm(prev => ({ ...prev, sku: e.target.value }))}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="add-stock">Stock Quantity</Label>
                                                        <Input
                                                            id="add-stock"
                                                            type="number"
                                                            placeholder="0"
                                                            value={addForm.stock_quantity || ""}
                                                            onChange={(e) => setAddForm(prev => ({ ...prev, stock_quantity: parseInt(e.target.value) || 0 }))}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="add-low-stock">Low Stock Threshold</Label>
                                                        <Input
                                                            id="add-low-stock"
                                                            type="number"
                                                            placeholder="10"
                                                            value={addForm.low_stock_threshold || ""}
                                                            onChange={(e) => setAddForm(prev => ({ ...prev, low_stock_threshold: parseInt(e.target.value) || 10 }))}
                                                        />
                                                    </div>
                                                </div>
                                            ) : (
                                                <VariantForm
                                                    variants={addForm.variants || []}
                                                    onChange={(variants) => setAddForm(prev => ({ ...prev, variants }))}
                                                />
                                            )}
                                        </TabsContent>

                                        <TabsContent value="media" className="space-y-6 py-4">
                                            <ImageUploadPreview
                                                files={addImages}
                                                onFileSelect={(files) => {
                                                    setAddImages(prev => [...prev, ...files].slice(0, 10));
                                                }}
                                                onRemoveFile={(index) => setAddImages(prev => prev.filter((_, i) => i !== index))}
                                                maxFiles={10}
                                                label="Product Images"
                                                helperText="Upload up to 10 images, up to 5 MB each. First image will be used as primary."
                                            />
                                        </TabsContent>

                                        <TabsContent value="seo" className="space-y-6 py-4">
                                            <div>
                                                <h4 className="text-sm font-medium text-muted-foreground">Meta Information</h4>
                                                <Separator className="my-3" />
                                                <div className="space-y-4">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="add-meta-title">Meta Title</Label>
                                                        <Input
                                                            id="add-meta-title"
                                                            placeholder="SEO title (optional)"
                                                            value={addForm.meta_title || ""}
                                                            onChange={(e) => setAddForm(prev => ({ ...prev, meta_title: e.target.value }))}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="add-meta-description">Meta Description</Label>
                                                        <Textarea
                                                            id="add-meta-description"
                                                            placeholder="SEO description (optional)"
                                                            value={addForm.meta_description || ""}
                                                            onChange={(e) => setAddForm(prev => ({ ...prev, meta_description: e.target.value }))}
                                                            rows={3}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-medium text-muted-foreground">Meta Media</h4>
                                                <Separator className="my-3" />
                                                <div className="space-y-4">
                                                    <KeywordInput
                                                        id="add-meta-keywords"
                                                        label="Meta Keywords"
                                                        value={addForm.meta_keywords || []}
                                                        onChange={(metaKeywords) => setAddForm(prev => ({ ...prev, meta_keywords: metaKeywords }))}
                                                        placeholder="Type a keyword and press Enter"
                                                        helperText="Use Enter or comma. Pasted comma-separated text is split automatically."
                                                    />
                                                    <SingleImageUpload
                                                        file={addMetaImage}
                                                        onFileSelect={setAddMetaImage}
                                                        label="Meta Image"
                                                        helperText="Recommended: 1200x630px for social sharing"
                                                    />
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
                                            Create Product
                                        </Button>
                                    </SheetFooter>
                                </form>
                            </SheetContent>
                        </Sheet>
                        }
                    />

                    <section className="grid min-w-0 grid-cols-2 gap-3 min-[430px]:grid-cols-6 md:hidden">
                        <ProductMobileStatCard
                            title="Total Products"
                            value={totalProducts}
                            icon={Box}
                            tone="blue"
                            trend="12.5%"
                            detail="vs last 7 days"
                            className="min-[430px]:col-span-3"
                        />
                        <ProductMobileStatCard
                            title="Active Products"
                            value={activeProductsCount}
                            icon={CheckCircle2}
                            tone="green"
                            detail={getTotalShare(activeProductsCount)}
                            className="min-[430px]:col-span-3"
                        />
                        <ProductMobileStatCard
                            title="Low Stock"
                            value={lowStockProductsCount}
                            icon={AlertTriangle}
                            tone="orange"
                            detail={getTotalShare(lowStockProductsCount)}
                            className="min-[430px]:col-span-3"
                        />
                        <ProductMobileStatCard
                            title="Out of Stock"
                            value={outOfStockProductsCount}
                            icon={XCircle}
                            tone="red"
                            detail={getTotalShare(outOfStockProductsCount)}
                            className="min-[430px]:col-span-3"
                        />
                    </section>

                    <div className="hidden min-w-0 grid-cols-4 gap-4 md:grid">
                        <div className="min-w-0 rounded-xl border bg-card p-5 shadow-xs">
                            <div className="flex min-w-0 items-center gap-2.5">
                                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                                    <Box className="size-6" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold leading-4 text-foreground">Total Products</p>
                                    <p className="mt-0.5 truncate text-2xl font-semibold leading-7 text-foreground tabular-nums">{totalProducts}</p>
                                    <p className="mt-1 hidden truncate text-xs text-muted-foreground sm:block">All products in catalog</p>
                                </div>
                            </div>
                        </div>
                        <div className="min-w-0 rounded-xl border bg-card p-5 shadow-xs">
                            <div className="flex min-w-0 items-center gap-2.5">
                                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
                                    <CheckCircle2 className="size-6" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold leading-4 text-foreground">Active Products</p>
                                    <p className="mt-0.5 truncate text-2xl font-semibold leading-7 text-foreground tabular-nums">{activeProductsCount}</p>
                                    <p className="mt-1 hidden truncate text-xs text-muted-foreground sm:block">Active and visible products</p>
                                </div>
                            </div>
                        </div>
                        <div className="min-w-0 rounded-xl border bg-card p-5 shadow-xs">
                            <div className="flex min-w-0 items-center gap-2.5">
                                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-500">
                                    <AlertTriangle className="size-6" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold leading-4 text-foreground">Low Stock</p>
                                    <p className="mt-0.5 truncate text-2xl font-semibold leading-7 text-foreground tabular-nums">{lowStockProductsCount}</p>
                                    <p className="mt-1 hidden truncate text-xs text-muted-foreground sm:block">Products running low</p>
                                </div>
                            </div>
                        </div>
                        <div className="min-w-0 rounded-xl border bg-card p-5 shadow-xs">
                            <div className="flex min-w-0 items-center gap-2.5">
                                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                                    <XCircle className="size-6" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold leading-4 text-foreground">Out of Stock</p>
                                    <p className="mt-0.5 truncate text-2xl font-semibold leading-7 text-foreground tabular-nums">{outOfStockProductsCount}</p>
                                    <p className="mt-1 hidden truncate text-xs text-muted-foreground sm:block">Products out of stock</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <section className="space-y-4 md:hidden">
                        <div className="grid grid-cols-[minmax(0,1fr)_3rem] gap-3">
                            <label className="flex h-12 min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 text-[#53658f] shadow-[0_10px_28px_rgba(15,23,42,0.045)]">
                                <Search className="size-5 shrink-0 stroke-[2.1]" />
                                <input
                                    value={searchQuery}
                                    onChange={(event) => {
                                        setSearchQuery(event.target.value);
                                        setCurrentPage(1);
                                    }}
                                    placeholder="Search products by name, SKU, category..."
                                    className="min-w-0 flex-1 bg-transparent text-sm font-medium text-[#050b2f] outline-none placeholder:text-[#7180a6]"
                                />
                            </label>
                            <button
                                type="button"
                                onClick={() => {
                                    resetAddForm();
                                    setIsAddSheetOpen(true);
                                }}
                                className="flex size-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#050b2f] shadow-[0_10px_28px_rgba(15,23,42,0.045)]"
                                aria-label="Add product"
                            >
                                <Plus className="size-5 stroke-[2.1]" />
                            </button>
                        </div>

                        <div className="no-scrollbar flex min-w-0 gap-1.5 overflow-x-auto pb-1 min-[430px]:gap-2">
                            {([
                                { value: "ALL", label: "All Products", icon: Box, tone: "blue" },
                                { value: "ACTIVE", label: "Active", icon: CheckCircle2, tone: "green" },
                                { value: "LOW_STOCK", label: "Low Stock", icon: AlertTriangle, tone: "orange" },
                                { value: "OUT_OF_STOCK", label: "Out of Stock", icon: XCircle, tone: "red" },
                            ] as const).map((tab) => {
                                const active = stockFilter === tab.value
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
                                            setStockFilter(tab.value as ProductStatus | "ALL" | "LOW_STOCK");
                                            setCurrentPage(1);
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

                        <div className="grid min-w-0 grid-cols-2 gap-3">
                            <Select value={categoryFilter} onValueChange={(value) => {
                                setCategoryFilter(value || "ALL");
                                setCurrentPage(1);
                            }}>
                                <SelectTrigger className="h-10 min-w-0 rounded-xl border-slate-200 bg-white px-4 text-sm font-medium text-[#050b2f] shadow-[0_8px_22px_rgba(15,23,42,0.035)]">
                                    <SelectValue placeholder={selectedCategoryName} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">All Categories</SelectItem>
                                    {categoryOptions.map((category) => (
                                        <SelectItem key={category._id} value={category._id}>
                                            {`${"  ".repeat(category.level)}${category.level > 0 ? "- " : ""}${category.name}`}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select value={stockFilter} onValueChange={(value) => {
                                setStockFilter(value as ProductStatus | "ALL" | "LOW_STOCK");
                                setCurrentPage(1);
                            }}>
                                <SelectTrigger className="h-10 min-w-0 rounded-xl border-slate-200 bg-white px-4 text-sm font-medium text-[#050b2f] shadow-[0_8px_22px_rgba(15,23,42,0.035)]">
                                    <SelectValue placeholder="All Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">All Status</SelectItem>
                                    <SelectItem value="ACTIVE">Active</SelectItem>
                                    <SelectItem value="LOW_STOCK">Low Stock</SelectItem>
                                    <SelectItem value="OUT_OF_STOCK">Out of Stock</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </section>

                    <div className="hidden min-w-0 flex-col gap-3 md:flex md:flex-row md:items-center md:justify-between">
                        <div className="no-scrollbar flex min-w-0 gap-2 overflow-x-auto pb-1">
                            {[
                                ["ALL", "All Products"],
                                ["ACTIVE", "Active"],
                                ["LOW_STOCK", "Low Stock"],
                                ["OUT_OF_STOCK", "Out of Stock"],
                            ].map(([value, label]) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => {
                                        setStockFilter(value as ProductStatus | "ALL" | "LOW_STOCK");
                                        setCurrentPage(1);
                                    }}
                                    className={cn(
                                        "h-9 shrink-0 rounded-full border px-4 text-sm font-semibold shadow-xs transition-colors",
                                        stockFilter === value
                                            ? "border-slate-950 bg-slate-950 text-white"
                                            : "border-border bg-background text-foreground hover:bg-muted/70"
                                    )}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                        <div className="grid min-w-0 grid-cols-2 gap-2 md:w-[440px]">
                            <Select value={categoryFilter} onValueChange={(value) => {
                                setCategoryFilter(value || "ALL");
                                setCurrentPage(1);
                            }}>
                                <SelectTrigger className="h-11 min-w-0 rounded-md border-border bg-background px-4 text-sm shadow-xs">
                                    <SelectValue placeholder={selectedCategoryName} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">All Categories</SelectItem>
                                    {categoryOptions.map((category) => (
                                        <SelectItem key={category._id} value={category._id}>
                                            {`${"  ".repeat(category.level)}${category.level > 0 ? "- " : ""}${category.name}`}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select value={stockFilter} onValueChange={(value) => {
                                setStockFilter(value as ProductStatus | "ALL" | "LOW_STOCK");
                                setCurrentPage(1);
                            }}>
                                <SelectTrigger className="h-11 min-w-0 rounded-md border-border bg-background px-4 text-sm shadow-xs">
                                    <SelectValue placeholder="All Stock" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">All Stock</SelectItem>
                                    <SelectItem value="ACTIVE">Active</SelectItem>
                                    <SelectItem value="LOW_STOCK">Low Stock</SelectItem>
                                    <SelectItem value="OUT_OF_STOCK">Out of Stock</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="min-w-0 overflow-visible rounded-none border-0 bg-transparent shadow-none md:overflow-hidden md:rounded-xl md:border md:bg-card md:shadow-xs">
                        <div className="hidden items-center gap-3 border-b px-5 py-4 md:flex">
                            <span className="flex size-8 items-center justify-center text-slate-900">
                                <Box className="size-5" />
                            </span>
                            <div>
                                <h2 className="text-lg font-semibold leading-6 text-foreground">All Products</h2>
                                <p className="text-sm leading-5 text-muted-foreground">Manage your catalog and stock</p>
                            </div>
                        </div>

                        <div className="grid min-w-0 gap-2 md:hidden">
                            {loading ? (
                                <div className="grid gap-2">
                                    {Array.from({ length: 5 }).map((_, index) => (
                                        <ProductMobileSkeletonCard key={index} />
                                    ))}
                                </div>
                            ) : visibleProducts.length === 0 ? (
                                <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center">
                                    <Box className="size-12 text-slate-300" />
                                    <p className="text-sm font-medium text-slate-500">No products found</p>
                                    <Button variant="outline" onClick={() => setIsAddSheetOpen(true)} className="h-10 gap-2 text-sm">
                                        <Plus className="size-4" />
                                        Add Your First Product
                                    </Button>
                                </div>
                            ) : (
                                visibleProducts.map((product) => {
                                    const stockCount = getStockCount(product);
                                    return (
                                        <ProductMobileCard
                                            key={product._id}
                                            product={product}
                                            categoryName={getCategoryName(product.category)}
                                            stockCount={stockCount}
                                            variantCount={getVariantCount(product)}
                                            statusLabel={getProductStatusLabel(product)}
                                            statusClassName={getProductStatusClassName(product)}
                                            onEdit={() => openEditSheet(product)}
                                            onView={() => router.push(`/dashboard/products/${product._id}`)}
                                        />
                                    );
                                })
                            )}
                        </div>

                        <div className="hidden md:block">
                            <Table>
                                <TableHeader>
                                    <TableRow className="h-12 bg-muted/30 hover:bg-muted/30">
                                        <TableHead className="w-[36%] px-5 text-xs font-semibold text-slate-700">Product</TableHead>
                                        <TableHead className="text-xs font-semibold text-slate-700">Category</TableHead>
                                        <TableHead className="text-xs font-semibold text-slate-700">Price</TableHead>
                                        <TableHead className="text-xs font-semibold text-slate-700">Stock</TableHead>
                                        <TableHead className="text-xs font-semibold text-slate-700">Status</TableHead>
                                        <TableHead className="text-xs font-semibold text-slate-700">Updated</TableHead>
                                        <TableHead className="pr-5 text-right text-xs font-semibold text-slate-700">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {loading ? (
                                        Array.from({ length: 6 }).map((_, index) => (
                                            <ProductTableSkeletonRow key={index} />
                                        ))
                                    ) : visibleProducts.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="h-96">
                                                <div className="flex flex-col items-center justify-center gap-3">
                                                    <Box className="size-12 text-muted-foreground/50" />
                                                    <p className="text-muted-foreground">No products found</p>
                                                    <Button variant="outline" onClick={() => setIsAddSheetOpen(true)} className="gap-2">
                                                        <Plus className="size-4" />
                                                        Add Your First Product
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        visibleProducts.map((product) => {
                                            const stockCount = getStockCount(product);
                                            return (
                                                <TableRow key={product._id} className="h-[72px] hover:bg-muted/20">
                                                    <TableCell className="px-5">
                                                        <div className="flex min-w-0 items-center gap-3">
                                                            <div className="relative size-11 shrink-0 overflow-hidden rounded-md border bg-muted">
                                                                {product.images && product.images.length > 0 ? (
                                                                    <Image
                                                                        src={getImageUrl(product.images[0])}
                                                                        alt={product.name}
                                                                        fill
                                                                        sizes="44px"
                                                                        className="object-cover"
                                                                    />
                                                                ) : (
                                                                    <div className="flex h-full w-full items-center justify-center">
                                                                        <HugeiconsIcon icon={Image01Icon} strokeWidth={2} className="size-5 text-muted-foreground" />
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <div className="truncate text-sm font-semibold text-foreground">{product.name}</div>
                                                                <div className="mt-1 truncate text-xs text-muted-foreground">SKU: {product.sku || product.slug}</div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-sm text-slate-700">{getCategoryName(product.category)}</TableCell>
                                                    <TableCell className="text-sm font-medium text-foreground">{formatPrice(product)}</TableCell>
                                                    <TableCell className="text-sm text-slate-700">{stockCount}</TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline" className={cn("h-7 rounded-md px-2.5 text-xs font-semibold", getProductStatusClassName(product))}>
                                                            <span className="size-1.5 rounded-full bg-current" />
                                                            {getProductStatusLabel(product)}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-sm text-slate-600">{formatUpdatedAt(product.updated_at)}</TableCell>
                                                    <TableCell className="pr-5 text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <Button variant="outline" size="icon" onClick={() => router.push(`/dashboard/products/${product._id}`)} className="size-9 rounded-md border-border bg-background" aria-label={`View ${product.name}`}>
                                                                <Eye className="size-4" />
                                                            </Button>
                                                            <Button variant="outline" size="icon" onClick={() => openEditSheet(product)} className="size-9 rounded-md border-border bg-background" aria-label={`Edit ${product.name}`}>
                                                                <Edit3 className="size-4" />
                                                            </Button>
                                                            <Button variant="outline" size="icon" onClick={() => openDeleteDialog(product)} className="size-9 rounded-md border-border bg-background" aria-label={`Delete ${product.name}`}>
                                                                <Trash2 className="size-4" />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                        <div className="hidden min-w-0 flex-col gap-3 border-t bg-card px-5 py-4 md:flex md:flex-row md:items-center md:justify-between">
                            <span className="text-xs text-muted-foreground min-[360px]:text-sm">
                                {totalProducts > 0 ? `Showing ${pageStart} to ${pageEnd} of ${totalProducts} products` : "Showing 0 products"}
                            </span>
                            <div className="flex min-w-0 items-center justify-between gap-2 md:justify-end">
                                <div className="flex min-w-0 items-center gap-1 min-[360px]:gap-1.5">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                                        disabled={currentPage === 1 || loading}
                                        className="size-8 rounded-md min-[360px]:size-9"
                                        aria-label="Previous page"
                                    >
                                        <ChevronLeft className="size-3.5 min-[360px]:size-4" />
                                    </Button>
                                    {[1, 2, 3].map((page) => (
                                        page <= totalPages ? (
                                            <Button
                                                key={page}
                                                variant={currentPage === page ? "default" : "outline"}
                                                size="icon"
                                                onClick={() => setCurrentPage(page)}
                                                disabled={loading}
                                                className={cn("size-8 rounded-md min-[360px]:size-9", currentPage === page && "bg-slate-950 text-white hover:bg-slate-900")}
                                            >
                                                {page}
                                            </Button>
                                        ) : null
                                    ))}
                                    {totalPages > 4 ? (
                                        <span className="flex size-8 items-center justify-center rounded-md border text-xs text-muted-foreground min-[360px]:size-9 min-[3600]:text-sm">...</span>
                                    ) : null}
                                    {totalPages > 3 ? (
                                        <Button
                                            variant={currentPage === totalPages ? "default" : "outline"}
                                            size="icon"
                                            onClick={() => setCurrentPage(totalPages)}
                                            disabled={loading}
                                            className={cn("size-8 rounded-md min-[360px]:size-9", currentPage === totalPages && "bg-slate-950 text-white hover:bg-slate-900")}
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
                                        setPageSize(Number(value));
                                        setCurrentPage(1);
                                    }}
                                >
                                    <SelectTrigger id="products-page-size" className="h-9 w-24 rounded-md text-xs min-[3600]:h-10 min-[3600]:w-28 min-[3600]:text-sm">
                                        <SelectValue />
                                        <span className="text-xs min-[3600]:text-sm">/ page</span>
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

            {/* Edit Product Sheet */}
            <Sheet
                open={isEditSheetOpen}
                onOpenChange={(open) => {
                    setIsEditSheetOpen(open);
                    if (!open) resetEditForm();
                }}
            >
                <SheetContent className="w-full max-w-4xl! overflow-y-auto">{/* ! is intentional — overrides SheetContent max-width */}
                    <form onSubmit={handleEditProduct}>
                        <SheetHeader className="pb-4">
                            <SheetTitle className="flex items-center gap-2">
                                <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={2} className="size-5" />
                                Edit Product
                            </SheetTitle>
                            <SheetDescription>
                                Update product information
                            </SheetDescription>
                        </SheetHeader>

                        <Tabs value={editActiveTab} onValueChange={setEditActiveTab} className="w-full">
                            <TabsList className="dashboard-tabs-list">
                                <TabsTrigger value="basic" className="dashboard-tabs-trigger">Basic Info</TabsTrigger>
                                <TabsTrigger value="pricing" className="dashboard-tabs-trigger">Pricing</TabsTrigger>
                                <TabsTrigger value="media" className="dashboard-tabs-trigger">Media</TabsTrigger>
                                <TabsTrigger value="seo" className="dashboard-tabs-trigger">SEO</TabsTrigger>
                            </TabsList>

                            <TabsContent value="basic" className="space-y-6 py-4">
                                <div>
                                    <h4 className="text-sm font-medium text-muted-foreground">Identity</h4>
                                    <Separator className="my-3" />
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-2 sm:col-span-2">
                                            <Label htmlFor="edit-name">Product Name *</Label>
                                            <Input
                                                id="edit-name"
                                                placeholder="Enter product name"
                                                value={editForm.name || ""}
                                                onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                                                required
                                            />
                                        </div>

                                        {editForm.slug && (
                                            <div className="space-y-2">
                                                <Label className="text-sm">Slug</Label>
                                                <div className="flex items-center gap-2 rounded-md border border-dashed bg-muted/50 px-3 py-2">
                                                    <code className="text-sm">{editForm.slug}</code>
                                                </div>
                                                <p className="text-xs text-muted-foreground">Slug cannot be changed after creation</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-sm font-medium text-muted-foreground">Organization</h4>
                                    <Separator className="my-3" />
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="edit-category">Category *</Label>
                                            <Select
                                                value={editForm.category || ""}
                                                onValueChange={(value: string | null) => setEditForm(prev => ({ ...prev, category: (value ?? undefined) }))}
                                            >
                                                <SelectTrigger id="edit-category">
                                                    <SelectValue placeholder="Select category" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        {categoryOptions.map(cat => (
                                                            <SelectItem key={cat._id} value={cat._id}>
                                                                {`${"  ".repeat(cat.level)}${cat.level > 0 ? "- " : ""}${cat.name}`}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="edit-status">Status *</Label>
                                            <Select
                                                value={editForm.status || "DRAFT"}
                                                onValueChange={(value: ProductStatus | null) => value && setEditForm(prev => ({ ...prev, status: value }))}
                                            >
                                                <SelectTrigger id="edit-status">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectItem value="DRAFT">Draft</SelectItem>
                                                        <SelectItem value="ACTIVE">Active</SelectItem>
                                                        <SelectItem value="OUT_OF_STOCK">Out of Stock</SelectItem>
                                                        <SelectItem value="DISCONTINUED">Discontinued</SelectItem>
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-2 sm:col-span-2">
                                            <Label htmlFor="edit-type">Product Type</Label>
                                            <Select
                                                value={editForm.type || "SIMPLE"}
                                                onValueChange={(value: ProductType | null) => value && setEditForm(prev => ({ ...prev, type: value }))}
                                                disabled
                                            >
                                                <SelectTrigger id="edit-type">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectItem value="SIMPLE">Simple Product</SelectItem>
                                                        <SelectItem value="VARIABLE">Variable Product</SelectItem>
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                            <p className="text-xs text-muted-foreground">Type cannot be changed after creation</p>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-sm font-medium text-muted-foreground">Description</h4>
                                    <Separator className="my-3" />
                                    <div className="space-y-2">
                                        <Label htmlFor="edit-description">Description *</Label>
                                        <Textarea
                                            id="edit-description"
                                            placeholder="Enter product description"
                                            value={editForm.description || ""}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                                            required
                                            rows={4}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-sm font-medium text-muted-foreground">Additional</h4>
                                    <Separator className="my-3" />
                                    <div className="space-y-6">
                                        <KeywordInput
                                            id="edit-product-tags"
                                            label="Product Search Tags"
                                            value={editForm.tag || []}
                                            onChange={(tag) => setEditForm(prev => ({ ...prev, tag }))}
                                            placeholder="panjabi, cotton, eid wear"
                                            helperText="Used for product search, filters, and discovery keywords."
                                        />

                                        <SpecificationFields
                                            value={editForm.specification}
                                            onChange={(specification) => setEditForm(prev => ({ ...prev, specification }))}
                                        />

                                        <ProductHighlightFields
                                            form={editForm}
                                            setForm={setEditForm}
                                            prefix="edit"
                                        />
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="pricing" className="space-y-6 py-4">
                                <div>
                                    <h4 className="text-sm font-medium text-muted-foreground">Pricing</h4>
                                    <Separator className="my-3" />
                                </div>
                                {editForm.type === "SIMPLE" ? (
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="edit-cost-price">Cost Price *</Label>
                                            <Input
                                                id="edit-cost-price"
                                                type="number"
                                                step="0.01"
                                                placeholder="0.00"
                                                value={editForm.cost_price || ""}
                                                onChange={(e) => setEditForm(prev => ({ ...prev, cost_price: parseFloat(e.target.value) || 0 }))}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="edit-price">Selling Price *</Label>
                                            <Input
                                                id="edit-price"
                                                type="number"
                                                step="0.01"
                                                placeholder="0.00"
                                                value={editForm.price || ""}
                                                onChange={(e) => setEditForm(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="edit-compare-price">Compare at Price</Label>
                                            <Input
                                                id="edit-compare-price"
                                                type="number"
                                                step="0.01"
                                                placeholder="Original price (optional)"
                                                value={editForm.compare_at_price || ""}
                                                onChange={(e) => setEditForm(prev => ({ ...prev, compare_at_price: e.target.value ? parseFloat(e.target.value) : undefined }))}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="edit-sku">SKU</Label>
                                            <Input
                                                id="edit-sku"
                                                placeholder="SKU-001"
                                                value={editForm.sku || ""}
                                                onChange={(e) => setEditForm(prev => ({ ...prev, sku: e.target.value }))}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="edit-stock">Stock Quantity</Label>
                                            <Input
                                                id="edit-stock"
                                                type="number"
                                                placeholder="0"
                                                value={editForm.stock_quantity || ""}
                                                onChange={(e) => setEditForm(prev => ({ ...prev, stock_quantity: parseInt(e.target.value) || 0 }))}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="edit-low-stock">Low Stock Threshold</Label>
                                            <Input
                                                id="edit-low-stock"
                                                type="number"
                                                placeholder="10"
                                                value={editForm.low_stock_threshold || ""}
                                                onChange={(e) => setEditForm(prev => ({ ...prev, low_stock_threshold: parseInt(e.target.value) || 10 }))}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <VariantForm
                                        variants={editForm.variants || []}
                                        onChange={(variants) => setEditForm(prev => ({ ...prev, variants }))}
                                    />
                                )}
                            </TabsContent>

                            <TabsContent value="media" className="space-y-6 py-4">
                                <ImageUploadPreview
                                    files={editImages}
                                    existingImages={existingImages}
                                    onFileSelect={(files) => {
                                        setEditImages(prev => [...prev, ...files].slice(0, Math.max(10 - existingImages.length, 0)));
                                    }}
                                    onRemoveFile={(index) => setEditImages(prev => prev.filter((_, i) => i !== index))}
                                    onRemoveExisting={(index) => setExistingImages(prev => prev.filter((_, i) => i !== index))}
                                    maxFiles={10}
                                    label="Product Images"
                                    helperText="Upload up to 10 images, up to 5 MB each. Removed saved images are deleted when saved."
                                />
                            </TabsContent>

                            <TabsContent value="seo" className="space-y-6 py-4">
                                <div>
                                    <h4 className="text-sm font-medium text-muted-foreground">Meta Information</h4>
                                    <Separator className="my-3" />
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="edit-meta-title">Meta Title</Label>
                                            <Input
                                                id="edit-meta-title"
                                                placeholder="SEO title (optional)"
                                                value={editForm.meta_title || ""}
                                                onChange={(e) => setEditForm(prev => ({ ...prev, meta_title: e.target.value }))}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="edit-meta-description">Meta Description</Label>
                                            <Textarea
                                                id="edit-meta-description"
                                                placeholder="SEO description (optional)"
                                                value={editForm.meta_description || ""}
                                                onChange={(e) => setEditForm(prev => ({ ...prev, meta_description: e.target.value }))}
                                                rows={3}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="text-sm font-medium text-muted-foreground">Meta Media</h4>
                                    <Separator className="my-3" />
                                    <div className="space-y-4">
                                        <KeywordInput
                                            id="edit-meta-keywords"
                                            label="Meta Keywords"
                                            value={editForm.meta_keywords || []}
                                            onChange={(metaKeywords) => setEditForm(prev => ({ ...prev, meta_keywords: metaKeywords }))}
                                            placeholder="Type a keyword and press Enter"
                                            helperText="Use Enter or comma. Pasted comma-separated text is split automatically."
                                        />
                                        <SingleImageUpload
                                            file={editMetaImage}
                                            existingImage={existingMetaImage}
                                            onFileSelect={setEditMetaImage}
                                            onRemoveExisting={() => setExistingMetaImage("")}
                                            label="Meta Image"
                                            helperText="Recommended: 1200x630px for social sharing"
                                        />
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
                                Update Product
                            </Button>
                        </SheetFooter>
                    </form>
                </SheetContent>
            </Sheet>

            <DeleteConfirmationDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                title="Delete Product"
                description={`Are you sure you want to delete "${selectedProduct?.name}"? This action cannot be undone.`}
                isSubmitting={formSubmitting}
                onConfirm={handleDeleteProduct}
            />
        </PageLayout>
    );
}
