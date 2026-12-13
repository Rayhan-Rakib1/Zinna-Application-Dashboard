"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { AlertCircle, Loader2, Minus, PackagePlus, Plus, Search, ShoppingBag, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { createAdminOrder } from "@/lib/api/orders"
import { fetchProducts } from "@/lib/api/products"
import { cn, getImageUrl } from "@/lib/utils"
import { IOrder } from "@/types/order"
import { IProduct, IProductVariant } from "@/types/product"

type DraftLine = {
    id: string
    productId: string
    variantId?: string
    quantity: number
}

type DraftLineDetails = DraftLine & {
    product: IProduct | null
    variant: IProductVariant | null
    isVariable: boolean
    unitPrice: number
    stock: number
    lineTotal: number
    isComplete: boolean
    hasStockIssue: boolean
}

type AdminCreateOrderSheetProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    onCreated: (order: IOrder) => void
}

const DELIVERY_COST = 130

function createDraftLine(productId: string, variantId?: string): DraftLine {
    return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        productId,
        variantId,
        quantity: 1,
    }
}

function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency: "BDT",
        minimumFractionDigits: 0,
    }).format(amount).replace("BDT", "BDT ")
}

function getVariantLabel(variant?: IProductVariant | null) {
    return variant?.variant?.map((option) => `${option.name}: ${option.value}`).join(" / ") || variant?.sku || "Variant"
}

function getProductUnitPrice(product?: IProduct | null) {
    return Number(product?.price ?? 0)
}

function getProductStock(product?: IProduct | null) {
    return Number(product?.stock_quantity ?? 0)
}

function getVariantUnitPrice(variant?: IProductVariant | null) {
    return Number(variant?.price ?? 0)
}

function getVariantStock(variant?: IProductVariant | null) {
    return Number(variant?.stock_quantity ?? 0)
}

function getProductStartingPrice(product: IProduct) {
    if (product.type !== "VARIABLE") return getProductUnitPrice(product)
    const prices = (product.variants || [])
        .filter((variant) => variant.is_active)
        .map((variant) => Number(variant.price || 0))
        .filter((price) => price > 0)

    return prices.length ? Math.min(...prices) : 0
}

function getProductImage(product?: IProduct | null) {
    return getImageUrl(product?.images?.[0] || product?.meta_image)
}

function getProductSku(product?: IProduct | null, variant?: IProductVariant | null) {
    return variant?.sku || product?.sku || product?.variants?.find((item) => item.sku)?.sku || "No SKU"
}

function getProductAvailableStock(product: IProduct) {
    if (product.type !== "VARIABLE") return getProductStock(product)
    return (product.variants || [])
        .filter((variant) => variant.is_active)
        .reduce((sum, variant) => sum + Number(variant.stock_quantity || 0), 0)
}

function mergeProducts(current: IProduct[], next: IProduct[]) {
    const map = new Map(current.map((product) => [product._id, product]))
    next.forEach((product) => map.set(product._id, product))
    return Array.from(map.values())
}

