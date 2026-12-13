"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { IVariant, IVariantFormData, IVariantUpdateData } from "@/types/variant"
import { fetchVariants, createVariant, updateVariant, deleteVariant } from "@/lib/api/variants"
import { DashboardPage, DashboardPageHeader, PageLayout } from "@/components/shared"
import { LoadingState, EmptyState, DeleteConfirmationDialog } from "@/components/shared"
import { VariantAddSheet, VariantEditSheet, VariantList } from "@/components/variant"
import { ColorsIcon } from "@hugeicons/core-free-icons"

export default function VariantsPage() {
    const [variants, setVariants] = useState<IVariant[]>([])
    const [loading, setLoading] = useState(true)
    const [isAddSheetOpen, setIsAddSheetOpen] = useState(false)
    const [isEditSheetOpen, setIsEditSheetOpen] = useState(false)
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
    const [selectedVariant, setSelectedVariant] = useState<IVariant | null>(null)
    const [formSubmitting, setFormSubmitting] = useState(false)

    // Add form state
    const [addForm, setAddForm] = useState<IVariantFormData>({
        name: "",
        values: [],
    })
    const [newValue, setNewValue] = useState("")

    // Edit form state
    const [editForm, setEditForm] = useState<IVariantUpdateData>({
        values: [],
    })
    const [editNewValue, setEditNewValue] = useState("")

    useEffect(() => {
        loadVariants()
    }, [])

    const loadVariants = async () => {
        try {
            setLoading(true)
            const data = await fetchVariants()
            setVariants(data)
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load variants")
        } finally {
            setLoading(false)
        }
    }

    const handleAddVariant = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!addForm.name.trim()) {
            toast.error("Variant name is required")
            return
        }

        if (addForm.values.length === 0) {
            toast.error("At least one variant value is required")
            return
        }

        try {
            setFormSubmitting(true)
            await createVariant(addForm)
            toast.success("Variant created successfully")
            setIsAddSheetOpen(false)
            setAddForm({ name: "", values: [] })
            setNewValue("")
            loadVariants()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to create variant")
        } finally {
            setFormSubmitting(false)
        }
    }

    const handleEditVariant = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!selectedVariant) return

        if (editForm.values.length === 0) {
            toast.error("At least one variant value is required")
            return
        }

        try {
            setFormSubmitting(true)
            await updateVariant(selectedVariant._id, editForm)
            toast.success("Variant updated successfully")
            setIsEditSheetOpen(false)
            setSelectedVariant(null)
            loadVariants()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to update variant")
        } finally {
            setFormSubmitting(false)
        }
    }

    const handleDeleteVariant = async () => {
        if (!selectedVariant) return

        try {
            setFormSubmitting(true)
            await deleteVariant(selectedVariant._id)
            toast.success("Variant deleted successfully")
            setIsDeleteDialogOpen(false)
            setSelectedVariant(null)
            loadVariants()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to delete variant")
        } finally {
            setFormSubmitting(false)
        }
    }

    const openEditSheet = (variant: IVariant) => {
        setSelectedVariant(variant)
        setEditForm({
            values: [...variant.values],
        })
        setEditNewValue("")
        setIsEditSheetOpen(true)
    }

    const openDeleteDialog = (variant: IVariant) => {
        setSelectedVariant(variant)
        setIsDeleteDialogOpen(true)
    }

    const addValue = () => {
        if (!newValue.trim()) return
        if (addForm.values.includes(newValue.trim())) {
            toast.error("Value already exists")
            return
        }
        setAddForm(prev => ({ ...prev, values: [...prev.values, newValue.trim()] }))
        setNewValue("")
    }

    const removeValue = (index: number) => {
        setAddForm(prev => ({ ...prev, values: prev.values.filter((_, i) => i !== index) }))
    }

    const addEditValue = () => {
        if (!editNewValue.trim()) return
        if (editForm.values.includes(editNewValue.trim())) {
            toast.error("Value already exists")
            return
        }
        setEditForm(prev => ({ ...prev, values: [...prev.values, editNewValue.trim()] }))
        setEditNewValue("")
    }

    const removeEditValue = (index: number) => {
        setEditForm(prev => ({ ...prev, values: prev.values.filter((_, i) => i !== index) }))
    }

    return (
        <PageLayout>
            <DashboardPage className="@container/main">
                    <DashboardPageHeader
                        title="Variants"
                        description="Manage reusable product attributes like colors, sizes, fits, and other options."
                        icon={ColorsIcon}
                        meta={`${variants.length} variant type${variants.length === 1 ? "" : "s"}`}
                        actions={
                        <VariantAddSheet
                            open={isAddSheetOpen}
                            onOpenChange={(open) => {
                                setIsAddSheetOpen(open)
                                if (!open) {
                                    setAddForm({ name: "", values: [] })
                                    setNewValue("")
                                }
                            }}
                            onSubmit={handleAddVariant}
                            form={addForm}
                            onFormChange={setAddForm}
                            newValue={newValue}
                            onNewValueChange={setNewValue}
                            onAddValue={addValue}
                            onRemoveValue={removeValue}
                            isSubmitting={formSubmitting}
                        />
                        }
                    />

                    {/* Variants List */}
                    <div className="dashboard-panel">
                        {/* Header */}
                        <div className="hidden items-center gap-3 border-b bg-muted/50 px-4 py-3 text-sm font-medium text-muted-foreground md:flex">
                            <div className="flex-1">Variant Name</div>
                            <div className="flex-1 hidden md:block">Values</div>
                            <div className="hidden md:block w-24 text-right shrink-0">Count</div>
                            <div className="w-20 shrink-0 text-right">Actions</div>
                        </div>

                        {loading ? (
                            <LoadingState />
                        ) : variants.length === 0 ? (
                            <EmptyState
                                title="No variants found"
                                description="Create variants to define product attributes"
                                actionLabel="Add Your First Variant"
                                onAction={() => setIsAddSheetOpen(true)}
                                icon={ColorsIcon}
                            />
                        ) : (
                            <VariantList
                                variants={variants}
                                onEdit={openEditSheet}
                                onDelete={openDeleteDialog}
                            />
                        )}
                    </div>
            </DashboardPage>

            <VariantEditSheet
                open={isEditSheetOpen}
                onOpenChange={setIsEditSheetOpen}
                onSubmit={handleEditVariant}
                form={editForm}
                onFormChange={setEditForm}
                newValue={editNewValue}
                onNewValueChange={setEditNewValue}
                onAddValue={addEditValue}
                onRemoveValue={removeEditValue}
                isSubmitting={formSubmitting}
                selectedVariant={selectedVariant}
            />

            <DeleteConfirmationDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                title="Delete Variant"
                description={`Are you sure you want to delete "${selectedVariant?.name}"? This action cannot be undone.`}
                isSubmitting={formSubmitting}
                onConfirm={handleDeleteVariant}
                warningMessage={selectedVariant && selectedVariant.values.length > 0
                    ? `This will also delete ${selectedVariant.values.length} associated value${selectedVariant.values.length > 1 ? 's' : ''}.`
                    : undefined
                }
            />
        </PageLayout>
    )
}
