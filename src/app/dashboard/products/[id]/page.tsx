"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { PageLayout } from "@/components/shared"
import { Button, buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { toast } from "sonner"
import { HugeiconsIcon } from "@hugeicons/react"
import {
    ArrowLeft01Icon,
    Loading03Icon,
    PackageIcon,
    Image01Icon,
    StarIcon,
    Tag01Icon,
    DollarCircleIcon,
    Store01Icon,
    ViewIcon,
    Edit01Icon,
    Delete02Icon,
    CheckmarkCircle01Icon,
    Cancel01Icon,
    InformationCircleIcon,
    LayerIcon,
    Calendar01Icon,
    Clock01Icon,
    TextAlignLeftIcon,
    FileSearchIcon,
    Link01Icon,
    Copy01Icon,
    CubeIcon,
    ArrowRight01Icon,
} from "@hugeicons/core-free-icons"
import { IProduct } from "@/types/product"
import { fetchProductById } from "@/lib/api/products"
import { cn, getImageUrl } from "@/lib/utils"

function getStatusBadgeVariant(status: string) {
    switch (status) {
        case "ACTIVE":
            return "default"
        case "DRAFT":
            return "secondary"
        case "OUT_OF_STOCK":
            return "destructive"
        case "DISCONTINUED":
            return "outline"
        default:
            return "secondary"
    }
}

function getStatusIcon(status: string) {
    switch (status) {
        case "ACTIVE":
            return <HugeiconsIcon icon={CheckmarkCircle01Icon} strokeWidth={2} className="size-3.5 text-primary" />
        case "DRAFT":
            return <HugeiconsIcon icon={Clock01Icon} strokeWidth={2} className="size-3.5 text-muted-foreground" />
        case "OUT_OF_STOCK":
            return <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-3.5 text-destructive" />
        case "DISCONTINUED":
            return <ArchiveIcon className="size-3.5 text-muted-foreground" />
        default:
            return null
    }
}

// Archive icon component since it might not be imported
function ArchiveIcon({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M5 6v14a2 2 0 002 2h10a2 2 0 002-2V6M9 11h6" />
        </svg>
    )
}

function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}

function formatPrice(price: number | null | undefined): string {
    if (price === null || price === undefined) return "$0.00"
    return `$${price.toFixed(2)}`
}

