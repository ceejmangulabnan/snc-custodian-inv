<template>
    <!-- Sale details -->
    <section
        class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900"
    >
        <div
            class="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700"
        >
            <div>
                <h2
                    class="text-base font-semibold text-slate-900 dark:text-white"
                >
                    Sale Details
                </h2>
                <p class="text-xs text-slate-500 dark:text-slate-400">
                    {{ total }} completed sale{{ total === 1 ? '' : 's' }}
                    in this period
                </p>
            </div>

            <UInput
                v-model="search"
                icon="i-lucide-search"
                placeholder="Search receipt, student, notes..."
                size="sm"
                class="w-full sm:w-72"
            />
        </div>

        <UTable
            v-model:sorting="sorting"
            v-model:pagination="pagination"
            :data="rows"
            :columns="detailColumns"
            :loading="pending"
            :pagination-options="{ manualPagination: true }"
            :sorting-options="{ manualSorting: true }"
            :empty="'No sales match your search.'"
            class="ledger-table text-sm"
        >
            <template #receipt-cell="{ row }">
                <span
                    class="whitespace-nowrap font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-100"
                >
                    {{ row.original.receiptNumber || '—' }}
                </span>
            </template>

            <template #date-cell="{ row }">
                <span class="whitespace-nowrap">
                    {{ formatDateTime(row.original.effectiveDate) }}
                </span>
            </template>

            <template #student-cell="{ row }">
                <span class="whitespace-normal break-words">
                    {{
                        row.original.studentName ||
                        row.original.studentIdNumber ||
                        '—'
                    }}
                </span>
            </template>

            <template #items-cell="{ row }">
                <span class="block max-w-sm whitespace-normal break-words">
                    {{ itemSummary(row.original) }}
                </span>
            </template>

            <template #units-cell="{ row }">
                <span class="whitespace-nowrap font-mono tabular-nums">
                    {{
                        row.original.lines.reduce(
                            (sum, line) => sum + line.qtyPulled,
                            0
                        )
                    }}
                </span>
            </template>

            <template #total-cell="{ row }">
                <span
                    class="whitespace-nowrap font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-100"
                >
                    {{ formatMoney(row.original.total) }}
                </span>
            </template>

            <template #notes-cell="{ row }">
                <span
                    class="block max-w-[10rem] truncate"
                    :title="row.original.notes || ''"
                    :class="
                        row.original.notes
                            ? 'text-slate-600 dark:text-slate-300'
                            : 'text-slate-400 dark:text-slate-500'
                    "
                >
                    {{ row.original.notes || '—' }}
                </span>
            </template>

            <template #receipt-footer>
                <span
                    class="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-600 dark:text-slate-300"
                >
                    Page subtotal
                </span>
            </template>

            <template #units-footer>
                <span class="font-mono font-semibold tabular-nums">
                    {{ visibleUnits }}
                </span>
            </template>

            <template #total-footer>
                <span
                    class="font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-100"
                >
                    {{ formatMoney(visibleTotal) }}
                </span>
            </template>
        </UTable>

        <div
            class="flex flex-col gap-4 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700"
        >
            <p class="text-xs text-slate-500 dark:text-slate-400">
                Page {{ pageNumber }} of
                {{ pageCount }}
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
                    :total="total"
                    :items-per-page="pagination.pageSize"
                    :show-edges="true"
                    :show-controls="true"
                    size="sm"
                />
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type {
    PaginationState,
    SortingState,
} from '@tanstack/vue-table'
import type { SalesReportDetailRow } from '#shared/types/report'
import {
    formatDateTime,
    formatMoney,
    itemSummary,
} from '~/utils/report-format'

defineProps<{
    rows: SalesReportDetailRow[]
    total: number
    pageNumber: number
    pageCount: number
    detailColumns: TableColumn<SalesReportDetailRow>[]
    visibleUnits: number
    visibleTotal: number
    pageSizeOptions: number[]
    pending: boolean
}>()

const search = defineModel<string>('search', { required: true })
const sorting = defineModel<SortingState>('sorting', { required: true })
const pagination = defineModel<PaginationState>('pagination', {
    required: true,
})
const page = defineModel<number>('page', { required: true })
const pageSize = defineModel<number>('pageSize', { required: true })
</script>

<style scoped>
.ledger-table :deep([data-slot='thead'] th) {
    background: #f8fafc;
    border-bottom: 1px solid #cbd5e1;
    color: #334155;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
}

.ledger-table :deep([data-slot='tbody'] td) {
    border-bottom: 1px solid #e2e8f0;
    color: #334155;
}

.ledger-table :deep([data-slot='tr']:last-child td) {
    border-bottom: 0;
}

.ledger-table :deep([data-slot='tfoot'] th) {
    background: #f8fafc;
    border-top: 1px solid #cbd5e1;
    color: #334155;
}
</style>
