"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import { HugeiconsIcon } from "@hugeicons/react"
import {
    ArrowLeft01Icon,
    BlockedIcon,
    CalendarIcon,
    Call02Icon,
    Mail01Icon,
    SecurityBlockIcon,
    ShieldUserIcon,
    UserIcon,
    UserUnlock01Icon,
} from "@hugeicons/core-free-icons"
import { PageLayout } from "@/components/shared"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { fetchCustomerById, updateCustomerStatus } from "@/lib/api/customers"
import { CustomerStatus, ICustomer } from "@/types/customer"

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

function statusLabel(status: CustomerStatus) {
    return status === "BLOCKED" ? "Blocked" : "Active"
}

function DetailRow({ label, value }: { label: string; value?: string | null }) {
    return (
        <div className="flex flex-col gap-1 border-b py-3 last:border-b-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <span className="text-sm text-muted-foreground">{label}</span>
            <span className="break-words text-sm font-medium sm:max-w-[65%] sm:text-right">{value || "Not set"}</span>
        </div>
    )
}

function CustomerDetailsSkeleton() {
    return (
        <PageLayout>
            <div className="dashboard-page">
                <Skeleton className="h-8 w-32" />
                <section className="rounded-lg border bg-card p-5">
                    <div className="flex items-start gap-4">
                        <Skeleton className="size-16 rounded-full" />
                        <div className="flex-1 space-y-3">
                            <Skeleton className="h-7 w-56" />
                            <Skeleton className="h-4 w-72" />
                        </div>
                    </div>
                </section>
                <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
                    <Skeleton className="h-80 rounded-lg" />
                    <Skeleton className="h-80 rounded-lg" />
                </div>
            </div>
        </PageLayout>
    )
}

