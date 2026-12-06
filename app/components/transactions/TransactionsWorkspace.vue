<template>
    <div class="space-y-6">
        <!-- Page header -->
        <div class="flex w-full gap-4 items-start justify-between">
            <div class="flex items-start gap-4">
                <div
                    class="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-amber-500 to-orange-600 text-white shadow-[0_10px_30px_rgba(245,158,11,0.35)]"
                >
                    <UIcon name="i-lucide-clipboard-list" class="size-7" />
                </div>

                <div>
                    <h1
                        class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
                    >
                        Transactions
                    </h1>

                    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {{
                            isAdmin
                                ? 'Review custodian requests, approve stock issues, or void them.'
                                : 'View all inventory transactions and submit new orders.'
                        }}
                    </p>
                </div>
            </div>

            <div class="flex items-center justify-end gap-3">
                <UButton
                    v-if="!isAdmin"
                    color="warning"
                    size="lg"
                    icon="i-lucide-send"
                    class="rounded-2xl px-2.5! sm:px-3!"
                    @click="issueOpen = true"
                >
                    <span class="hidden lg:inline">Request Approval</span>
                </UButton>

                <UButton
                    color="success"
                    size="lg"
                    icon="i-lucide-shopping-cart"
                    class="rounded-2xl px-2.5! sm:px-3!"
                    @click="issueOpen = true"
                >
                    <span class="hidden lg:inline">Issue Stock</span>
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
                        }
                    "
                />
            </div>
        </div>

        <!-- Stats -->
        <div
            class="grid grid-cols-1 gap-4"
            :class="isAdmin ? 'sm:grid-cols-2 xl:grid-cols-4' : 'sm:grid-cols-3'"
        >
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

        <!-- Transactions table -->
        <div
            v-else
            class="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900"
        >
            <!-- Table header -->
            <div
                class="flex flex-col gap-4 border-b border-green-100 p-5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-700"
            >
                <div class="flex items-center gap-3">
                    <div
                        class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    >
                        <UIcon name="i-lucide-list" class="size-5" />
                    </div>

                    <div>
                        <h2
                            class="text-base font-semibold text-slate-900 dark:text-white"
                        >
                            Transaction History
                        </h2>

                        <p class="text-xs text-slate-500 dark:text-slate-400">
                            {{ transactions.length }} of
                            {{ filteredTotal }} transactions shown
                        </p>
                    </div>
                </div>

                <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <UInput
                        v-model="search"
                        icon="i-lucide-search"
                        placeholder="Search all transaction details..."
                        size="lg"
                        class="w-full sm:w-72"
                    />

                    <USelect
                        v-model="status"
                        :items="statusOptions"
                        size="lg"
                        class="w-full sm:w-56"
                    />
                </div>
            </div>

            <!-- Table -->
            <UTable
                v-model:sorting="sorting"
                v-model:pagination="pagination"
                v-model:expanded="expandedRows"
                :data="transactions"
                :columns="columns"
                :loading="pending"
                :pagination-options="{ manualPagination: true }"
                :sorting-options="{ manualSorting: true }"
                :empty="'No transactions match your filters.'"
                :ui="{ tr: 'cursor-pointer' }"
                class="flex-1"
                @select="onRowSelect"
            >
                <template #id-header="{ column }">
                    <SortableTableHeader :column="column" label="ID" />
                </template>

                <template #date-header="{ column }">
                    <SortableTableHeader :column="column" label="Date" />
                </template>

                <template #custodian-header="{ column }">
                    <SortableTableHeader :column="column" label="Custodian" />
                </template>

                <template #status-header="{ column }">
                    <SortableTableHeader :column="column" label="Status" />
                </template>

                <template #expand-cell="{ row }">
                    <UButton
                        :icon="
                            row.getIsExpanded()
                                ? 'i-lucide-chevron-down'
                                : 'i-lucide-chevron-right'
                        "
                        color="neutral"
                        variant="ghost"
                        size="sm"
                        aria-label="Toggle line items"
                        @click="row.toggleExpanded()"
                    />
                </template>

                <template #expanded="{ row }">
                    <div class="px-4 py-3">
                        <ul
                            class="divide-y divide-green-100 overflow-hidden rounded-2xl border border-green-100 dark:divide-slate-700 dark:border-slate-700"
                        >
                            <li
                                v-for="line in findStrapiTransactionById(
                                    row.original.id
                                )?.items ?? []"
                                :key="line.id"
                                class="flex items-center gap-3 px-4 py-2.5"
                            >
                                <div
                                    class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400"
                                >
                                    <UIcon
                                        name="i-lucide-package"
                                        class="size-4"
                                    />
                                </div>

                                <div class="min-w-0 flex-1">
                                    <p
                                        class="truncate text-sm font-medium text-slate-800 dark:text-slate-200"
                                    >
                                        {{ line.item?.name ?? 'Deleted item' }}
                                    </p>

                                    <p
                                        class="text-xs text-slate-500 dark:text-slate-400"
                                    >
                                        {{
                                            line.item?.sku ?? 'SKU unavailable'
                                        }}
                                    </p>
                                </div>

                                <span
                                    class="shrink-0 text-sm font-semibold text-slate-700 dark:text-slate-200"
                                >
                                    {{ line.qtyPulled }}
                                    {{ line.item?.unit ?? '' }}
                                </span>
                            </li>
                        </ul>
                    </div>
                </template>

                <template #date-cell="{ row }">
                    <span class="text-sm text-slate-700 dark:text-slate-200">
                        {{ formatTransactionDate(row.original.date) }}
                    </span>
                </template>

                <template #status-cell="{ row }">
                    <UBadge
                        :color="transactionStatusColor(row.original.status)"
                        variant="subtle"
                        :icon="transactionStatusIcon(row.original.status)"
                    >
                        {{ row.original.status }}
                    </UBadge>
                </template>

                <template #notes-cell="{ row }">
                    <span
                        :class="
                            row.original.notes
                                ? 'text-slate-600 dark:text-slate-300'
                                : 'text-slate-400 dark:text-slate-500'
                        "
                    >
                        {{ row.original.notes || '—' }}
                    </span>
                </template>

                <template #actions-cell="{ row }">
                    <UDropdownMenu
                        :items="getTransactionActions(row.original.id)"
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
                    {{ pendingCount }} pending
                    <span class="text-slate-400 dark:text-slate-500">
                        · Last refreshed {{ lastRefreshed }}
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

        <TransactionDetailModal
            v-model:open="detailOpen"
            :transaction="detailTransaction"
        />

        <TransactionCompleteModal
            v-if="isAdmin"
            v-model:open="completeOpen"
            :transaction="completeTarget"
            @completed="onTransactionChanged"
        />

        <TransactionVoidModal
            v-if="isAdmin"
            v-model:open="voidOpen"
            :transaction="voidTarget"
            @voided="onTransactionChanged"
        />

        <IssueStockModal
            v-model:open="issueOpen"
            @submitted="onTransactionChanged"
        />
    </div>
