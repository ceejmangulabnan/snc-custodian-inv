<template>
    <div class="space-y-6">
        <!-- Report identity -->
        <section
            class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900"
        >
            <div
                class="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between"
            >
                <div class="flex items-start gap-4">
                    <div
                        class="flex size-16 shrink-0 items-center justify-center rounded-xl border border-slate-200 p-1 dark:border-slate-700"
                    >
                        <AppLogo :size="70" />
                    </div>

                    <div>
                        <h1
                            class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
                        >
                            Custodian Sales Report
                        </h1>
                        <p
                            class="mt-1 text-xs text-slate-500 dark:text-slate-400"
                        >
                            Completed sales performance by period and item.
                        </p>
                    </div>
                </div>

                <dl
                    class="grid w-full grid-cols-2 gap-x-6 gap-y-2 border-t border-slate-200 pt-4 text-xs lg:w-[340px] lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0 dark:border-slate-700"
                >
                    <div>
                        <dt
                            class="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400"
                        >
                            Report ID
                        </dt>
                        <dd
                            class="mt-0.5 font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-100"
                        >
                            {{ reportId }}
                        </dd>
                    </div>
                    <div>
                        <dt
                            class="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400"
                        >
                            Generated Date
                        </dt>
                        <dd
                            class="mt-0.5 font-mono tabular-nums text-slate-700 dark:text-slate-200"
                        >
                            {{ generatedAt }}
                        </dd>
                    </div>
                    <div>
                        <dt
                            class="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400"
                        >
                            Reporting Period
                        </dt>
                        <dd
                            class="mt-0.5 font-semibold text-slate-800 dark:text-slate-100"
                        >
                            {{ appliedRange.label }}
                        </dd>
                    </div>
                    <div>
                        <dt
                            class="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400"
                        >
                            Prepared By
                        </dt>
                        <dd
                            class="mt-0.5 border-b border-slate-300 pb-0.5 text-slate-400 dark:border-slate-600"
                        >
                            ________________
                        </dd>
                    </div>
                </dl>
            </div>
        </section>

        <!-- KPI row -->
        <section>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div
                    v-for="stat in stats"
                    :key="stat.label"
                    class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"
                >
                    <p
                        class="text-xs font-medium text-slate-500 dark:text-slate-400"
                    >
                        {{ stat.label }}
                    </p>

                    <p
                        class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
                        :class="stat.numeric ? 'font-mono tabular-nums' : ''"
                    >
                        {{ stat.value }}
                    </p>

                    <p
                        v-if="stat.subtitle"
                        class="mt-1 text-xs text-slate-500 dark:text-slate-400"
                    >
                        {{ stat.subtitle }}
                    </p>
                </div>
            </div>
        </section>

        <!-- Report notes -->
        <section
            class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"
        >
            <h2 class="text-base font-semibold text-slate-900 dark:text-white">
                Report Notes
            </h2>
            <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Basis of preparation
            </p>

            <ul
                class="mt-4 grid gap-3 text-xs leading-relaxed text-slate-600 sm:grid-cols-2 dark:text-slate-300"
            >
                <li class="flex gap-2">
                    <span aria-hidden="true">•</span>
                    <span>Completed sales only are included.</span>
                </li>
                <li class="flex gap-2">
                    <span aria-hidden="true">•</span>
                    <span>
                        Revenue uses the item price saved with each sale.
                    </span>
                </li>
                <li class="flex gap-2">
                    <span aria-hidden="true">•</span>
                    <span>
                        Dates use purchase date when available, otherwise the
                        transaction date.
                    </span>
                </li>
                <li class="flex gap-2">
                    <span aria-hidden="true">•</span>
                    <span>
                        The exported report includes certification and sign-off
                        lines.
                    </span>
                </li>
            </ul>

            <div
                class="mt-5 border-t border-slate-200 pt-4 dark:border-slate-700"
            >
                <p
                    class="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400"
                >
                    Prepared By
                </p>
                <div
                    class="mt-2 h-6 border-b border-slate-300 dark:border-slate-600"
                />
            </div>
        </section>

        <SalesReportTable
            v-model:search="search"
            v-model:sorting="sorting"
            v-model:pagination="pagination"
            v-model:page="page"
            v-model:page-size="pageSize"
            :rows="report.detail.rows"
            :total="report.detail.meta.total"
            :page-number="report.detail.meta.page"
            :page-count="report.detail.meta.pageCount"
            :detail-columns="detailColumns"
            :visible-units="visibleUnits"
            :visible-total="visibleTotal"
            :page-size-options="pageSizeOptions"
            :pending="pending"
        />
    </div>
</template>

<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type {
    PaginationState,
    SortingState,
} from '@tanstack/vue-table'
import type {
    ReportRange,
    SalesReportDetailRow,
    SalesReportResponse,
    SalesReportStat,
} from '#shared/types/report'
import SalesReportTable from '~/components/reports/SalesReportTable.vue'

defineProps<{
    report: SalesReportResponse
    stats: SalesReportStat[]
    reportId: string
    generatedAt: string
    appliedRange: ReportRange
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
