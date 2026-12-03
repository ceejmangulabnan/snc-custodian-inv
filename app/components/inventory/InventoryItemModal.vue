<template>
    <UModal
        :open="open"
        :ui="{ content: 'rounded-[28px]' }"
        @update:open="emit('update:open', $event)"
    >
        <template #content>
            <div
                class="relative overflow-hidden rounded-[28px] border border-green-100 bg-white/90 p-6 shadow-xl backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/90"
            >
                <div class="flex items-start gap-4">
                    <div
                        class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-green-500 via-green-600 to-teal-600 text-white shadow-[0_10px_30px_rgba(16,185,129,0.35)]"
                    >
                        <UIcon
                            :name="
                                isEditing ? 'i-lucide-pen' : 'i-lucide-package-plus'
                            "
                            class="size-5"
                        />
                    </div>

                    <div>
                        <h2
                            class="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                        >
                            {{ isEditing ? 'Edit Item' : 'Add Item' }}
                        </h2>

                        <p
                            class="mt-0.5 text-sm text-slate-500 dark:text-slate-400"
                        >
                            <template v-if="isEditing">
                                Editing
                                <span
                                    class="font-medium text-slate-700 dark:text-slate-300"
                                >
                                    {{ item?.name }}
                                </span>
                            </template>
                            <template v-else>
                                Add a new inventory item.
                            </template>
                        </p>
                    </div>
                </div>

                <UAlert
                    v-if="error"
                    color="error"
                    variant="soft"
                    icon="i-lucide-alert-circle"
                    :title="error"
                    class="mt-5"
                />

                <UForm class="mt-6 space-y-4" :state="form">
                    <UFormField label="Item Name">
                        <UInput
                            v-model="form.name"
                            icon="i-lucide-package"
                            placeholder="e.g. Bond Paper - Letter"
                            class="w-full"
                        />
                    </UFormField>

                    <div class="grid grid-cols-2 gap-4">
                        <UFormField label="SKU">
                            <UInput
                                v-model="form.sku"
                                icon="i-lucide-barcode"
                                placeholder="e.g. PAP-101"
                                class="w-full"
                            />
                        </UFormField>

                        <UFormField label="Unit">
                            <UInput
                                v-model="form.unit"
                                icon="i-lucide-ruler"
                                placeholder="e.g. Rim, Box, Each"
                                class="w-full"
                            />
                        </UFormField>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <UFormField label="Stock Quantity">
                            <UInput
                                v-model.number="form.stockQty"
                                type="number"
                                min="0"
                                icon="i-lucide-boxes"
                                class="w-full"
                            />
                        </UFormField>

                        <UFormField label="Min. Threshold">
                            <UInput
                                v-model.number="form.minThreshold"
                                type="number"
                                min="0"
                                icon="i-lucide-triangle-alert"
                                class="w-full"
                            />
                        </UFormField>
                    </div>

                    <UFormField label="Category">
                        <USelectMenu
                            v-model.number="form.categoryId"
                            v-model:search-term="categorySearch"
                            :open="categoryMenuOpen"
                            :items="categoryMenuItems"
                            :create-item="{ position: 'top' }"
                            value-key="id"
                            icon="i-lucide-tags"
                            placeholder="Select a category..."
                            :loading="creatingCategory"
                            class="w-full"
                            @update:open="categoryMenuOpen = $event"
                            @create="createCategoryFromMenu"
                        >
                            <template #create-item-label="{ item: label }">
                                Create category "{{ label }}"
                            </template>
                        </USelectMenu>
                    </UFormField>

                    <div
                        class="mt-4 rounded-2xl border border-green-100 bg-green-50/50 p-4 dark:border-slate-700 dark:bg-slate-800/50"
                    >
                        <div class="flex items-center justify-between gap-3">
                            <div>
                                <p
                                    class="text-sm font-medium text-slate-800 dark:text-slate-200"
                                >
                                    Available for sale
                                </p>

                                <p
                                    class="text-xs text-slate-500 dark:text-slate-400"
                                >
                                    Enable selling this item through the cashier.
                                </p>
                            </div>

                            <USwitch v-model="form.isForSale" color="success" />
                        </div>

                        <UFormField
                            v-if="form.isForSale"
                            label="Price (₱)"
                            class="mt-4"
                        >
                            <UInput
                                v-model.number="form.price"
                                type="number"
                                min="0"
                                step="0.01"
                                icon="i-lucide-tag"
                                placeholder="e.g. 25.00"
                                class="w-full"
                            />
                        </UFormField>
                    </div>
                </UForm>
                <div class="mt-6 flex justify-end gap-3">
                    <UButton
                        color="neutral"
                        variant="outline"
                        @click="emit('update:open', false)"
                    >
                        Cancel
                    </UButton>

                    <UButton
                        color="success"
                        icon="i-lucide-check"
                        :loading="saving"
                        @click="saveItem"
                    >
                        {{ isEditing ? 'Save' : 'Add Item' }}
                    </UButton>
                </div>
            </div>
        </template>
    </UModal>