export default function CustomerDetailsPage() {
    const params = useParams()
    const router = useRouter()
    const customerId = params.id as string
    const [customer, setCustomer] = useState<ICustomer | null>(null)
    const [loading, setLoading] = useState(true)
    const [isUpdating, setIsUpdating] = useState(false)
    const [confirmOpen, setConfirmOpen] = useState(false)

    useEffect(() => {
        const loadCustomer = async () => {
            try {
                setLoading(true)
                setCustomer(await fetchCustomerById(customerId))
            } catch (error) {
                toast.error(error instanceof Error ? error.message : "Failed to load customer")
            } finally {
                setLoading(false)
            }
        }

        loadCustomer()
    }, [customerId])

    const nextStatus: CustomerStatus = customer?.status === "BLOCKED" ? "ACTIVE" : "BLOCKED"
    const isBlocking = nextStatus === "BLOCKED"

    const handleStatusUpdate = async () => {
        if (!customer) return

        try {
            setIsUpdating(true)
            const updatedCustomer = await updateCustomerStatus(customer._id, nextStatus)
            setCustomer(updatedCustomer)
            setConfirmOpen(false)
            toast.success(updatedCustomer.status === "BLOCKED" ? "Customer blocked" : "Customer unblocked")
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to update customer status")
        } finally {
            setIsUpdating(false)
        }
    }

    if (loading) return <CustomerDetailsSkeleton />

    if (!customer) {
        return (
            <PageLayout>
                <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
                    <div className="flex size-14 items-center justify-center rounded-md border bg-muted/40">
                        <HugeiconsIcon icon={UserIcon} strokeWidth={2} className="size-7 text-muted-foreground" />
                    </div>
                    <div>
                        <h1 className="text-xl font-semibold">Customer not found</h1>
                        <p className="text-sm text-muted-foreground">The customer may have been removed or you may not have access.</p>
                    </div>
                    <Button variant="outline" onClick={() => router.push("/dashboard/customers")}>
                        Back to customers
                    </Button>
                </div>
            </PageLayout>
        )
    }

    return (
        <PageLayout>
            <div className="dashboard-page">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <Button variant="outline" size="sm" className="w-fit rounded-md border" onClick={() => router.push("/dashboard/customers")}>
                        <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="size-4" />
                        Customers
                    </Button>
                    <Button
                        variant={customer.status === "BLOCKED" ? "default" : "destructive"}
                        onClick={() => setConfirmOpen(true)}
                        disabled={isUpdating}
                        className="w-fit"
                    >
                        <HugeiconsIcon
                            icon={customer.status === "BLOCKED" ? UserUnlock01Icon : SecurityBlockIcon}
                            strokeWidth={2}
                            className="size-4"
                        />
                        {customer.status === "BLOCKED" ? "Unblock customer" : "Block customer"}
                    </Button>
                </div>

                <section className="overflow-hidden rounded-lg border bg-card">
                    <div className="border-b bg-muted/30 p-5">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div className="flex items-start gap-4">
                                <div className="size-16 shrink-0 overflow-hidden rounded-full border bg-background flex items-center justify-center">
                                    {customer.profile_picture ? (
                                        <img src={customer.profile_picture} alt={customer.name} className="h-full w-full object-cover" />
                                    ) : (
                                        <HugeiconsIcon icon={UserIcon} strokeWidth={2} className="size-8 text-muted-foreground" />
                                    )}
                                </div>
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h1 className="text-2xl font-semibold tracking-normal">{customer.name}</h1>
                                        <Badge variant={customer.status === "BLOCKED" ? "destructive" : "default"} className="gap-1 text-xs">
                                            {customer.status === "BLOCKED" ? (
                                                <>
                                                    <HugeiconsIcon icon={BlockedIcon} strokeWidth={2} className="size-3" />
                                                    Blocked
                                                </>
                                            ) : (
                                                "Active"
                                            )}
                                        </Badge>
                                    </div>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {customer.auth_provider === "GOOGLE" ? "Google account" : "Email account"} created {formatDate(customer.created_at)}
                                    </p>
                                </div>
                            </div>
                            <div className="rounded-md border bg-background p-3 text-sm lg:min-w-[320px]">
                                <div className="flex items-center gap-2 font-medium">
                                    <HugeiconsIcon icon={ShieldUserIcon} strokeWidth={2} className="size-4 text-muted-foreground" />
                                    Access control
                                </div>
                                <p className="mt-2 text-muted-foreground">
                                    {customer.status === "BLOCKED"
                                        ? "This customer cannot log in, use customer-only endpoints, or place orders while blocked."
                                        : "This customer can currently log in and use customer checkout features."}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
                    <section className="rounded-lg border bg-card p-5">
                        <div className="flex items-start gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/40">
                                <HugeiconsIcon icon={UserIcon} strokeWidth={2} className="size-4 text-muted-foreground" />
                            </div>
                            <div>
                                <h2 className="text-base font-semibold">Customer details</h2>
                                <p className="text-sm text-muted-foreground">Profile and contact information.</p>
                            </div>
                        </div>
                        <div className="mt-4">
                            <DetailRow label="Name" value={customer.name} />
                            <DetailRow label="Email" value={customer.email} />
                            <DetailRow label="Phone" value={customer.phone} />
                            <DetailRow label="Auth provider" value={customer.auth_provider === "GOOGLE" ? "Google" : "Email/password"} />
                            <DetailRow label="Customer ID" value={customer._id} />
                        </div>
                    </section>

                    <section className="rounded-lg border bg-card p-5">
                        <div className="flex items-start gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/40">
                                <HugeiconsIcon icon={CalendarIcon} strokeWidth={2} className="size-4 text-muted-foreground" />
                            </div>
                            <div>
                                <h2 className="text-base font-semibold">Activity</h2>
                                <p className="text-sm text-muted-foreground">Account timestamps.</p>
                            </div>
                        </div>
                        <div className="mt-4">
                            <DetailRow label="Joined" value={formatDate(customer.created_at)} />
                            <DetailRow label="Last login" value={formatDate(customer.last_login_at)} />
                            <DetailRow label="Updated" value={formatDate(customer.updated_at)} />
                            <DetailRow label="Status" value={statusLabel(customer.status)} />
                        </div>
                    </section>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg border bg-card p-4">
                        <div className="flex items-center gap-2 text-sm font-medium">
                            <HugeiconsIcon icon={Mail01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
                            Email
                        </div>
                        <p className="mt-2 break-all text-sm text-muted-foreground">{customer.email || "Not set"}</p>
                    </div>
                    <div className="rounded-lg border bg-card p-4">
                        <div className="flex items-center gap-2 text-sm font-medium">
                            <HugeiconsIcon icon={Call02Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
                            Phone
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground">{customer.phone || "Not set"}</p>
                    </div>
                </div>
            </div>

            <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{isBlocking ? "Block this customer?" : "Unblock this customer?"}</DialogTitle>
                        <DialogDescription>
                            {isBlocking
                                ? "Blocked customers cannot log in, access customer account data, or place orders until an admin unblocks them."
                                : "Unblocking restores customer login, account access, and ordering permissions."}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setConfirmOpen(false)} disabled={isUpdating}>
                            Cancel
                        </Button>
                        <Button
                            variant={isBlocking ? "destructive" : "default"}
                            onClick={handleStatusUpdate}
                            disabled={isUpdating}
                        >
                            <HugeiconsIcon icon={isBlocking ? SecurityBlockIcon : UserUnlock01Icon} strokeWidth={2} className="size-4" />
                            {isUpdating ? "Updating..." : isBlocking ? "Block customer" : "Unblock customer"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </PageLayout>
    )
}
