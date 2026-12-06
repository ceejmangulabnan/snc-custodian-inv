import type { TableColumn } from '@nuxt/ui'
import type { ExpandedState, SortingState } from '@tanstack/vue-table'
import type {
    TransactionListResponse,
    TransactionMode,
    TransactionRow,
    TransactionStats,
    StrapiTransaction,
} from '#shared/types/transaction'

/**
 * Fetches and tracks the shared transaction list, filters, stats, and table
 * configuration. Async data keys are namespaced by mode so the custodian and
 * admin routes never share cached responses.
 */
export function useTransactions(mode: TransactionMode) {
    const strapi = useStrapi()
    const dataKey = (name: string) => `${mode}:${name}`

    /*
    |--------------------------------------------------------------------------
    | Filters
    |--------------------------------------------------------------------------
    */

    const search = ref('')
    const searchQuery = ref('')
    let searchTimer: ReturnType<typeof setTimeout> | null = null

    watch(search, () => {
        if (searchTimer) {
            clearTimeout(searchTimer)
        }
        searchTimer = setTimeout(() => {
            searchQuery.value = search.value.trim()
        }, 300)
    })

    onUnmounted(() => {
        if (searchTimer) {
            clearTimeout(searchTimer)
        }
    })

    const status = ref('all')
    const sorting = ref<SortingState>([{ id: 'date', desc: true }])
    const expandedRows = ref<ExpandedState>({})
    const pagination = ref({ pageIndex: 0, pageSize: 10 })

    const page = computed({
        get: () => pagination.value.pageIndex + 1,
        set: (value: number) => {
            pagination.value = {
                ...pagination.value,
                pageIndex: value - 1,
            }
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

    const pageSizeOptions = [
        { label: '5 per page', value: 5 },
        { label: '10 per page', value: 10 },
        { label: '20 per page', value: 20 },
        { label: '50 per page', value: 50 },
    ]

    const statusOptions = computed(() => [
        { label: 'All Statuses', value: 'all' },
        ...(['Pending', 'Completed', 'Voided'] as const).map((item) => ({
            label: item,
            value: item,
        })),
    ])

    /*
    |--------------------------------------------------------------------------
    | Data
    |--------------------------------------------------------------------------
    */

    const {
        data: transactionsResponse,
        error: fetchError,
        pending,
        refresh,
    } = useAsyncData(
        dataKey('transactions'),
        () =>
            strapi.get<TransactionListResponse>(
                '/transactions',
                buildTransactionQuery({
                    search: searchQuery.value,
                    status: status.value,
                    sorting: sorting.value,
                    pageIndex: pagination.value.pageIndex,
                    pageSize: pagination.value.pageSize,
                })
            ),
        {
            watch: [searchQuery, status, sorting, pagination],
        }
    )

    const { data: statsResponse, refresh: refreshStats } = useAsyncData(
        dataKey('transactions-stats'),
        () => strapi.get<TransactionStats>('/transactions-stats')
    )

    const transactions = computed<TransactionRow[]>(() =>
        (transactionsResponse.value?.data ?? []).map((transaction) => ({
            id: transaction.id,
            date: transaction.createdAt,
            custodian: transaction.custodian?.username ?? '—',
            itemCount: transaction.items.length,
            totalQty: transaction.items.reduce(
                (sum, line) => sum + line.qtyPulled,
                0
            ),
            status: transaction.orderStatus,
            notes: transaction.notes ?? '',
        }))
    )

    const findStrapiTransactionById = (
        id: number
    ): StrapiTransaction | undefined =>
        (transactionsResponse.value?.data ?? []).find(
            (transaction) => transaction.id === id
        )

    const filteredTotal = computed(
        () =>
            transactionsResponse.value?.meta.pagination.total ??
            transactions.value.length
    )

    const errorMessage = computed(() => {
        const err = fetchError.value as {
            data?: { statusMessage?: string }
        } | null
        return err?.data?.statusMessage ?? 'Failed to load transactions'
    })

    watch([searchQuery, status, sorting], () => {
        pagination.value = {
            ...pagination.value,
            pageIndex: 0,
        }
        expandedRows.value = {}
    })

    /*
    |--------------------------------------------------------------------------
    | Stats
    |--------------------------------------------------------------------------
    */

    const pendingCount = computed(() => statsResponse.value?.pending ?? 0)

    const stats = computed(() => {
        const items = [
            {
                label: 'Total Transactions',
                value: statsResponse.value?.total ?? 0,
                icon: 'i-lucide-clipboard-list',
                tint: 'from-amber-500 to-orange-600',
            },
            {
                label: 'Pending',
                value: statsResponse.value?.pending ?? 0,
                icon: 'i-lucide-hourglass',
                tint: 'from-slate-500 to-slate-700',
            },
            {
                label: 'Completed',
                value: statsResponse.value?.completed ?? 0,
                icon: 'i-lucide-circle-check',
                tint: 'from-green-500 via-green-600 to-teal-600',
            },
        ]

        if (mode === 'admin') {
            items.push({
                label: 'Voided',
                value: statsResponse.value?.voided ?? 0,
                icon: 'i-lucide-ban',
                tint: 'from-red-500 to-rose-600',
            })
        }

        return items
    })

    function formatRefreshTime(date: Date): string {
        return new Intl.DateTimeFormat('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            second: '2-digit',
        }).format(date)
    }

    const lastRefreshed = ref(formatRefreshTime(new Date()))

    watch(pending, (value) => {
        if (!value) {
            lastRefreshed.value = formatRefreshTime(new Date())
        }
    })

    /*
    |--------------------------------------------------------------------------
    | Table
    |--------------------------------------------------------------------------
    */

    const columns: TableColumn<TransactionRow>[] = [
        {
            id: 'expand',
            header: '',
            enableSorting: false,
            meta: {
                class: {
                    td: 'w-10',
                    th: 'w-10',
                },
            },
        },
        {
            accessorKey: 'id',
            header: 'ID',
            enableSorting: true,
        },
        {
            accessorKey: 'date',
            header: 'Date',
            enableSorting: true,
        },
        {
            accessorKey: 'custodian',
            header: 'Custodian',
            enableSorting: true,
        },
        {
            accessorKey: 'itemCount',
            header: 'Items',
            enableSorting: false,
        },
        {
            accessorKey: 'totalQty',
            header: 'Qty',
            enableSorting: false,
        },
        {
            accessorKey: 'status',
            header: 'Status',
            enableSorting: true,
        },
        {
            id: 'notes',
            header: 'Notes',
            enableSorting: false,
        },
        {
            id: 'actions',
            header: mode === 'admin' ? 'Actions' : '',
            enableSorting: false,
            meta: {
                class: {
                    td: 'text-right pr-4',
                    th: 'text-right pr-4',
                },
            },
        },
    ]

    return {
        // Filters and table state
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

        // Data
        transactions,
        findStrapiTransactionById,
        filteredTotal,
        fetchError,
        pending,
        errorMessage,

        // Stats
        pendingCount,
        stats,
        lastRefreshed,

        // Refresh actions
        refresh,
        refreshStats,
    }
}