</template>

<script setup lang="ts">
import type {
    InventoryCategory,
    InventoryItemForm,
    InventoryRow,
} from '#shared/types/inventory'

const props = defineProps<{
    open: boolean
    item: InventoryRow | null
    categories: InventoryCategory[]
}>()

const emit = defineEmits<{
    'update:open': [value: boolean]
    saved: []
    'categories-changed': []
}>()

const strapi = useStrapi()
const toast = useToast()

const isEditing = computed(() => !!props.item)

const saving = ref(false)
const error = ref('')

const categorySearch = ref('')
const categoryMenuOpen = ref(false)
const creatingCategory = ref(false)

function emptyForm(): InventoryItemForm {
    return {
        name: '',
        sku: '',
        unit: '',
        stockQty: 0,
        minThreshold: 0,
        categoryId: 0,
        isForSale: false,
        price: null,
    }
}

const form = ref<InventoryItemForm>(emptyForm())

const categoryMenuItems = computed(() => [
    { id: 0, label: 'Uncategorized' },
    ...props.categories.map((cat) => ({ id: cat.id, label: cat.name })),
])

watch(
    () => props.open,
    (isOpen) => {
        if (!isOpen) return

        if (props.item) {
            form.value = {
                name: props.item.name,
                sku: props.item.sku,
                unit: props.item.unit,
                stockQty: props.item.stockQty,
                minThreshold: props.item.minThreshold,
                categoryId: props.item.categoryId ?? 0,
                isForSale: props.item.isForSale,
                price: props.item.price,
            }
        } else {
            form.value = emptyForm()
        }

        error.value = ''
        categorySearch.value = ''
        categoryMenuOpen.value = false
    }
)

async function saveItem() {
    if (saving.value) return

    error.value = ''

    if (!form.value.name.trim() || !form.value.sku.trim()) {
        error.value = 'Item name and SKU are required.'
        return
    }

    if (!form.value.unit.trim()) {
        error.value = 'Unit is required.'
        return
    }

    const price = form.value.price
    const hasPrice = price != null && String(price).trim() !== ''

    if (
        form.value.isForSale &&
        (!hasPrice || Number.isNaN(Number(price)) || Number(price) < 0)
    ) {
        error.value = 'A price is required for items available for sale.'
        return
    }

    const body = {
        name: form.value.name.trim(),
        sku: form.value.sku.trim(),
        unit: form.value.unit.trim(),
        stockQty: form.value.stockQty || 0,
        minThreshold: form.value.minThreshold || 0,
        category: form.value.categoryId || null,
        isForSale: form.value.isForSale,
        price: form.value.isForSale ? Number(form.value.price) : null,
    }

    saving.value = true

    try {
        if (props.item) {
            await strapi.put(`/items/${props.item.documentId}`, {
                data: body,
            })
            toast.add({
                title: 'Item saved successfully',
                description: `Changes saved for item: ${form.value.name.trim()}`,
            })
        } else {
            await strapi.post('/items', { data: body })
            toast.add({
                title: 'Item added successfully',
                description: `${form.value.name.trim()} was added to inventory`,
            })
        }

        emit('update:open', false)
        emit('saved')
    } catch (err) {
        error.value =
            (err as Error).message ?? 'Failed to save item. Please try again.'
    } finally {
        saving.value = false
    }
}

async function createCategoryFromMenu(label: string) {
    if (creatingCategory.value) return

    const name = label.trim()
    if (!name) {
        return
    }

    creatingCategory.value = true
    error.value = ''

    try {
        const response = await strapi.post<{ data: InventoryCategory }>(
            '/categories',
            { data: { name } }
        )
        emit('categories-changed')
        form.value.categoryId = response.data?.id ?? 0
        categoryMenuOpen.value = false
        toast.add({
            title: 'Category added',
            description: name + ' was added',
        })
    } catch (err) {
        error.value =
            (err as Error).message ??
            'Failed to add category. Please try again.'
    } finally {
        creatingCategory.value = false
    }
}
</script>