export default function ProductDetailsPage() {
    const params = useParams()
    const productId = params.id as string

    const [product, setProduct] = useState<IProduct | null>(null)
    const [loading, setLoading] = useState(true)
    const [selectedImage, setSelectedImage] = useState<string | null>(null)
    const [activeTab, setActiveTab] = useState("overview")

    const loadProduct = useCallback(async () => {
        try {
            setLoading(true)
            const data = await fetchProductById(productId)
            setProduct(data)
            if (data.images && data.images.length > 0) {
                setSelectedImage(data.images[0])
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load product")
        } finally {
            setLoading(false)
        }
    }, [productId])

    useEffect(() => {
        loadProduct()
    }, [loadProduct])

    const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text)
        toast.success(`${label} copied to clipboard`)
    }

    if (loading) {
        return (
            <PageLayout>
                <div className="flex min-h-[calc(100svh-8rem)] items-center justify-center p-6">
                    <div className="flex flex-col items-center gap-4">
                        <HugeiconsIcon icon={Loading03Icon} strokeWidth={2} className="size-10 animate-spin text-primary" />
                        <p className="text-muted-foreground">Loading product details...</p>
                    </div>
                </div>
            </PageLayout>
        )
    }

    if (!product) {
        return (
            <PageLayout>
                <div className="flex min-h-[calc(100svh-8rem)] flex-col items-center justify-center gap-4 px-4 text-center">
                    <HugeiconsIcon icon={PackageIcon} strokeWidth={2} className="size-16 text-muted-foreground/50" />
                    <h2 className="text-xl font-semibold">Product Not Found</h2>
                    <p className="text-muted-foreground">The product you&apos;re looking for doesn&apos;t exist or has been removed.</p>
                    <Link href="/dashboard/products" className={buttonVariants({ variant: "default" })}>
                        <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="size-4 mr-2" />
                        Back to Products
                    </Link>
                </div>
            </PageLayout>
        )
    }

    const totalStock = product.type === "SIMPLE"
        ? (product.stock_quantity || 0)
        : (product.variants?.reduce((acc, v) => acc + (v.stock_quantity || 0), 0) || 0)
    const lowStockThreshold = product.low_stock_threshold || 10
    const stockPercentage = Math.min((totalStock / (lowStockThreshold * 2)) * 100, 100)

    return (
        <PageLayout>
                <div className="dashboard-page-wide">
                    {/* Header Navigation */}
                    <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 flex-wrap items-center gap-3 sm:gap-4">
                            <Link href="/dashboard/products" className={buttonVariants({ variant: "outline", size: "sm" })}>
                                <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="size-4 mr-1" />
                                Back
                            </Link>
                            <Separator orientation="vertical" className="h-6" />
                            <nav className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
                                <Link href="/dashboard/products" className="hover:text-foreground transition-colors">
                                    Products
                                </Link>
                                <span>/</span>
                                <span className="max-w-[min(48vw,200px)] truncate font-medium text-foreground">
                                    {product.name}
                                </span>
                            </nav>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Link href={`/dashboard/products?page=1&edit=${product._id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                                <HugeiconsIcon icon={Edit01Icon} strokeWidth={2} className="size-4 mr-1" />
                                Edit
                            </Link>
                            <Button
                                variant="outline"
                                size="sm"
                                className="text-destructive hover:text-destructive"
                            >
                                <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="size-4 mr-1" />
                                Delete
                            </Button>
                        </div>
                    </div>

                    {/* Main Product Header */}
                    <div className="flex min-w-0 flex-col gap-5 lg:flex-row lg:gap-6">
                        {/* Product Image Gallery */}
                        <Card className="w-full shrink-0 lg:w-[340px] xl:w-[400px]">
                            <CardContent className="p-0">
                                <div className="aspect-square bg-muted relative overflow-hidden rounded-t-lg">
                                    {selectedImage ? (
                                        <img
                                            src={getImageUrl(selectedImage)}
                                            alt={product.name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <HugeiconsIcon icon={Image01Icon} strokeWidth={2} className="size-20 text-muted-foreground/30" />
                                        </div>
                                    )}
                                    {product.is_featured && (
                                        <Badge className="absolute top-4 left-4 gap-1 bg-primary text-primary-foreground hover:bg-primary/80">
                                            <HugeiconsIcon icon={StarIcon} strokeWidth={2} className="size-3 fill-white" />
                                            Featured
                                        </Badge>
                                    )}
                                </div>
                                {product.images.length > 1 && (
                                    <div className="p-4 flex gap-2 overflow-x-auto">
                                        {product.images.map((img, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => setSelectedImage(img)}
                                                className={cn(
                                                    "size-16 rounded-md border-2 overflow-hidden shrink-0 transition-all",
                                                    selectedImage === img
                                                        ? "border-primary ring-2 ring-primary/20"
                                                        : "border-muted hover:border-muted-foreground/50"
                                                )}
                                            >
                                                <img
                                                    src={getImageUrl(img)}
                                                    alt={`${product.name} ${idx + 1}`}
                                                    className="w-full h-full object-cover"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Product Info */}
                        <div className="flex-1 space-y-6">
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <Badge variant={product.type === "SIMPLE" ? "default" : "secondary"} className="text-xs">
                                        <HugeiconsIcon
                                            icon={product.type === "SIMPLE" ? PackageIcon : LayerIcon}
                                            strokeWidth={2}
                                            className="size-3 mr-1"
                                        />
                                        {product.type === "SIMPLE" ? "Simple Product" : "Variable Product"}
                                    </Badge>
                                    <Badge variant={getStatusBadgeVariant(product.status)} className="text-xs gap-1">
                                        {getStatusIcon(product.status)}
                                        {product.status.replace("_", " ")}
                                    </Badge>
                                </div>
                                <h1 className="text-2xl font-semibold leading-8 tracking-normal sm:text-3xl">{product.name}</h1>
                                <p className="text-muted-foreground">{product.description}</p>
                            </div>

                            {/* Quick Stats Grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                <Card>
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                                            <HugeiconsIcon icon={DollarCircleIcon} strokeWidth={2} className="size-4" />
                                            Price
                                        </div>
                                        <div className="text-2xl font-bold">
                                            {product.type === "SIMPLE"
                                                ? formatPrice(product.price)
                                                : `${product.variants?.length || 0} variants`
                                            }
                                        </div>
                                        {product.type === "SIMPLE" && product.compare_at_price && (
                                            <div className="text-sm text-muted-foreground line-through">
                                                {formatPrice(product.compare_at_price)}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                                            <HugeiconsIcon icon={PackageIcon} strokeWidth={2} className="size-4 text-primary" />
                                            Stock
                                        </div>
                                        <div className={cn(
                                            "text-2xl font-bold",
                                            totalStock <= lowStockThreshold ? "text-destructive" : "text-primary"
                                        )}>
                                            {totalStock}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {totalStock <= lowStockThreshold ? "Low stock" : "In stock"}
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                                            <HugeiconsIcon icon={ViewIcon} strokeWidth={2} className="size-4 text-primary" />
                                            Reviews
                                        </div>
                                        <div className="text-2xl font-bold">
                                            {product.rating_avg > 0 ? product.rating_avg.toFixed(1) : "—"}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {product.review_count} reviews
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                                            <HugeiconsIcon icon={Calendar01Icon} strokeWidth={2} className="size-4 text-primary" />
                                            Created
                                        </div>
                                        <div className="text-sm font-medium">
                                            {formatDate(product.created_at)}
                                        </div>
                                        <div className="text-xs text-muted-foreground mt-1">
                                            Updated {formatDate(product.updated_at)}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Stock Progress */}
                            <Card>
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <HugeiconsIcon icon={CubeIcon} strokeWidth={2} className="size-4 text-muted-foreground" />
                                            <span className="font-medium">Stock Level</span>
                                        </div>
                                        <span className={cn(
                                            "text-sm font-medium",
                                            totalStock <= lowStockThreshold ? "text-destructive" : "text-primary"
                                        )}>
                                            {totalStock} / {lowStockThreshold * 2} units
                                        </span>
                                    </div>
                                    <Progress
                                        value={stockPercentage}
                                        className={cn(
                                            "h-2",
                                            totalStock <= lowStockThreshold && "[&>div]:bg-destructive"
                                        )}
                                    />
                                    <p className="text-xs text-muted-foreground mt-2">
                                        Low stock threshold: {lowStockThreshold} units
                                    </p>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Tabs Section */}
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="dashboard-tabs-list">
                            <TabsTrigger value="overview" className="dashboard-tabs-trigger gap-1">
                                <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} className="size-4" />
                                Overview
                            </TabsTrigger>
                            <TabsTrigger value="pricing" className="dashboard-tabs-trigger gap-1">
                                <HugeiconsIcon icon={DollarCircleIcon} strokeWidth={2} className="size-4" />
                                {product.type === "SIMPLE" ? "Pricing" : "Variants & Pricing"}
                            </TabsTrigger>
                            <TabsTrigger value="inventory" className="dashboard-tabs-trigger gap-1">
                                <HugeiconsIcon icon={PackageIcon} strokeWidth={2} className="size-4" />
                                Inventory
                            </TabsTrigger>
                            <TabsTrigger value="seo" className="dashboard-tabs-trigger gap-1">
                                <HugeiconsIcon icon={FileSearchIcon} strokeWidth={2} className="size-4" />
                                SEO & Meta
                            </TabsTrigger>
                        </TabsList>

                        {/* Overview Tab */}
                        <TabsContent value="overview" className="mt-6 space-y-6">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <HugeiconsIcon icon={Tag01Icon} strokeWidth={2} className="size-5 text-primary" />
                                            Product Details
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div className="space-y-1">
                                                <label className="text-xs text-muted-foreground uppercase tracking-wider">Product ID</label>
                                                <div className="flex items-center gap-2">
                                                    <code className="min-w-0 break-all rounded bg-muted px-2 py-1 font-mono text-sm">{product._id}</code>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        className="size-6"
                                                        onClick={() => copyToClipboard(product._id, "Product ID")}
                                                    >
                                                        <HugeiconsIcon icon={Copy01Icon} strokeWidth={2} className="size-3" />
                                                    </Button>
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-xs text-muted-foreground uppercase tracking-wider">SKU</label>
                                                <div className="font-medium">{product.sku || product.variants?.[0]?.sku || "—"}</div>
                                            </div>
                                        </div>
                                        <Separator />
                                        <div className="space-y-1">
                                            <label className="text-xs text-muted-foreground uppercase tracking-wider">Slug</label>
                                            <div className="flex items-center gap-2">
                                                <code className="text-sm bg-muted px-2 py-1 rounded font-mono">{product.slug}</code>
                                                <Button
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    className="size-6"
                                                    onClick={() => copyToClipboard(product.slug, "Slug")}
                                                >
                                                    <HugeiconsIcon icon={Copy01Icon} strokeWidth={2} className="size-3" />
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs text-muted-foreground uppercase tracking-wider">Category</label>
                                            <div className="flex items-center gap-2">
                                                <HugeiconsIcon icon={Store01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
                                                <span className="font-medium">
                                                    {typeof product.category === 'string'
                                                        ? product.category
                                                        : product.category?.name || "Uncategorized"
                                                    }
                                                </span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <HugeiconsIcon icon={TextAlignLeftIcon} strokeWidth={2} className="size-5 text-primary" />
                                            Description
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm text-muted-foreground leading-relaxed">
                                            {product.description}
                                        </p>
                                    </CardContent>
                                </Card>
                            </div>

                            {product.specification && product.specification.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} className="size-5 text-primary" />
                                            Specification
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                            {product.specification.map((item, index) => (
                                                <div key={`${item.key}-${index}`} className="rounded-lg border bg-muted/30 p-3">
                                                    <dt className="break-words text-xs uppercase tracking-wider text-muted-foreground">{item.key}</dt>
                                                    <dd className="mt-1 break-words text-sm font-medium text-foreground">{item.value}</dd>
                                                </div>
                                            ))}
                                        </dl>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Image Gallery */}
                            {product.images.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <HugeiconsIcon icon={Image01Icon} strokeWidth={2} className="size-5 text-primary" />
                                            Product Images ({product.images.length})
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                            {product.images.map((img, idx) => (
                                                <div key={idx} className="group relative aspect-square rounded-lg border overflow-hidden bg-muted">
                                                    <img
                                                        src={getImageUrl(img)}
                                                        alt={`${product.name} ${idx + 1}`}
                                                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                                                    />
                                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                                                        <Button
                                                            variant="secondary"
                                                            size="sm"
                                                            className="gap-1"
                                                            onClick={() => window.open(getImageUrl(img), '_blank')}
                                                        >
                                                            <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-3" />
                                                            View
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </TabsContent>

                        {/* Pricing Tab */}
                        <TabsContent value="pricing" className="mt-6 space-y-6">
                            {product.type === "SIMPLE" ? (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">Pricing Details</CardTitle>
                                        <CardDescription>Simple product pricing information</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <div className="space-y-2 p-4 bg-muted/50 rounded-lg">
                                                <label className="text-sm text-muted-foreground">Cost Price</label>
                                                <div className="text-3xl font-bold text-muted-foreground">
                                                    {formatPrice(product.cost_price)}
                                                </div>
                                                <p className="text-xs text-muted-foreground">Purchase/manufacturing cost</p>
                                            </div>
                                            <div className="space-y-2 p-4 bg-primary/5 border border-primary/20 rounded-lg">
                                                <label className="text-sm text-muted-foreground">Selling Price</label>
                                                <div className="text-3xl font-bold text-primary">
                                                    {formatPrice(product.price)}
                                                </div>
                                                <p className="text-xs text-muted-foreground">Current selling price</p>
                                            </div>
                                            <div className="space-y-2 p-4 bg-muted/50 rounded-lg">
                                                <label className="text-sm text-muted-foreground">Compare at Price</label>
                                                <div className="text-3xl font-bold text-muted-foreground line-through">
                                                    {formatPrice(product.compare_at_price)}
                                                </div>
                                                <p className="text-xs text-muted-foreground">Original/market price</p>
                                            </div>
                                        </div>

                                        {product.cost_price && product.price && (
                                            <div className="mt-6 rounded-xl border bg-muted/30 p-4">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="font-medium text-foreground">Profit Margin</p>
                                                        <p className="text-sm text-muted-foreground">
                                                            ${(product.price - product.cost_price).toFixed(2)} profit per unit
                                                        </p>
                                                    </div>
                                                    <Badge variant="default">
                                                        {((product.price - product.cost_price) / product.price * 100).toFixed(1)}% margin
                                                    </Badge>
                                                </div>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="space-y-6">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="text-lg flex items-center gap-2">
                                                <HugeiconsIcon icon={LayerIcon} strokeWidth={2} className="size-5" />
                                                Product Variants ({product.variants?.length || 0})
                                            </CardTitle>
                                            <CardDescription>
                                                Each variant has its own pricing, stock, and SKU
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="overflow-x-auto rounded-xl border">
                                                <table className="w-full min-w-[760px]">
                                                    <thead className="bg-muted/50">
                                                        <tr>
                                                            <th className="text-left p-3 text-sm font-medium">Variant</th>
                                                            <th className="text-left p-3 text-sm font-medium">SKU</th>
                                                            <th className="text-right p-3 text-sm font-medium">Cost</th>
                                                            <th className="text-right p-3 text-sm font-medium">Price</th>
                                                            <th className="text-right p-3 text-sm font-medium">Compare</th>
                                                            <th className="text-right p-3 text-sm font-medium">Stock</th>
                                                            <th className="text-center p-3 text-sm font-medium">Status</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y">
                                                        {product.variants?.map((variant) => (
                                                            <tr key={variant._id} className="hover:bg-muted/30">
                                                                <td className="p-3">
                                                                    <div className="flex flex-wrap gap-1">
                                                                        {variant.variant.map((v) => (
                                                                            <Badge key={v._id} variant="secondary" className="text-xs">
                                                                                {v.name}: {v.value}
                                                                            </Badge>
                                                                        ))}
                                                                    </div>
                                                                </td>
                                                                <td className="p-3 font-mono text-sm">{variant.sku}</td>
                                                                <td className="p-3 text-right text-muted-foreground">{formatPrice(variant.cost_price)}</td>
                                                                <td className="p-3 text-right font-medium">{formatPrice(variant.price)}</td>
                                                                <td className="p-3 text-right text-muted-foreground line-through">{formatPrice(variant.compare_at_price)}</td>
                                                                <td className="p-3 text-right">
                                                                    <span className={cn(
                                                                        variant.stock_quantity <= lowStockThreshold ? "text-destructive font-medium" : "text-primary"
                                                                    )}>
                                                                        {variant.stock_quantity}
                                                                    </span>
                                                                </td>
                                                                <td className="p-3 text-center">
                                                                    <Badge
                                                                        variant={variant.is_active ? "default" : "secondary"}
                                                                        className="text-xs"
                                                                    >
                                                                        {variant.is_active ? "Active" : "Inactive"}
                                                                    </Badge>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>

                                            {/* Variants Summary */}
                                            <div className="mt-4 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:grid-cols-4 md:gap-4">
                                                <div className="p-3 bg-muted/50 rounded-lg text-center">
                                                    <div className="text-2xl font-bold">{product.variants?.length || 0}</div>
                                                    <div className="text-xs text-muted-foreground">Total Variants</div>
                                                </div>
                                                <div className="p-3 bg-muted/50 rounded-lg text-center">
                                                    <div className="text-2xl font-bold">
                                                        {product.variants?.filter(v => v.is_active).length || 0}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">Active</div>
                                                </div>
                                                <div className="rounded-xl border bg-muted/30 p-3 text-center">
                                                    <div className="text-2xl font-bold text-primary">
                                                        {formatPrice(Math.min(...(product.variants?.map(v => v.price) || [0])))}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">Min Price</div>
                                                </div>
                                                <div className="rounded-xl border bg-muted/30 p-3 text-center">
                                                    <div className="text-2xl font-bold text-primary">
                                                        {formatPrice(Math.max(...(product.variants?.map(v => v.price) || [0])))}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">Max Price</div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}
                        </TabsContent>

                        {/* Inventory Tab */}
                        <TabsContent value="inventory" className="mt-6 space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <HugeiconsIcon icon={CubeIcon} strokeWidth={2} className="size-5" />
                                        Inventory Status
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="p-4 border rounded-lg">
                                            <div className="text-sm text-muted-foreground mb-1">Current Stock</div>
                                            <div className={cn(
                                                "text-3xl font-bold",
                                                totalStock <= lowStockThreshold ? "text-destructive" : "text-primary"
                                            )}>
                                                {totalStock}
                                            </div>
                                        </div>
                                        <div className="p-4 border rounded-lg">
                                            <div className="text-sm text-muted-foreground mb-1">Low Stock Threshold</div>
                                            <div className="text-3xl font-bold text-foreground">
                                                {lowStockThreshold}
                                            </div>
                                        </div>
                                        <div className="p-4 border rounded-lg">
                                            <div className="text-sm text-muted-foreground mb-1">Stock Status</div>
                                            <Badge
                                                variant={totalStock <= lowStockThreshold ? "destructive" : "default"}
                                                className="text-sm"
                                            >
                                                {totalStock <= lowStockThreshold ? "Low Stock" : "Healthy"}
                                            </Badge>
                                        </div>
                                    </div>

                                    {product.type === "VARIABLE" && product.variants && product.variants.length > 0 && (
                                        <>
                                            <Separator />
                                            <h4 className="font-medium">Variant Stock Breakdown</h4>
                                            <div className="space-y-3">
                                                {product.variants.map((variant) => (
                                                    <div key={variant._id} className="flex items-center gap-4 p-3 bg-muted/30 rounded-lg">
                                                        <div className="flex-1">
                                                            <div className="flex flex-wrap gap-1 mb-1">
                                                                {variant.variant.map((v) => (
                                                                    <Badge key={v._id} variant="outline" className="text-xs">
                                                                        {v.name}: {v.value}
                                                                    </Badge>
                                                                ))}
                                                            </div>
                                                            <div className="text-sm text-muted-foreground">SKU: {variant.sku}</div>
                                                        </div>
                                                        <div className="text-right">
                                                            <div className={cn(
                                                                "text-lg font-bold",
                                                                variant.stock_quantity <= lowStockThreshold ? "text-destructive" : "text-primary"
                                                            )}>
                                                                {variant.stock_quantity}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">units</div>
                                                        </div>
                                                        <Progress
                                                            value={Math.min((variant.stock_quantity / (lowStockThreshold * 2)) * 100, 100)}
                                                            className="w-24 h-2"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* SEO Tab */}
                        <TabsContent value="seo" className="mt-6 space-y-6">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <HugeiconsIcon icon={FileSearchIcon} strokeWidth={2} className="size-5 text-primary" />
                                            SEO Metadata
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-sm text-muted-foreground">Meta Title</label>
                                            <div className="p-3 bg-muted/50 rounded-lg font-medium">
                                                {product.meta_title || product.name}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm text-muted-foreground">Meta Description</label>
                                            <div className="p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground">
                                                {product.meta_description || product.description}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm text-muted-foreground">Meta Keywords</label>
                                            <div className="flex flex-wrap gap-2">
                                                {product.meta_keywords && product.meta_keywords.length > 0 ? (
                                                    product.meta_keywords.map((keyword, idx) => (
                                                        <Badge key={idx} variant="secondary" className="text-xs">
                                                            {keyword}
                                                        </Badge>
                                                    ))
                                                ) : (
                                                    <span className="text-muted-foreground text-sm">No keywords set</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm text-muted-foreground">Product Search Tags</label>
                                            <div className="flex flex-wrap gap-2">
                                                {product.tag && product.tag.length > 0 ? (
                                                    product.tag.map((tag, idx) => (
                                                        <Badge key={idx} variant="outline" className="text-xs">
                                                            {tag}
                                                        </Badge>
                                                    ))
                                                ) : (
                                                    <span className="text-muted-foreground text-sm">No product tags set</span>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <HugeiconsIcon icon={Image01Icon} strokeWidth={2} className="size-5 text-primary" />
                                            Meta Image
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {product.meta_image ? (
                                            <div className="space-y-3">
                                                <div className="aspect-video rounded-lg border overflow-hidden bg-muted">
                                                    <img
                                                        src={getImageUrl(product.meta_image)}
                                                        alt="Meta preview"
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    Recommended size: 1200x630px for optimal social sharing
                                                </p>
                                                <div className="flex items-center gap-2">
                                                    <code className="text-xs bg-muted px-2 py-1 rounded font-mono truncate flex-1">
                                                        {product.meta_image}
                                                    </code>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => copyToClipboard(product.meta_image || '', "Image URL")}
                                                    >
                                                        <HugeiconsIcon icon={Copy01Icon} strokeWidth={2} className="size-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="text-center py-8 text-muted-foreground">
                                                <HugeiconsIcon icon={Image01Icon} strokeWidth={2} className="size-12 mx-auto mb-2 opacity-50" />
                                                <p>No meta image set</p>
                                                <p className="text-xs mt-1">The first product image will be used instead</p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Search Preview */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <HugeiconsIcon icon={ViewIcon} strokeWidth={2} className="size-5 text-primary" />
                                        Search Engine Preview
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="rounded-xl border bg-background p-4">
                                        <div className="cursor-pointer text-lg text-primary hover:underline">
                                            {product.meta_title || product.name}
                                        </div>
                                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                            <HugeiconsIcon icon={Link01Icon} strokeWidth={2} className="size-3" />
                                            {(process.env.NEXT_PUBLIC_SITE_URL || "zinniabd.com").replace(/^https?:\/\//, "").replace(/\/$/, "")}/products/{product.slug}
                                        </div>
                                        <div className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                                            {product.meta_description || product.description}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>
        </PageLayout>
    )
}