</template>

<script setup lang="ts">
import type { DropdownMenuItem } from '#ui/types'
import type { Row } from '@tanstack/vue-table'
import type {
    StrapiTransaction,
    TransactionMode,
    TransactionRow,
} from '#shared/types/transaction'
import TransactionDetailModal from '~/components/transactions/TransactionDetailModal.vue'
import TransactionCompleteModal from '~/components/transactions/TransactionCompleteModal.vue'
import TransactionVoidModal from '~/components/transactions/TransactionVoidModal.vue'

const props = defineProps<{
    mode: TransactionMode
}>()

const isAdmin = computed(() => props.mode === 'admin')

const {
    search,
    status,
    sorting,
    expandedRows,
    pagination,
    page,
    pageSize,
    pageSizeOptions,
    statusOptions,
    columns,
    transactions,
    findStrapiTransactionById,
    filteredTotal,
    fetchError,
    pending,
    errorMessage,
    pendingCount,
    stats,
    lastRefreshed,
    refresh,
    refreshStats,
} = useTransactions(props.mode)

/*
|--------------------------------------------------------------------------
| Modal state
|--------------------------------------------------------------------------
*/

const issueOpen = ref(false)

const detailOpen = ref(false)
const detailTransaction = ref<StrapiTransaction | null>(null)

const completeOpen = ref(false)
const completeTarget = ref<StrapiTransaction | null>(null)

const voidOpen = ref(false)
const voidTarget = ref<StrapiTransaction | null>(null)

function openDetail(transaction: StrapiTransaction) {
    detailTransaction.value = transaction
    detailOpen.value = true
}

function openComplete(transaction: StrapiTransaction) {
    completeTarget.value = transaction
    completeOpen.value = true
}

function openVoid(transaction: StrapiTransaction) {
    voidTarget.value = transaction
    voidOpen.value = true
}

function onRowSelect(_event: Event, row: Row<TransactionRow>) {
    const transaction = findStrapiTransactionById(row.original.id)
    if (transaction) {
        openDetail(transaction)
    }
}

function getTransactionActions(id: number): DropdownMenuItem[] {
    const transaction = findStrapiTransactionById(id)
    if (!transaction) return []

    const items: DropdownMenuItem[] = [
        {
            label: 'View Details',
            icon: 'i-lucide-eye',
            class: 'flex gap-2 items-center',
            onSelect: () => openDetail(transaction),
        },
    ]

    if (isAdmin.value && transaction.orderStatus === 'Pending') {
        items.push(
            {
                label: 'Complete',
                icon: 'i-lucide-circle-check',
                color: 'success',
                class: 'flex gap-2 items-center',
                onSelect: () => openComplete(transaction),
            },
            {
                label: 'Void',
                icon: 'i-lucide-ban',
                color: 'error',
                class: 'flex gap-2 items-center',
                onSelect: () => openVoid(transaction),
            }
        )
    }

    return items
}

async function onTransactionChanged() {
    await Promise.all([refresh(), refreshStats()])
}
</script>