export function AdminCreateOrderSheet({ open, onOpenChange, onCreated }: AdminCreateOrderSheetProps) {
    const [customerName, setCustomerName] = useState("")
    const [customerPhone, setCustomerPhone] = useState("")
    const [customerEmail, setCustomerEmail] = useState("")
    const [district, setDistrict] = useState("")
    const [city, setCity] = useState("")
    const [area, setArea] = useState("")
    const [addressLine, setAddressLine] = useState("")
    const [customerNotes, setCustomerNotes] = useState("")
    const [internalNotes, setInternalNotes] = useState("")
    const [couponCode, setCouponCode] = useState("")
    const [lines, setLines] = useState<DraftLine[]>([])
    const [productSearch, setProductSearch] = useState("")
    const [products, setProducts] = useState<IProduct[]>([])
    const [cachedProducts, setCachedProducts] = useState<IProduct[]>([])
    const [focusedProductId, setFocusedProductId] = useState<string | null>(null)
    const [productsLoading, setProductsLoading] = useState(false)
    const [productsError, setProductsError] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        if (!open) return

        const normalizedSearch = productSearch.trim()
        if (!normalizedSearch) {
            setProducts([])
            setFocusedProductId(null)
            setProductsError("")
            setProductsLoading(false)
            return
        }

        let cancelled = false
        const timer = window.setTimeout(async () => {
            try {
                setProductsLoading(true)
                setProductsError("")
                const response = await fetchProducts({
                    page: 1,
                    limit: 24,
                    status: "ACTIVE",
                    searchTerm: normalizedSearch,
                })

                if (!cancelled) {
                    const productList = Array.isArray(response.data) ? response.data : []
                    setProducts(productList)
                    setCachedProducts((current) => mergeProducts(current, productList))
                }
            } catch (error) {
                if (!cancelled) {
                    const message = error instanceof Error ? error.message : "Failed to load products"
                    setProductsError(message)
                    toast.error(message)
                }
            } finally {
                if (!cancelled) setProductsLoading(false)
            }
        }, 250)

        return () => {
            cancelled = true
            window.clearTimeout(timer)
        }
    }, [open, productSearch])

    const productMap = useMemo(() => new Map(cachedProducts.map((product) => [product._id, product])), [cachedProducts])
    const visibleProducts = products.slice(0, 8)
    const focusedProduct = useMemo(
        () => products.find((product) => product._id === focusedProductId) || null,
        [focusedProductId, products]
    )

    const lineDetails = useMemo<DraftLineDetails[]>(() => {
        return lines.map((line) => {
            const product = productMap.get(line.productId) || null
            const variant = product?.variants?.find((item) => item._id === line.variantId) || null
            const isVariable = product?.type === "VARIABLE"
            const unitPrice = isVariable ? getVariantUnitPrice(variant) : getProductUnitPrice(product)
            const stock = isVariable ? getVariantStock(variant) : getProductStock(product)
            const quantity = Number(line.quantity) || 0
            const isComplete = Boolean(product && (!isVariable || variant))

            return {
                ...line,
                product,
                variant,
                isVariable,
                unitPrice,
                stock,
                lineTotal: unitPrice * quantity,
                isComplete,
                hasStockIssue: isComplete && quantity > stock,
            }
        })
    }, [lines, productMap])

    const validLines = lineDetails.filter((line) => line.isComplete && line.quantity > 0)
    const itemCount = validLines.reduce((sum, line) => sum + line.quantity, 0)
    const itemsSubtotal = validLines.reduce((sum, line) => sum + line.lineTotal, 0)
    const shippingCost = validLines.length ? DELIVERY_COST : 0
    const estimatedTotal = itemsSubtotal + shippingCost
    const hasStockIssue = lineDetails.some((line) => line.hasStockIssue)
    const hasIncompleteLine = lines.some((line) => {
        const product = productMap.get(line.productId)
        return !product || (product.type === "VARIABLE" && !line.variantId)
    })
    const canSubmit =
        customerName.trim() &&
        customerPhone.trim() &&
        district.trim() &&
        addressLine.trim() &&
        validLines.length > 0 &&
        !hasStockIssue &&
        !hasIncompleteLine &&
        !isSubmitting

    const resetForm = () => {
        setCustomerName("")
        setCustomerPhone("")
        setCustomerEmail("")
        setDistrict("")
        setCity("")
        setArea("")
        setAddressLine("")
        setCustomerNotes("")
        setInternalNotes("")
        setCouponCode("")
        setLines([])
        setProductSearch("")
        setFocusedProductId(null)
        setProductsError("")
    }

    const handleAddProduct = (product: IProduct, variant?: IProductVariant) => {
        const existingKey = `${product._id}:${variant?._id || "simple"}`
        const existingLine = lineDetails.find((line) => `${line.productId}:${line.variantId || "simple"}` === existingKey)

        if (existingLine) {
            if (existingLine.quantity >= existingLine.stock) {
                toast.error("Selected quantity already matches available stock")
                return
            }

            setLines((current) => current.map((line) => (
                line.id === existingLine.id ? { ...line, quantity: line.quantity + 1 } : line
            )))
            return
        }

        setCachedProducts((current) => mergeProducts(current, [product]))
        setLines((current) => [createDraftLine(product._id, variant?._id), ...current])
        setFocusedProductId(null)
        setProductSearch("")
    }

    const updateLineQuantity = (lineId: string, quantity: number) => {
        setLines((current) => current.map((line) => (
            line.id === lineId ? { ...line, quantity: Math.max(1, quantity || 1) } : line
        )))
    }

    const removeLine = (lineId: string) => {
        setLines((current) => current.filter((line) => line.id !== lineId))
    }

    const handleSubmit = async () => {
        if (!canSubmit) return

        try {
            setIsSubmitting(true)
            const createdOrder = await createAdminOrder({
                customer: {
                    name: customerName.trim(),
                    phone: customerPhone.trim(),
                    email: customerEmail.trim() || undefined,
                },
                items: validLines.map((line) => ({
                    product: line.productId,
                    variant: line.variantId || undefined,
                    quantity: Number(line.quantity),
                })),
                coupon_code: couponCode.trim() || undefined,
                shipping: {
                    label: "Phone order",
                    district: district.trim(),
                    city: city.trim() || undefined,
                    area: area.trim() || undefined,
                    address_line: addressLine.trim(),
                    customer_notes: customerNotes.trim() || undefined,
                },
                payment_method: "COD",
                notes: internalNotes.trim() || undefined,
            })

            toast.success(`Order ${createdOrder.order_number} created`)
            onCreated(createdOrder)
            resetForm()
            onOpenChange(false)
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to create order")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Sheet open={open} onOpenChange={(nextOpen) => {
            if (isSubmitting) return
            onOpenChange(nextOpen)
        }}>
            <SheetContent className="w-full max-w-6xl! gap-0 overflow-hidden p-0">
                <SheetHeader className="border-b px-5 py-4 sm:px-6">
                    <div className="flex items-start gap-3 pr-9">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-black text-white">
                            <PackagePlus className="size-5" />
                        </span>
                        <div className="min-w-0">
                            <SheetTitle className="text-lg font-semibold">Create Phone Order</SheetTitle>
                            <SheetDescription>Build a COD order while speaking with the customer.</SheetDescription>
                        </div>
                    </div>
                </SheetHeader>

                <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
                    <div className="grid min-w-0 gap-5 px-5 py-5 sm:px-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
                        <div className="min-w-0 space-y-5">
                            <section className="space-y-3">
                                <div className="flex items-center justify-between gap-3">
                                    <h3 className="text-sm font-semibold text-foreground">Customer</h3>
                                    <span className="rounded-md border border-border bg-muted/50 px-2 py-1 text-xs font-semibold text-muted-foreground">
                                        COD
                                    </span>
                                </div>
                                <div className="grid gap-3 md:grid-cols-3">
                                    <div className="space-y-2">
                                        <Label htmlFor="phone-order-name">Customer name</Label>
                                        <Input
                                            id="phone-order-name"
                                            value={customerName}
                                            onChange={(event) => setCustomerName(event.target.value)}
                                            placeholder="Full name"
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone-order-phone">Phone number</Label>
                                        <Input
                                            id="phone-order-phone"
                                            value={customerPhone}
                                            onChange={(event) => setCustomerPhone(event.target.value)}
                                            placeholder="01XXXXXXXXX"
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone-order-email">Email</Label>
                                        <Input
                                            id="phone-order-email"
                                            value={customerEmail}
                                            onChange={(event) => setCustomerEmail(event.target.value)}
                                            placeholder="Optional"
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                </div>
                            </section>

                            <Separator />

                            <section className="space-y-3">
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                                    <div>
                                        <h3 className="text-sm font-semibold text-foreground">Products</h3>
                                        <p className="mt-1 text-xs font-medium text-muted-foreground">
                                            Search by product name or SKU, confirm the image and price, then add the exact item.
                                        </p>
                                    </div>
                                    <div className="rounded-md border border-border bg-muted/40 px-2.5 py-1.5 text-xs font-semibold text-foreground">
                                        {itemCount} item{itemCount !== 1 ? "s" : ""} selected
                                    </div>
                                </div>

                                <div className="grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,24rem)]">
                                    <div className="min-w-0 rounded-lg border border-border bg-muted/20 p-3">
                                        <div className="flex h-11 items-center gap-2 rounded-md border border-input bg-background px-3">
                                            <Search className="size-4 shrink-0 text-muted-foreground" />
                                            <Input
                                                value={productSearch}
                                                onChange={(event) => {
                                                    setProductSearch(event.target.value)
                                                    setFocusedProductId(null)
                                                }}
                                                placeholder="Search by product name or SKU"
                                                className="h-10 border-0 px-0 shadow-none focus-visible:ring-0"
                                                disabled={isSubmitting}
                                            />
                                            {productsLoading ? <Loader2 className="size-4 animate-spin text-muted-foreground" /> : null}
                                        </div>

                                        {productsError ? (
                                            <div className="mt-3 flex min-h-40 flex-col items-center justify-center gap-2 rounded-md border border-dashed bg-background p-4 text-center">
                                                <AlertCircle className="size-5 text-red-600" />
                                                <p className="text-sm font-semibold text-foreground">Could not load products</p>
                                                <p className="text-xs text-muted-foreground">{productsError}</p>
                                            </div>
                                        ) : productsLoading && products.length === 0 ? (
                                            <div className="mt-3 flex min-h-40 items-center justify-center gap-2 text-sm font-medium text-muted-foreground">
                                                <Loader2 className="size-4 animate-spin" />
                                                Loading products...
                                            </div>
                                        ) : !productSearch.trim() ? (
                                            <div className="mt-3 flex min-h-40 flex-col items-center justify-center gap-2 rounded-md border border-dashed bg-background p-4 text-center">
                                                <Search className="size-5 text-muted-foreground" />
                                                <p className="text-sm font-semibold text-foreground">Search to find products</p>
                                                <p className="text-xs text-muted-foreground">Enter a product name or SKU. Products are not shown by default.</p>
                                            </div>
                                        ) : products.length === 0 ? (
                                            <div className="mt-3 flex min-h-40 flex-col items-center justify-center gap-2 rounded-md border border-dashed bg-background p-4 text-center">
                                                <ShoppingBag className="size-5 text-muted-foreground" />
                                                <p className="text-sm font-semibold text-foreground">No products found</p>
                                                <p className="text-xs text-muted-foreground">Try another product name or SKU.</p>
                                            </div>
                                        ) : (
                                            <div className="mt-3 min-w-0 space-y-2">
                                                <div className="grid min-w-0 gap-2">
                                                    {visibleProducts.map((product) => (
                                                        <ProductSearchRow
                                                            key={product._id}
                                                            product={product}
                                                            active={product._id === focusedProductId}
                                                            onFocus={() => setFocusedProductId(product._id)}
                                                            onAddProduct={handleAddProduct}
                                                        />
                                                    ))}
                                                </div>

                                                {products.length > visibleProducts.length ? (
                                                    <p className="px-1 text-xs font-medium text-muted-foreground">
                                                        Showing the first {visibleProducts.length} matches. Keep typing to narrow the result.
                                                    </p>
                                                ) : null}

                                                {focusedProduct?.type === "VARIABLE" ? (
                                                    <VariantChooser
                                                        product={focusedProduct}
                                                        onAddProduct={handleAddProduct}
                                                    />
                                                ) : null}
                                            </div>
                                        )}
                                    </div>

                                    <div className="min-w-0 rounded-lg border border-border bg-background">
                                        <div className="border-b px-3 py-3">
                                            <h4 className="text-sm font-semibold text-foreground">Selected Items</h4>
                                            <p className="mt-1 text-xs font-medium text-muted-foreground">
                                                Quantity and stock are checked before creating.
                                            </p>
                                        </div>

                                        {lineDetails.length === 0 ? (
                                            <div className="flex min-h-56 flex-col items-center justify-center gap-2 p-4 text-center">
                                                <PackagePlus className="size-5 text-muted-foreground" />
                                                <p className="text-sm font-semibold text-foreground">No items yet</p>
                                                <p className="text-xs text-muted-foreground">Add products from the search results.</p>
                                            </div>
                                        ) : (
                                            <div className="max-h-[28rem] min-w-0 divide-y overflow-y-auto">
                                                {lineDetails.map((line) => (
                                                    <SelectedLineCard
                                                        key={line.id}
                                                        line={line}
                                                        onQuantityChange={(quantity) => updateLineQuantity(line.id, quantity)}
                                                        onRemove={() => removeLine(line.id)}
                                                        disabled={isSubmitting}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </section>

                            <Separator />

                            <section className="space-y-3">
                                <h3 className="text-sm font-semibold text-foreground">Delivery Address</h3>
                                <div className="grid gap-3 md:grid-cols-3">
                                    <div className="space-y-2">
                                        <Label htmlFor="phone-order-district">District</Label>
                                        <Input
                                            id="phone-order-district"
                                            value={district}
                                            onChange={(event) => setDistrict(event.target.value)}
                                            placeholder="District"
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone-order-city">City</Label>
                                        <Input
                                            id="phone-order-city"
                                            value={city}
                                            onChange={(event) => setCity(event.target.value)}
                                            placeholder="Optional"
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone-order-area">Area</Label>
                                        <Input
                                            id="phone-order-area"
                                            value={area}
                                            onChange={(event) => setArea(event.target.value)}
                                            placeholder="Optional"
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                    <div className="space-y-2 md:col-span-3">
                                        <Label htmlFor="phone-order-address">Address</Label>
                                        <Textarea
                                            id="phone-order-address"
                                            value={addressLine}
                                            onChange={(event) => setAddressLine(event.target.value)}
                                            placeholder="House, road, landmark"
                                            rows={3}
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                    <div className="space-y-2 md:col-span-3">
                                        <Label htmlFor="phone-order-customer-note">Customer note</Label>
                                        <Textarea
                                            id="phone-order-customer-note"
                                            value={customerNotes}
                                            onChange={(event) => setCustomerNotes(event.target.value)}
                                            placeholder="Optional delivery note"
                                            rows={2}
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                </div>
                            </section>
                        </div>

                        <aside className="space-y-4 xl:sticky xl:top-0 xl:self-start">
                            <section className="rounded-lg border border-border bg-background p-4">
                                <h3 className="text-sm font-semibold text-foreground">Order Summary</h3>
                                <div className="mt-4 space-y-3 text-sm">
                                    <SummaryRow label="Items" value={formatCurrency(itemsSubtotal)} />
                                    <SummaryRow label="Delivery" value={formatCurrency(shippingCost)} />
                                    <Separator />
                                    <SummaryRow label="Estimated total" value={formatCurrency(estimatedTotal)} strong />
                                </div>
                                <p className="mt-3 text-xs font-medium text-muted-foreground">
                                    Coupon totals are finalized by the server after stock validation.
                                </p>
                            </section>

                            <section className="rounded-lg border border-border bg-background p-4">
                                <div className="space-y-3">
                                    <div className="space-y-2">
                                        <Label htmlFor="phone-order-coupon">Coupon</Label>
                                        <Input
                                            id="phone-order-coupon"
                                            value={couponCode}
                                            onChange={(event) => setCouponCode(event.target.value)}
                                            placeholder="Optional"
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone-order-internal-note">Internal note</Label>
                                        <Textarea
                                            id="phone-order-internal-note"
                                            value={internalNotes}
                                            onChange={(event) => setInternalNotes(event.target.value)}
                                            placeholder="Call details or confirmation note"
                                            rows={5}
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                    <div className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm font-semibold text-green-700">
                                        Cash on Delivery
                                    </div>
                                </div>
                            </section>

                            <div className={cn(
                                "rounded-lg border px-3 py-2 text-xs font-medium",
                                canSubmit ? "border-green-200 bg-green-50 text-green-700" : "border-orange-200 bg-orange-50 text-orange-700"
                            )}>
                                {hasStockIssue
                                    ? "Adjust stock quantities before creating the order."
                                    : hasIncompleteLine
                                        ? "Some selected item details are incomplete."
                                        : validLines.length === 0
                                            ? "Add at least one product."
                                            : "Ready for COD order creation."}
                            </div>
                        </aside>
                    </div>
                </div>

                <SheetFooter className="px-5 py-4 sm:px-6">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                    <Button type="button" onClick={handleSubmit} disabled={!canSubmit}>
                        {isSubmitting ? (
                            <>
                                <Loader2 className="size-4 animate-spin" />
                                Creating...
                            </>
                        ) : (
                            <>
                                <PackagePlus className="size-4" />
                                Create order
                            </>
                        )}
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    )
}

function ProductSearchRow({
    product,
    active,
    onFocus,
    onAddProduct,
}: {
    product: IProduct
    active: boolean
    onFocus: () => void
    onAddProduct: (product: IProduct, variant?: IProductVariant) => void
}) {
    const stock = getProductAvailableStock(product)
    const price = getProductStartingPrice(product)
    const sku = getProductSku(product)

    return (
        <article
            className={cn(
                "grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md border bg-background px-3 py-2.5",
                active ? "border-black ring-2 ring-black/10" : "border-border"
            )}
        >
            <button
                type="button"
                className="flex min-w-0 items-center gap-3 text-left"
                onClick={product.type === "VARIABLE" ? onFocus : undefined}
            >
                <Image
                    src={getProductImage(product)}
                    alt={product.name}
                    width={48}
                    height={48}
                    className="size-12 shrink-0 rounded-md border border-border bg-muted object-cover"
                />
                <div className="grid min-w-0 gap-1">
                    <p className="truncate text-sm font-semibold text-foreground">{product.name}</p>
                    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-muted-foreground">
                        <span>{product.type === "VARIABLE" ? "Variable" : "Simple"}</span>
                        <span className="font-mono">{sku}</span>
                        <span>{formatCurrency(price)}</span>
                        <span>{stock} available</span>
                    </div>
                </div>
            </button>

            {product.type === "VARIABLE" ? (
                <Button type="button" size="sm" variant={active ? "default" : "outline"} onClick={onFocus}>
                    Choose
                </Button>
            ) : (
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onAddProduct(product)}
                    disabled={stock < 1 || price <= 0}
                >
                    <Plus className="size-4" />
                    Add
                </Button>
            )}
        </article>
    )
}

function VariantChooser({
    product,
    onAddProduct,
}: {
    product: IProduct
    onAddProduct: (product: IProduct, variant?: IProductVariant) => void
}) {
    const variants = (product.variants || []).filter((variant) => variant.is_active)

    return (
        <div className="rounded-md border border-black/20 bg-background p-3 shadow-xs">
            <div className="mb-3 flex min-w-0 items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    <Image
                        src={getProductImage(product)}
                        alt={product.name}
                        width={44}
                        height={44}
                        className="size-11 shrink-0 rounded-md border border-border bg-muted object-cover"
                    />
                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{product.name}</p>
                        <p className="mt-1 text-xs font-medium text-muted-foreground">Choose a variant to add</p>
                    </div>
                </div>
                <span className="shrink-0 rounded-md border border-border bg-muted/50 px-2 py-1 text-xs font-semibold text-muted-foreground">
                    {variants.length} variant{variants.length !== 1 ? "s" : ""}
                </span>
            </div>

            {variants.length === 0 ? (
                <div className="rounded-md border border-dashed bg-muted/40 px-3 py-2 text-xs font-medium text-muted-foreground">
                    No active variants
                </div>
            ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                    {variants.slice(0, 12).map((variant) => (
                        <button
                            key={variant._id}
                            type="button"
                            className="grid min-w-0 gap-1 rounded-md border border-border bg-muted/20 px-3 py-2 text-left transition-colors hover:border-black hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
                            onClick={() => onAddProduct(product, variant)}
                            disabled={variant.stock_quantity < 1 || Number(variant.price || 0) <= 0}
                        >
                            <span className="truncate text-xs font-semibold text-foreground">{getVariantLabel(variant)}</span>
                            <span className="text-xs font-medium text-muted-foreground">
                                <span className="font-mono">{variant.sku || "No SKU"}</span> / {formatCurrency(variant.price)} / {variant.stock_quantity} stock
                            </span>
                        </button>
                    ))}
                </div>
            )}

            {variants.length > 12 ? (
                <p className="mt-2 text-xs font-medium text-muted-foreground">
                    Showing 12 variants. Search more specifically to narrow this product.
                </p>
            ) : null}
        </div>
    )
}

function SelectedLineCard({
    line,
    onQuantityChange,
    onRemove,
    disabled,
}: {
    line: DraftLineDetails
    onQuantityChange: (quantity: number) => void
    onRemove: () => void
    disabled: boolean
}) {
    return (
        <article className="p-3">
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                    <Image
                        src={getProductImage(line.product)}
                        alt={line.product?.name || "Selected product"}
                        width={48}
                        height={48}
                        className="size-12 shrink-0 rounded-md border border-border bg-muted object-cover"
                    />
                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{line.product?.name || "Unknown product"}</p>
                        {line.variant ? (
                            <p className="mt-1 truncate text-xs font-medium text-muted-foreground">{getVariantLabel(line.variant)}</p>
                        ) : null}
                        <p className="mt-1 truncate text-xs font-medium text-muted-foreground">
                            SKU <span className="font-mono">{getProductSku(line.product, line.variant)}</span>
                        </p>
                    </div>
                </div>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="size-8 shrink-0 text-muted-foreground hover:text-red-600"
                    onClick={onRemove}
                    disabled={disabled}
                >
                    <Trash2 className="size-4" />
                    <span className="sr-only">Remove item</span>
                </Button>
            </div>

            <div className="mt-3 flex items-center justify-between gap-3">
                <div className="flex h-9 items-center rounded-md border border-input bg-background">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="h-8 rounded-r-none"
                        onClick={() => onQuantityChange(line.quantity - 1)}
                        disabled={disabled || line.quantity <= 1}
                    >
                        <Minus className="size-4" />
                    </Button>
                    <Input
                        type="number"
                        min={1}
                        value={line.quantity}
                        onChange={(event) => onQuantityChange(Number(event.target.value))}
                        className="h-8 w-14 border-0 px-1 text-center shadow-none focus-visible:ring-0"
                        disabled={disabled}
                    />
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="h-8 rounded-l-none"
                        onClick={() => onQuantityChange(line.quantity + 1)}
                        disabled={disabled || line.quantity >= line.stock}
                    >
                        <Plus className="size-4" />
                    </Button>
                </div>

                <div className="text-right">
                    <p className="text-sm font-semibold text-foreground">{formatCurrency(line.lineTotal)}</p>
                    <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                        {formatCurrency(line.unitPrice)} each
                    </p>
                </div>
            </div>

            <div className={cn(
                "mt-2 text-xs font-medium",
                line.hasStockIssue ? "text-red-600" : "text-muted-foreground"
            )}>
                {line.hasStockIssue ? "Quantity exceeds available stock" : `${line.stock} available`}
            </div>
        </article>
    )
}

function SummaryRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
    return (
        <div className={cn("flex justify-between gap-3", strong && "text-base")}>
            <span className={cn("text-muted-foreground", strong && "font-semibold text-foreground")}>{label}</span>
            <span className={cn("font-medium text-foreground", strong && "font-semibold")}>{value}</span>
        </div>
    )
}
