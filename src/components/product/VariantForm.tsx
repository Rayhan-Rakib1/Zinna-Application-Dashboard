import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { HugeiconsIcon } from "@hugeicons/react"
import { Loading03Icon, Tag01Icon, PencilEdit02Icon as EditIcon } from "@hugeicons/core-free-icons"
import { toast } from "sonner"
import { IProductVariantInput, IVariantItem } from "@/types/product"
import { IVariant } from "@/types/variant"
import { fetchVariants } from "@/lib/api/variants"
import { cn } from "@/lib/utils"
import { CustomFormField, FormFieldType } from "@/components/shared"

interface VariantFormProps {
    variants: IProductVariantInput[];
    onChange: (variants: IProductVariantInput[]) => void;
}

export function VariantForm({ variants, onChange }: VariantFormProps) {
    const [availableVariants, setAvailableVariants] = useState<IVariant[]>([]);
    const [selectedVariantIds, setSelectedVariantIds] = useState<string[]>([]);
    const [selectedValuesMap, setSelectedValuesMap] = useState<Record<string, string[]>>({});
    const [isCombinationLocked, setIsCombinationLocked] = useState(false);
    const [isLoadingVariants, setIsLoadingVariants] = useState(false);
    const [isAddingVariant, setIsAddingVariant] = useState(false);
    const initialLockApplied = useRef(false);
    const [newVariantValues, setNewVariantValues] = useState<Record<string, string>>({});
    const [editingVariantIndex, setEditingVariantIndex] = useState<number | null>(null);
    const [editingVariantValues, setEditingVariantValues] = useState<Record<string, string>>({});

    // Fetch available variants from Variant Management on mount
    useEffect(() => {
        const loadVariants = async () => {
            setIsLoadingVariants(true);
            try {
                const data = await fetchVariants();
                setAvailableVariants(data);
            } catch (error) {
                toast.error(error instanceof Error ? error.message : "Failed to load variants");
            } finally {
                setIsLoadingVariants(false);
            }
        };
        loadVariants();
    }, []);

    // Restore locked state from existing variants (only once on mount)
    useEffect(() => {
        if (initialLockApplied.current || variants.length === 0) return;
        if (availableVariants.length === 0) return;

        initialLockApplied.current = true;

        const variantNames = new Set<string>();
        variants.forEach(v => {
            v.variant.forEach(item => {
                if (item.name) variantNames.add(item.name);
            });
        });

        if (variantNames.size === 0) return;

        const matchedVariantIds: string[] = [];
        const valuesMap: Record<string, string[]> = {};

        variantNames.forEach(name => {
            const matchedVariant = availableVariants.find(av => av.name === name);
            if (matchedVariant) {
                matchedVariantIds.push(matchedVariant._id);
                const allValues = new Set<string>();
                variants.forEach(v => {
                    v.variant.forEach(item => {
                        if (item.name === name && item.value) {
                            allValues.add(item.value);
                        }
                    });
                });
                valuesMap[matchedVariant._id] = Array.from(allValues);
            }
        });

        if (matchedVariantIds.length > 0) {
            setSelectedVariantIds(matchedVariantIds);
            setSelectedValuesMap(valuesMap);
            setIsCombinationLocked(true);
        }
    }, [variants, availableVariants]);

    // Toggle variant selection
    const toggleVariantSelection = (variantId: string) => {
        if (isCombinationLocked) return;

        setSelectedVariantIds(prev => {
            if (prev.includes(variantId)) {
                const newMap = { ...selectedValuesMap };
                delete newMap[variantId];
                setSelectedValuesMap(newMap);
                return prev.filter(id => id !== variantId);
            } else {
                const variant = availableVariants.find(v => v._id === variantId);
                if (variant) {
                    setSelectedValuesMap(prevMap => ({
                        ...prevMap,
                        [variantId]: [...variant.values]
                    }));
                }
                return [...prev, variantId];
            }
        });
    };

    // Toggle value selection for a variant
    const toggleValueSelection = (variantId: string, value: string) => {
        if (isCombinationLocked) return;

        setSelectedValuesMap(prev => {
            const currentValues = prev[variantId] || [];
            if (currentValues.includes(value)) {
                return {
                    ...prev,
                    [variantId]: currentValues.filter(v => v !== value)
                };
            } else {
                return {
                    ...prev,
                    [variantId]: [...currentValues, value]
                };
            }
        });
    };

    // Lock the combination
    const lockCombination = () => {
        if (selectedVariantIds.length === 0) {
            toast.error("Please select at least one variant");
            return;
        }

        for (const variantId of selectedVariantIds) {
            const values = selectedValuesMap[variantId] || [];
            if (values.length === 0) {
                const variant = availableVariants.find(v => v._id === variantId);
                toast.error(`Please select at least one value for ${variant?.name || 'variant'}`);
                return;
            }
        }

        setIsCombinationLocked(true);
        if (variants.length === 0) {
            setIsAddingVariant(true);
        }
        toast.success(`${selectedVariantIds.length} variants locked. You can now create product variants.`);
    };

    // Unlock combination to allow changes
    const unlockCombination = () => {
        setIsCombinationLocked(false);
        setIsAddingVariant(false);
        setNewVariantValues({});
        setEditingVariantIndex(null);
        setEditingVariantValues({});
        toast.info("Combination unlocked. You can now modify variant selection.");
    };

    // Start adding a new variant
    const startAddVariant = () => {
        setEditingVariantIndex(null);
        setEditingVariantValues({});
        setNewVariantValues({});
        setIsAddingVariant(true);
    };

    // Cancel adding variant
    const cancelAddVariant = () => {
        setIsAddingVariant(false);
        setNewVariantValues({});
    };

    // Helper to check if two variant combinations are the same
    const isDuplicateCombination = (newItems: IVariantItem[], existingVariants: IProductVariantInput[], excludeIndex?: number): boolean => {
        return existingVariants.some((existing, index) => {
            if (index === excludeIndex) return false;
            if (existing.variant.length !== newItems.length) return false;
            return newItems.every(newItem =>
                existing.variant.some(existingItem =>
                    existingItem.name === newItem.name && existingItem.value === newItem.value
                )
            );
        });
    };

    const buildVariantItems = (draftValues: Record<string, string>): IVariantItem[] => {
        return selectedVariantIds.reduce<IVariantItem[]>((items, variantId) => {
            const variant = availableVariants.find(v => v._id === variantId);
            if (variant) {
                items.push({
                    name: variant.name,
                    value: draftValues[variantId] || '',
                });
            }
            return items;
        }, []);
    };

    const buildVariantFromDraft = (draftValues: Record<string, string>, variantItems: IVariantItem[]): IProductVariantInput => ({
        sku: draftValues['sku'] || '',
        cost_price: parseFloat(draftValues['cost_price'] || '0'),
        price: parseFloat(draftValues['price'] || '0'),
        compare_at_price: draftValues['compare_at_price'] ? parseFloat(draftValues['compare_at_price']) : undefined,
        stock_quantity: parseInt(draftValues['stock_quantity'] || '0'),
        variant: variantItems,
        is_active: draftValues['is_active'] !== 'false'
    });

    const validateVariantDraft = (draftValues: Record<string, string>, excludeIndex?: number) => {
        for (const variantId of selectedVariantIds) {
            if (!draftValues[variantId]) {
                const variant = availableVariants.find(v => v._id === variantId);
                toast.error(`Please select a value for ${variant?.name || 'variant'}`);
                return null;
            }
        }

        if (!draftValues['sku']?.trim()) {
            toast.error("SKU is required");
            return null;
        }

        const variantItems = buildVariantItems(draftValues);

        if (isDuplicateCombination(variantItems, variants, excludeIndex)) {
            const combinationDesc = variantItems.map(v => `${v.name}: ${v.value}`).join(', ');
            toast.error(`A variant with this combination already exists (${combinationDesc})`);
            return null;
        }

        return buildVariantFromDraft(draftValues, variantItems);
    };

    // Save the new variant
    const saveNewVariant = () => {
        const newVariant = validateVariantDraft(newVariantValues);
        if (!newVariant) return;
        onChange([...variants, newVariant]);
        setIsAddingVariant(false);
        setNewVariantValues({});
        toast.success("Variant added successfully");
    };

    const startEditVariant = (index: number) => {
        const variant = variants[index];
        const draftValues: Record<string, string> = {
            sku: variant.sku || '',
            cost_price: String(variant.cost_price ?? ''),
            price: String(variant.price ?? ''),
            compare_at_price: typeof variant.compare_at_price === 'number' ? String(variant.compare_at_price) : '',
            stock_quantity: String(variant.stock_quantity ?? 0),
            is_active: variant.is_active === false ? 'false' : 'true'
        };

        selectedVariantIds.forEach(variantId => {
            const selectedVariant = availableVariants.find(v => v._id === variantId);
            const existingValue = variant.variant.find(item => item.name === selectedVariant?.name)?.value;
            draftValues[variantId] = existingValue || '';
        });

        setIsAddingVariant(false);
        setNewVariantValues({});
        setEditingVariantIndex(index);
        setEditingVariantValues(draftValues);
    };

    const cancelEditVariant = () => {
        setEditingVariantIndex(null);
        setEditingVariantValues({});
    };

    const saveEditedVariant = () => {
        if (editingVariantIndex === null) return;
        const updatedVariant = validateVariantDraft(editingVariantValues, editingVariantIndex);
        if (!updatedVariant) return;

        const updated = [...variants];
        updated[editingVariantIndex] = updatedVariant;
        onChange(updated);
        setEditingVariantIndex(null);
        setEditingVariantValues({});
        toast.success("Variant updated successfully");
    };

    // Remove a variant
    const removeVariant = (index: number) => {
        onChange(variants.filter((_, i) => i !== index));
        if (editingVariantIndex === index) {
            cancelEditVariant();
        } else if (editingVariantIndex !== null && editingVariantIndex > index) {
            setEditingVariantIndex(editingVariantIndex - 1);
        }
    };

    // Helper to get available values for a variant that won't create duplicates
    const getAvailableValuesForVariant = (
        variantId: string,
        allValues: string[],
        draftValues: Record<string, string>,
        excludeIndex?: number
    ): string[] => {
        return allValues.filter(value => {
            const testCombination: IVariantItem[] = selectedVariantIds.reduce<IVariantItem[]>((items, id) => {
                const v = availableVariants.find(av => av._id === id);
                if (v) {
                    items.push({
                        name: v.name,
                        value: id === variantId ? value : (draftValues[id] || '')
                    });
                }
                return items;
            }, []);

            const isComplete = testCombination.every(item => item.value !== '');
            if (!isComplete) return true;

            return !isDuplicateCombination(testCombination, variants, excludeIndex);
        });
    };

    const getSelectedVariantsData = (draftValues: Record<string, string>, excludeIndex?: number) => selectedVariantIds.map(variantId => {
        const variant = availableVariants.find(v => v._id === variantId);
        const allValues = selectedValuesMap[variantId] || variant?.values || [];
        return {
            variantId,
            variantName: variant?.name || '',
            availableValues: getAvailableValuesForVariant(variantId, allValues, draftValues, excludeIndex)
        };
    });

    const newVariantSelectedData = getSelectedVariantsData(newVariantValues);

    return (
        <div className="space-y-6">
            {/* Step 1: Variant Selection */}
            <div className="space-y-4">
                <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <Label className="text-base font-medium">1. Select Available Variants</Label>
                        <p className="text-xs text-muted-foreground">
                            Choose which variants from Variant Management this product will use
                        </p>
                    </div>
                    {isCombinationLocked && (
                        <Badge variant="default" className="gap-1">
                            <HugeiconsIcon icon={Tag01Icon} strokeWidth={2} className="size-3" />
                            Locked
                        </Badge>
                    )}
                </div>

                {isLoadingVariants ? (
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <HugeiconsIcon icon={Loading03Icon} strokeWidth={2} className="size-4 animate-spin" />
                        <span className="text-sm">Loading available variants...</span>
                    </div>
                ) : availableVariants.length === 0 ? (
                    <div className="text-center py-6 border-2 border-dashed border-muted-foreground/20 rounded-lg bg-muted/30">
                        <p className="text-sm text-muted-foreground">No variants available in Variant Management</p>
                        <p className="text-xs text-muted-foreground mt-1">
                            Go to <strong>Variants</strong> page to create variants first
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {availableVariants.map((variant) => {
                            const isSelected = selectedVariantIds.includes(variant._id);
                            const selectedValues = selectedValuesMap[variant._id] || [];

                            return (
                                <div
                                    key={variant._id}
                                    className={cn(
                                        "border rounded-lg p-4 transition-all",
                                        isSelected ? "border-primary bg-primary/5" : "border-muted-foreground/20",
                                        isCombinationLocked && !isSelected && "opacity-50"
                                    )}
                                >
                                    <div className="flex items-start gap-3">
                                        <Checkbox
                                            checked={isSelected}
                                            onCheckedChange={() => toggleVariantSelection(variant._id)}
                                            disabled={isCombinationLocked}
                                            className="mt-1"
                                        />
                                        <div className="flex-1 space-y-3">
                                            <div>
                                                <Label className="font-medium cursor-pointer" onClick={() => !isCombinationLocked && toggleVariantSelection(variant._id)}>
                                                    {variant.name}
                                                </Label>
                                                <p className="text-xs text-muted-foreground">
                                                    {variant.values.length} values available
                                                </p>
                                            </div>

                                            {isSelected && (
                                                <div className="space-y-2">
                                                    <Label className="text-xs">Select Values to Include:</Label>
                                                    <div className="flex flex-wrap gap-2">
                                                        {variant.values.map((value) => {
                                                            const isValueSelected = selectedValues.includes(value);
                                                            return (
                                                                <button
                                                                    key={value}
                                                                    type="button"
                                                                    onClick={() => toggleValueSelection(variant._id, value)}
                                                                    disabled={isCombinationLocked}
                                                                    className={cn(
                                                                        "px-3 py-1.5 text-xs rounded-md border transition-all",
                                                                        isValueSelected
                                                                            ? "border-primary bg-primary text-primary-foreground"
                                                                            : "border-muted-foreground/30 bg-background hover:border-muted-foreground/50",
                                                                        isCombinationLocked && !isValueSelected && "opacity-50 cursor-not-allowed"
                                                                    )}
                                                                >
                                                                    {value}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                    {selectedValues.length === 0 && (
                                                        <p className="text-xs text-red-500">
                                                            Select at least one value
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Step 2: Lock Combination Button */}
            {!isCombinationLocked && selectedVariantIds.length > 0 && (
                <div className="flex items-center gap-3">
                    <Button
                        type="button"
                        onClick={lockCombination}
                        className="gap-2"
                    >
                        <HugeiconsIcon icon={Tag01Icon} strokeWidth={2} className="size-4" />
                        Lock Variants
                    </Button>
                    <span className="text-xs text-muted-foreground">
                        Lock to start creating product variants
                    </span>
                </div>
            )}

            {isCombinationLocked && (
                <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <div className="flex-1">
                        <p className="text-sm font-medium text-amber-900">
                            Variants Locked: {selectedVariantIds.length} selected
                        </p>
                        <p className="text-xs text-amber-700">
                            {variants.length} product variant(s) created. Unlock to change variant selection.
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={unlockCombination}
                        className="gap-1 border-amber-300 text-amber-700 hover:bg-amber-100"
                    >
                        <HugeiconsIcon icon={EditIcon} strokeWidth={2} className="size-4" />
                        Unlock
                    </Button>
                </div>
            )}

            {/* Step 3: Add New Variant Form */}
            {isCombinationLocked && isAddingVariant && (
                <div className="border-2 border-primary rounded-lg p-4 space-y-4 bg-primary/5">
                    <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <Label className="text-base font-medium">Add New Product Variant</Label>
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={cancelAddVariant}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                onClick={saveNewVariant}
                                className="gap-1"
                            >
                                Save Variant
                            </Button>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {newVariantSelectedData.map(({ variantId, variantName, availableValues }) => (
                            <div key={variantId} className="space-y-2">
                                <Label>{variantName}</Label>
                                <div className="flex flex-wrap gap-2">
                                    {availableValues.map((value) => (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => setNewVariantValues(prev => ({ ...prev, [variantId]: value }))}
                                            className={cn(
                                                "px-3 py-1.5 text-xs rounded-md border transition-all",
                                                newVariantValues[variantId] === value
                                                    ? "border-primary bg-primary text-primary-foreground"
                                                    : "border-muted-foreground/30 bg-background hover:border-muted-foreground/50"
                                            )}
                                        >
                                            {value}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <CustomFormField
                            name="sku"
                            label="SKU"
                            fieldType={FormFieldType.INPUT}
                            placeholder="e.g., TSHIRT-RED-L"
                            value={newVariantValues['sku'] || ''}
                            onChange={(value) => setNewVariantValues(prev => ({ ...prev, sku: value as string }))}
                            required
                        />
                        <CustomFormField
                            name="cost_price"
                            label="Cost Price"
                            fieldType={FormFieldType.INPUT}
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={newVariantValues['cost_price'] || ''}
                            onChange={(value) => setNewVariantValues(prev => ({ ...prev, cost_price: value as string }))}
                        />
                        <CustomFormField
                            name="price"
                            label="Selling Price"
                            fieldType={FormFieldType.INPUT}
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={newVariantValues['price'] || ''}
                            onChange={(value) => setNewVariantValues(prev => ({ ...prev, price: value as string }))}
                            required
                        />
                        <CustomFormField
                            name="compare_at_price"
                            label="Compare at Price"
                            fieldType={FormFieldType.INPUT}
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={newVariantValues['compare_at_price'] || ''}
                            onChange={(value) => setNewVariantValues(prev => ({ ...prev, compare_at_price: value as string }))}
                        />
                        <CustomFormField
                            name="stock_quantity"
                            label="Stock Quantity"
                            fieldType={FormFieldType.INPUT}
                            type="number"
                            placeholder="0"
                            value={newVariantValues['stock_quantity'] || ''}
                            onChange={(value) => setNewVariantValues(prev => ({ ...prev, stock_quantity: value as string }))}
                        />
                        <CustomFormField
                            name="is_active"
                            label="Status"
                            fieldType={FormFieldType.SELECT}
                            value={newVariantValues['is_active'] !== 'false' ? 'true' : 'false'}
                            onChange={(value) => setNewVariantValues(prev => ({ ...prev, is_active: value as string }))}
                            options={[
                                { label: "Active", value: "true" },
                                { label: "Inactive", value: "false" }
                            ]}
                        />
                    </div>
                </div>
            )}

            {/* Existing Variants List */}
            {isCombinationLocked && (
                <div className="space-y-4">
                    <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <Label className="text-base font-medium">Product Variants ({variants.length})</Label>
                        {!isAddingVariant && editingVariantIndex === null && (
                            <Button
                                type="button"
                                size="sm"
                                onClick={startAddVariant}
                                className="gap-1"
                            >
                                Add Variant
                            </Button>
                        )}
                    </div>

                    {variants.length === 0 && !isAddingVariant ? (
                        <div className="rounded-lg border border-dashed bg-muted/30 p-5 text-center">
                            <p className="text-sm font-medium">No product variants created yet</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Add the first variant to enter its SKU, price, stock, and status.
                            </p>
                        </div>
                    ) : variants.length > 0 ? (
                        <div className="space-y-3">
                            {variants.map((variant, index) => {
                                const isEditing = editingVariantIndex === index;
                                const editVariantSelectedData = isEditing
                                    ? getSelectedVariantsData(editingVariantValues, index)
                                    : [];

                                return (
                                    <div key={index} className={cn(
                                        "border rounded-lg p-4 space-y-3",
                                        isEditing && "border-primary bg-primary/5"
                                    )}>
                                        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium">{variant.sku}</span>
                                                <Badge variant={variant.is_active ? "default" : "secondary"}>
                                                    {variant.is_active ? "Active" : "Inactive"}
                                                </Badge>
                                            </div>
                                            <div className="flex gap-2">
                                                {isEditing ? (
                                                    <>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={cancelEditVariant}
                                                        >
                                                            Cancel
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            onClick={saveEditedVariant}
                                                        >
                                                            Save Changes
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => startEditVariant(index)}
                                                            disabled={editingVariantIndex !== null || isAddingVariant}
                                                            className="gap-1"
                                                        >
                                                            <HugeiconsIcon icon={EditIcon} strokeWidth={2} className="size-4" />
                                                            Edit
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon-sm"
                                                            onClick={() => removeVariant(index)}
                                                            disabled={editingVariantIndex !== null || isAddingVariant}
                                                            className="hover:bg-red-50 hover:text-red-600 size-8"
                                                        >
                                                            ×
                                                        </Button>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {isEditing ? (
                                            <div className="space-y-4">
                                                <div className="grid gap-4 sm:grid-cols-2">
                                                    {editVariantSelectedData.map(({ variantId, variantName, availableValues }) => (
                                                        <div key={variantId} className="space-y-2">
                                                            <Label>{variantName}</Label>
                                                            <div className="flex flex-wrap gap-2">
                                                                {availableValues.map((value) => (
                                                                    <button
                                                                        key={value}
                                                                        type="button"
                                                                        onClick={() => setEditingVariantValues(prev => ({ ...prev, [variantId]: value }))}
                                                                        className={cn(
                                                                            "px-3 py-1.5 text-xs rounded-md border transition-all",
                                                                            editingVariantValues[variantId] === value
                                                                                ? "border-primary bg-primary text-primary-foreground"
                                                                                : "border-muted-foreground/30 bg-background hover:border-muted-foreground/50"
                                                                        )}
                                                                    >
                                                                        {value}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="grid gap-4 sm:grid-cols-2">
                                                    <CustomFormField
                                                        name={`edit-variant-${index}-sku`}
                                                        label="SKU"
                                                        fieldType={FormFieldType.INPUT}
                                                        placeholder="e.g., TSHIRT-RED-L"
                                                        value={editingVariantValues['sku'] || ''}
                                                        onChange={(value) => setEditingVariantValues(prev => ({ ...prev, sku: value as string }))}
                                                        required
                                                    />
                                                    <CustomFormField
                                                        name={`edit-variant-${index}-cost-price`}
                                                        label="Cost Price"
                                                        fieldType={FormFieldType.INPUT}
                                                        type="number"
                                                        step="0.01"
                                                        placeholder="0.00"
                                                        value={editingVariantValues['cost_price'] || ''}
                                                        onChange={(value) => setEditingVariantValues(prev => ({ ...prev, cost_price: value as string }))}
                                                    />
                                                    <CustomFormField
                                                        name={`edit-variant-${index}-price`}
                                                        label="Selling Price"
                                                        fieldType={FormFieldType.INPUT}
                                                        type="number"
                                                        step="0.01"
                                                        placeholder="0.00"
                                                        value={editingVariantValues['price'] || ''}
                                                        onChange={(value) => setEditingVariantValues(prev => ({ ...prev, price: value as string }))}
                                                        required
                                                    />
                                                    <CustomFormField
                                                        name={`edit-variant-${index}-compare-price`}
                                                        label="Compare at Price"
                                                        fieldType={FormFieldType.INPUT}
                                                        type="number"
                                                        step="0.01"
                                                        placeholder="0.00"
                                                        value={editingVariantValues['compare_at_price'] || ''}
                                                        onChange={(value) => setEditingVariantValues(prev => ({ ...prev, compare_at_price: value as string }))}
                                                    />
                                                    <CustomFormField
                                                        name={`edit-variant-${index}-stock`}
                                                        label="Stock Quantity"
                                                        fieldType={FormFieldType.INPUT}
                                                        type="number"
                                                        placeholder="0"
                                                        value={editingVariantValues['stock_quantity'] || ''}
                                                        onChange={(value) => setEditingVariantValues(prev => ({ ...prev, stock_quantity: value as string }))}
                                                    />
                                                    <CustomFormField
                                                        name={`edit-variant-${index}-status`}
                                                        label="Status"
                                                        fieldType={FormFieldType.SELECT}
                                                        value={editingVariantValues['is_active'] !== 'false' ? 'true' : 'false'}
                                                        onChange={(value) => setEditingVariantValues(prev => ({ ...prev, is_active: value as string }))}
                                                        options={[
                                                            { label: "Active", value: "true" },
                                                            { label: "Inactive", value: "false" }
                                                        ]}
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <div className="space-y-1">
                                                    <Label className="text-xs">Variant Attributes</Label>
                                                    <div className="flex flex-wrap gap-1">
                                                        {variant.variant.map((attr, attrIdx) => (
                                                            <Badge key={attrIdx} variant="outline" className="text-xs">
                                                                {attr.name}: {attr.value}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-xs">Price</Label>
                                                    <div className="text-sm font-medium">${variant.price.toFixed(2)}</div>
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-xs">Stock</Label>
                                                    <div className="text-sm font-medium">{variant.stock_quantity ?? 0}</div>
                                                </div>
                                                {typeof variant.compare_at_price === 'number' && (
                                                    <div className="space-y-1">
                                                        <Label className="text-xs">Compare at Price</Label>
                                                        <div className="text-sm font-medium">${variant.compare_at_price.toFixed(2)}</div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : null}
                </div>
            )}
        </div>
    )
}
