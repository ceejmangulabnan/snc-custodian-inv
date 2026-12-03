<template>
    <div class="space-y-6">
        <!-- Page header -->
        <div class="flex w-full gap-4 items-start justify-between">
            <div class="flex items-start gap-4">
                <div
                    class="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-green-500 via-green-600 to-teal-600 text-white shadow-[0_10px_30px_rgba(16,185,129,0.35)]"
                >
                    <UIcon name="i-lucide-boxes" class="size-7" />
                </div>

                <div>
                    <h1
                        class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
                    >
                        Manage Inventory
                    </h1>

                    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Track stock levels, categories, and restocking needs.
                    </p>
                </div>
            </div>

            <div class="flex items-center justify-end gap-3">
                <UButton
                    color="neutral"
                    size="lg"
                    :variant="isAdmin ? 'subtle' : 'soft'"
                    icon="i-lucide-tags"
                    :class="
                        isAdmin
                            ? 'rounded-2xl px-2.5! sm:px-3! text-black dark:text-white'
                            : 'bg-linear-to-br from-amber-500 to-orange-600 rounded-2xl px-2.5! sm:px-3! text-white'
                    "
                    @click="categoriesOpen = true"
                >
                    <span class="hidden lg:inline">Manage Categories</span>
                </UButton>

                <UButton
                    color="primary"
                    size="lg"
                    icon="i-lucide-plus"
                    class="rounded-2xl px-2.5! shadow-lg shadow-green-500/20 sm:px-3!"
                    @click="openItemCreate"
                >
                    <span class="hidden lg:inline">Add Item</span>
                </UButton>

                <UButton
                    icon="i-lucide-rotate-cw"
                    color="neutral"
                    variant="subtle"
                    size="lg"
                    :loading="pending"
                    class="rounded-2xl px-2.5 sm:px-3"
                    @click="
                        (e) => {
                            e.preventDefault()
                            refresh()
                            refreshStats()
                        }
                    "
                />
            </div>
        </div>

        <!-- Stats -->
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div
                v-for="stat in stats"
                :key="stat.label"
                class="group relative overflow-hidden rounded-3xl border border-green-100 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900"
            >
                <div class="relative flex items-center justify-between">
                    <div>
                        <p
                            class="text-sm font-medium text-slate-500 dark:text-slate-400"
                        >
                            {{ stat.label }}
                        </p>

                        <p
                            class="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
                        >
                            {{ stat.value }}
                        </p>
                    </div>

                    <div
                        class="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br text-white shadow-lg"
                        :class="stat.tint"
                    >
                        <UIcon :name="stat.icon" class="size-6" />
                    </div>
                </div>
            </div>
        </div>

        <!-- Fetch error -->
        <UAlert
            v-if="fetchError"
            color="error"
            variant="soft"
            icon="i-lucide-triangle-alert"
            :title="errorMessage"
            description="Check that the backend is running and try again."
            :actions="[
                {
                    label: 'Retry',
                    icon: 'i-lucide-refresh-cw',
                    color: 'error',
                    variant: 'outline',
                    onClick: () => refresh(),
                },
            ]"
        />

        <!-- Inventory table -->
        <div
            class="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900"
        >
            <!-- Table header -->
            <div
                class="flex flex-col gap-4 border-b border-green-100 p-5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-700"
            >
                <div class="flex items-center gap-3">
                    <div
                        class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-500/10 text-green-600 dark:text-green-400"
                    >
                        <UIcon name="i-lucide-list" class="size-5" />
                    </div>

                    <div>
                        <h2
                            class="text-base font-semibold text-slate-900 dark:text-white"
                        >
                            Inventory Items
                        </h2>

                        <p class="text-xs text-slate-500 dark:text-slate-400">
                            {{ inventoryItems.length }} of
                            {{ filteredTotal }} items shown
                        </p>
                    </div>
                </div>

                <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <UInput
                        v-model="search"
                        icon="i-lucide-search"
                        placeholder="Search name, SKU, category..."
                        size="lg"
                        class="w-full sm:w-72"
                    />

                    <USelect
                        v-model="category"
                        :items="categoryOptions"
                        size="lg"
                        class="w-full sm:w-56"
                    />
                </div>
            </div>

            <!-- Table -->
            <UTable
                v-model:sorting="sorting"
                v-model:pagination="pagination"
                :data="inventoryItems"
                :columns="columns"
                :loading="pending"
                :pagination-options="{ manualPagination: true }"
                :empty="'No items match your filters.'"
                class="flex-1"
            >
                <template #stockQty-cell="{ row }">
                    <span
                        :class="
                            row.original.stockQty <= row.original.minThreshold
                                ? 'font-semibold text-red-600 dark:text-red-400'
                                : 'font-medium text-slate-700 dark:text-slate-200'
                        "
                    >
                        {{ row.original.stockQty }}
                    </span>
                </template>

                <template #price-cell="{ row }">
                    <span
                        class="font-medium tabular-nums text-slate-700 dark:text-slate-200"
                    >
                        {{
                            row.original.price != null
                                ? '₱' + row.original.price.toFixed(2)
                                : '—'
                        }}
                    </span>
                </template>

                <template #isForSale-cell="{ row }">
                    <UBadge
                        :color="row.original.isForSale ? 'success' : 'neutral'"
                        variant="subtle"
                        :icon="
                            row.original.isForSale
                                ? 'i-lucide-tag'
                                : 'i-lucide-ban'
                        "
                    >
                        {{
                            row.original.isForSale ? 'For Sale' : 'Not for Sale'
                        }}
                    </UBadge>
                </template>

                <template #status-cell="{ row }">
                    <UBadge
                        :color="
                            row.original.stockQty > row.original.minThreshold
                                ? 'success'
                                : 'error'
                        "
                        variant="subtle"
                        :icon="
                            row.original.stockQty > row.original.minThreshold
                                ? 'i-lucide-circle-check'
                                : 'i-lucide-alert-triangle'
                        "
                    >
                        {{
                            row.original.stockQty > row.original.minThreshold
                                ? 'Healthy'
                                : 'Needs Restocking'
                        }}
                    </UBadge>
                </template>

                <template #actions-cell="{ row }">
                    <UDropdownMenu
                        :items="getItemActions(row.original)"
                        :ui="{
                            content: 'w-48',
                            itemLeadingIcon: 'size-4',
                        }"
                    >
                        <UButton
                            icon="i-lucide-ellipsis-vertical"
                            color="neutral"
                            variant="ghost"
                        />
                    </UDropdownMenu>
                </template>
            </UTable>

            <!-- Table footer -->
            <div
                class="flex flex-col gap-4 border-t border-green-100 px-5 py-4 lg:flex-row lg:items-center lg:justify-between dark:border-slate-700"
            >
                <p class="text-xs text-slate-500 dark:text-slate-400">
                    {{ filteredTotal }} items
                    <span class="text-slate-400 dark:text-slate-500">
                        · {{ lowStockItems }} need restocking
                    </span>
                </p>

                <div class="flex items-center justify-between gap-4">
                    <USelect
                        v-model="pageSize"
                        :items="pageSizeOptions"
                        size="sm"
                        class="w-32"
                    />

                    <UPagination
                        v-model:page="page"
                        :total="filteredTotal"
                        :items-per-page="pagination.pageSize"
                        :show-edges="true"
                        :show-controls="true"
                        size="sm"
                    />
                </div>
            </div>
        </div>

        <!-- Create / Edit item modal -->
        <InventoryItemModal
            v-model:open="itemFormOpen"
            :item="editingItem"
            :categories="apiCategories"
            @saved="onItemSaved"
            @categories-changed="refreshCategories"
        />

        <!-- Delete item modal -->
        <InventoryDeleteModal
            v-model:open="itemDeleteOpen"
            :item="itemToDelete"
            @deleted="onItemDeleted"
        />

        <!-- Manage categories modal -->
        <InventoryCategoriesModal
            v-model:open="categoriesOpen"
            :categories="apiCategories"
            :items-per-category="itemsPerCategory"
            @changed="onCategoriesChanged"
        />

        <!-- Stock movement modal -->
        <StockMovementModal
            v-model:open="stockMovementOpen"
            :item="stockMovementItem"
            @submitted="onStockMovementSubmitted"
        />
    </div>
