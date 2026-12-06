import type { TableColumn } from '@nuxt/ui'
import type { SortingState } from '@tanstack/vue-table'
import type {
    ReportRange,
    SalesReportDetailRow,
    SalesReportQuery,
    SalesReportResponse,
    SalesReportStat,
} from '#shared/types/report'
import {
    formatMoney,
    parseDateInput,
    reportDateKey,
    toDateInput,
    toMonthInput,
} from '~/utils/report-format'

export type ReportPeriodMode = 'monthly' | 'yearly' | 'manual'

export function useSalesReport() {
    const strapi = useStrapi()
    const today = new Date()

    const periodMode = ref<ReportPeriodMode>('monthly')
    const month = ref(toMonthInput(today))
    const year = ref(today.getFullYear())
    const manualStart = ref(toDateInput(today))
    const manualEnd = ref(toDateInput(today))
    const yearOptions = Array.from(
        { length: 10 },
        (_, index) => today.getFullYear() - index
    )

    const search = ref('')
    const searchQuery = ref('')
    let searchTimer: ReturnType<typeof setTimeout> | null = null

    watch(search, () => {
        if (searchTimer) {
            clearTimeout(searchTimer)
        }
        searchTimer = setTimeout(() => {
            searchQuery.value = search.value.trim()
            pagination.value = { ...pagination.value, pageIndex: 0 }
        }, 300)
    })

    onUnmounted(() => {
        if (searchTimer) {
            clearTimeout(searchTimer)
        }
    })

    function computeRange(): ReportRange {
        const tzOffsetMinutes = -today.getTimezoneOffset()

        if (periodMode.value === 'yearly') {
            const selectedYear = year.value
            return {
                start: new Date(selectedYear, 0, 1).toISOString(),
                end: new Date(
                    selectedYear,
                    11,
                    31,
                    23,
                    59,
                    59,
                    999
                ).toISOString(),
                label: String(selectedYear),
                tzOffsetMinutes,
            }
        }

        if (periodMode.value === 'manual') {
            const start = parseDateInput(manualStart.value, false)
            const end = parseDateInput(manualEnd.value, true)

            return {
                start: start.toISOString(),
                end: end.toISOString(),
                label: `${toDateInput(start)} – ${toDateInput(end)}`,
                tzOffsetMinutes,
            }
        }

        const [selectedYear, selectedMonth] = month.value.split('-').map(Number)
        const startYear = selectedYear || today.getFullYear()
        const startMonth = selectedMonth || today.getMonth() + 1
        const start = new Date(startYear, startMonth - 1, 1)
        const end = new Date(startYear, startMonth, 0, 23, 59, 59, 999)

        return {
            start: start.toISOString(),
            end: end.toISOString(),
            label: new Intl.DateTimeFormat('en-US', {
                month: 'long',
                year: 'numeric',
            }).format(start),
            tzOffsetMinutes,
        }
    }

    // Period selectors are draft state; only applyPeriod promotes them to the
    // range used by the query, so editing them never triggers a fetch.
    const appliedRange = ref<ReportRange>(computeRange())
    const periodDirty = computed(
        () =>
            JSON.stringify(computeRange()) !==
            JSON.stringify(appliedRange.value)
    )
    const invalidRange = computed(
        () =>
            periodMode.value === 'manual' &&
            manualStart.value > manualEnd.value
    )
    const sorting = ref<SortingState>([])
    const pagination = ref({ pageIndex: 0, pageSize: 10 })
    const pageSizeOptions = [10, 20, 50]

    const page = computed({
        get: () => pagination.value.pageIndex + 1,
        set: (value: number) => {
            pagination.value = { ...pagination.value, pageIndex: value - 1 }
        },
    })

    const pageSize = computed({
        get: () => pagination.value.pageSize,
        set: (value: number) => {
            pagination.value = {
                ...pagination.value,
                pageSize: value,
                pageIndex: 0,
            }
        },
    })

    function buildQuery(exportAll = false): SalesReportQuery {
        const sort = sorting.value[0]
        const fields: Record<string, string> = {
            date: 'date',
            receipt: 'receipt',
            student: 'student',
            cashier: 'cashier',
            total: 'total',
        }

        return {
            start: appliedRange.value.start,
            end: appliedRange.value.end,
            page: page.value,
            pageSize: pageSize.value,
            search: searchQuery.value,
            sort: sort
                ? `${fields[sort.id] ?? 'date'}:${sort.desc ? 'desc' : 'asc'}`
                : 'date:desc',
            ...(exportAll ? { export: '1' as const } : {}),
        }
    }

    // A string key keeps useAsyncData in sync with nested pagination changes.
    const queryKey = computed(() => JSON.stringify(buildQuery()))

    const { data, error, pending, refresh } = useAsyncData(
        'salesReport',
        () =>
            strapi.get<SalesReportResponse>('/reports/sales', {
                ...buildQuery(),
            }),
        { watch: [queryKey] }
    )

    const report = computed(() => data.value ?? null)
    const fetchError = computed(() =>
        error.value
            ? (error.value as Error).message || 'Failed to load report'
            : ''
    )

    function applyPeriod() {
        appliedRange.value = computeRange()
        pagination.value = { ...pagination.value, pageIndex: 0 }
    }

    /* -------------------------------------------------------------------- */
    /* Presentation state                                                   */
    /* -------------------------------------------------------------------- */

    const reportId = computed(() => {
        const range = appliedRange.value
        return `CSR-${reportDateKey(range.start, range.tzOffsetMinutes)}-${reportDateKey(range.end, range.tzOffsetMinutes)}`
    })

    const stats = computed<SalesReportStat[]>(() => {
        const summary = report.value?.summary
        const students = summary?.students ?? 0

        return [
            {
                label: 'Completed Sales',
                value: summary?.sales ?? '—',
                subtitle: `${students} student${students === 1 ? '' : 's'}`,
                numeric: false,
            },
            {
                label: 'Units Sold',
                value: summary?.units ?? '—',
                subtitle: '',
                numeric: true,
            },
            {
                label: 'Gross Revenue (₱)',
                value: formatMoney(summary?.revenue),
                subtitle: '',
                numeric: true,
            },
            {
                label: 'Average Sale (₱)',
                value: formatMoney(summary?.averageSale),
                subtitle: '',
                numeric: true,
            },
        ]
    })

    const visibleRows = computed(() => report.value?.detail.rows ?? [])
    const visibleUnits = computed(() =>
        visibleRows.value.reduce(
            (sum, row) =>
                sum +
                row.lines.reduce(
                    (lineSum, line) => lineSum + line.qtyPulled,
                    0
                ),
            0
        )
    )
    const visibleTotal = computed(() =>
        visibleRows.value.reduce((sum, row) => sum + (row.total ?? 0), 0)
    )

    const detailColumns: TableColumn<SalesReportDetailRow>[] = [
        {
            accessorKey: 'receiptNumber',
            id: 'receipt',
            header: 'Receipt #',
            footer: '',
            meta: {
                class: {
                    th: 'whitespace-nowrap',
                    td: 'whitespace-nowrap',
                },
            },
        },
        {
            accessorKey: 'effectiveDate',
            id: 'date',
            header: 'Date',
            meta: {
                class: {
                    th: 'whitespace-nowrap',
                    td: 'whitespace-nowrap',
                },
            },
        },
        {
            accessorKey: 'studentName',
            id: 'student',
            header: 'Student',
        },
        {
            id: 'items',
            header: 'Items',
            enableSorting: false,
        },
        {
            id: 'units',
            header: 'Units',
            enableSorting: false,
            footer: '',
            meta: {
                class: {
                    th: 'text-right whitespace-nowrap',
                    td: 'text-right whitespace-nowrap',
                },
            },
        },
        {
            accessorKey: 'total',
            header: 'Total',
            footer: '',
            meta: {
                class: {
                    th: 'text-right whitespace-nowrap',
                    td: 'text-right whitespace-nowrap',
                },
            },
        },
        {
            accessorKey: 'notes',
            header: 'Notes',
            enableSorting: false,
            meta: {
                class: {
                    td: 'hidden xl:table-cell whitespace-nowrap',
                    th: 'hidden xl:table-cell whitespace-nowrap',
                },
            },
        },
    ]

    return {
        periodMode,
        month,
        year,
        yearOptions,
        manualStart,
        manualEnd,
        appliedRange,
        periodDirty,
        invalidRange,
        search,
        sorting,
        pagination,
        page,
        pageSize,
        pageSizeOptions,
        report,
        fetchError,
        pending,
        stats,
        reportId,
        detailColumns,
        visibleUnits,
        visibleTotal,
        buildQuery,
        applyPeriod,
        refresh,
    }
}