</template>

<script setup lang="ts">
import type { DropdownMenuItem } from '#ui/types'
import type {
    InventoryMode,
    InventoryRow,
} from '#shared/types/inventory'
import InventoryItemModal from '~/components/inventory/InventoryItemModal.vue'
import InventoryDeleteModal from '~/components/inventory/InventoryDeleteModal.vue'
import InventoryCategoriesModal from '~/components/inventory/InventoryCategoriesModal.vue'

const props = defineProps<{
    mode: InventoryMode
}>()

const isAdmin = computed(() => props.mode === 'admin')

const {
    search,
    category,
    sorting,
    pagination,
    page,
    pageSize,
    pageSizeOptions,
    columns,
    inventoryItems,
    filteredTotal,
    fetchError,
    pending,
    errorMessage,
    stats,
    lowStockItems,
    apiCategories,
    categoryOptions,
    itemsPerCategory,
    refresh,
    refreshStats,
    refreshCategories,
} = useInventory(props.mode)

/*
|--------------------------------------------------------------------------
| Modal state
|--------------------------------------------------------------------------
*/

const categoriesOpen = ref(false)

const itemFormOpen = ref(false)
const editingItem = ref<InventoryRow | null>(null)

const itemDeleteOpen = ref(false)
const itemToDelete = ref<InventoryRow | null>(null)

const stockMovementOpen = ref(false)
const stockMovementItem = ref<InventoryRow | null>(null)

function openItemCreate() {
    editingItem.value = null
    itemFormOpen.value = true
}

function openItemEdit(item: InventoryRow) {
    editingItem.value = item
    itemFormOpen.value = true
}

function openItemDelete(item: InventoryRow) {
    itemToDelete.value = item
    itemDeleteOpen.value = true
}

function openStockMovement(item: InventoryRow) {
    stockMovementItem.value = item
    stockMovementOpen.value = true
}

function getItemActions(item: InventoryRow): DropdownMenuItem[] {
    return [
        {
            label: 'Stock Movement',
            icon: 'i-lucide-arrow-left-right',
            class: 'flex gap-2 items-center',
            onSelect: () => openStockMovement(item),
        },
        {
            label: 'Edit',
            icon: 'i-lucide-pen',
            class: 'flex gap-2 items-center',
            onSelect: () => openItemEdit(item),
        },
        {
            label: 'Delete',
            icon: 'i-lucide-trash',
            color: 'error',
            class: 'flex gap-2 items-center',
            onSelect: () => openItemDelete(item),
        },
    ]
}

/*
|--------------------------------------------------------------------------
| Modal handlers
|--------------------------------------------------------------------------
*/

async function onItemSaved() {
    await Promise.all([refresh(), refreshStats()])
}

async function onItemDeleted() {
    await Promise.all([refresh(), refreshStats()])
}

async function onCategoriesChanged() {
    await Promise.all([refreshCategories(), refresh(), refreshStats()])
}

async function onStockMovementSubmitted() {
    stockMovementOpen.value = false
    await Promise.all([refresh(), refreshStats()])
}
</script>
