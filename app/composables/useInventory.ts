import type { TableColumn } from '@nuxt/ui'
import type { SortingState } from '@tanstack/vue-table'
import type {
    InventoryCategory,
    InventoryListResponse,
    InventoryMode,
    InventoryRow,
    InventoryStats,
} from '#shared/types/inventory'

/**
 * Fetches and tracks the shared inventory list, filters, and stats.
 * Custodian and admin pages reuse the same data, but namespace their async
 * data keys by mode so the two routes never share cached responses.
 */
export function useInventory(mode: InventoryMode) {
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

    const category = ref('all')
    const sorting = ref<SortingState>([])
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

    function buildItemQuery(): Record<string, unknown> {
        const params: Record<string, unknown> = {
            populate: 'category',
            'pagination[page]': pagination.value.pageIndex + 1,
            'pagination[pageSize]': pagination.value.pageSize,
        }

        const query = searchQuery.value
        if (query) {
            params['filters[$or][0][name][$containsi]'] = query
            params['filters[$or][1][sku][$containsi]'] = query
            params['filters[$or][2][category][name][$containsi]'] = query
        }

        if (category.value === 'uncategorized') {
            params['filters[category][$null]'] = true
        } else if (category.value !== 'all') {
            params['filters[category][name][$eq]'] = category.value
        }

        if (sorting.value.length) {
            params.sort = sorting.value
                .map((s) => {
                    const field = s.id === 'category' ? 'category.name' : s.id
                    return `${field}${s.desc ? ':desc' : ''}`
                })
                .join(',')
        }

        return params
    }

    /*
    |--------------------------------------------------------------------------
    | Data
    |--------------------------------------------------------------------------
    */

    const {
        data: itemsResponse,
        error: fetchError,
        pending,
        refresh,
    } = useAsyncData(
        dataKey('inventory-items'),
        () => strapi.get<InventoryListResponse>('/items', buildItemQuery()),
        {
            watch: [searchQuery, category, sorting, pagination],
        }
    )

    const { data: statsResponse, refresh: refreshStats } = useAsyncData(
        dataKey('inventory-stats'),
        () => strapi.get<InventoryStats>('/inventory-stats')
    )

    const { data: categoriesResponse, refresh: refreshCategories } = useAsyncData(
        dataKey('inventory-categories'),
        () =>
            strapi.get<{ data: InventoryCategory[] }>('/categories', {
                sort: 'name',
                'pagination[pageSize]': 100,
            })
    )

    const apiCategories = computed<InventoryCategory[]>(
        () => categoriesResponse.value?.data ?? []
    )

    const inventoryItems = computed<InventoryRow[]>(() => {
        return (itemsResponse.value?.data ?? []).map((item) => ({
            id: item.id,
            documentId: item.documentId,
            sku: item.sku,
            name: item.name,
            category: item.category?.name ?? 'Uncategorized',
            categoryId: item.category?.id ?? null,
            stockQty: item.stockQty,
            minThreshold: item.minThreshold,
            unit: item.unit,
            isForSale: item.isForSale,
            price: item.price ? Number(item.price) : null,
            status: item.stockQty <= item.minThreshold ? 'low' : 'healthy',
        }))
    })

    const errorMessage = computed(() => {
        const err = fetchError.value as {
            data?: { statusMessage?: string }
        } | null
        return err?.data?.statusMessage ?? 'Failed to load inventory'
    })

    const filteredTotal = computed(
        () =>
            itemsResponse.value?.meta.pagination.total ??
            inventoryItems.value.length
    )

    const categoryOptions = computed(() => [
        { label: 'All Categories', value: 'all' },
        ...apiCategories.value.map((cat) => ({
            label: cat.name,
            value: cat.name,
        })),
        { label: 'Uncategorized', value: 'uncategorized' },
    ])

    watch([searchQuery, category, sorting], () => {
        pagination.value = {
            ...pagination.value,
            pageIndex: 0,
        }
    })

    /*
    |--------------------------------------------------------------------------
    | Stats
    |--------------------------------------------------------------------------
    */

    const totalUnits = computed(
        () =>
            statsResponse.value?.totalUnits ??
            inventoryItems.value.reduce((sum, item) => sum + item.stockQty, 0)
    )

    const lowStockItems = computed(
        () =>
            statsResponse.value?.lowStockItems ??
            inventoryItems.value.filter(
                (item) => item.stockQty <= item.minThreshold
            ).length
    )

    const totalItems = computed(
        () => statsResponse.value?.totalItems ?? inventoryItems.value.length
    )

    const itemsPerCategory = computed(
        () => statsResponse.value?.itemsPerCategory ?? {}
    )

    const stats = computed(() => [
        {
            label: 'Total Items',
            value: totalItems.value,
            icon: 'i-lucide-boxes',
            tint: 'from-green-500 via-green-600 to-teal-600',
        },
        {
            label: 'Units in Stock',
            value: totalUnits.value,
            icon: 'i-lucide-package',
            tint: 'from-blue-500 to-indigo-600',
        },
        {
            label: 'Low Stock Items',
            value: lowStockItems.value,
            icon: 'i-lucide-alert-triangle',
            tint: 'from-red-500 to-rose-600',
        },
        {
            label: 'Categories',
            value: apiCategories.value.length,
            icon: 'i-lucide-tags',
            tint: 'from-amber-500 to-orange-600',
        },
    ])

    /*
    |--------------------------------------------------------------------------
    | Item table
    |--------------------------------------------------------------------------
    */

    const columns: TableColumn<InventoryRow>[] = [
        {
            accessorKey: 'id',
            header: 'ID',
            enableSorting: false,
        },
        {
            accessorKey: 'sku',
            header: 'SKU',
        },
        {
            accessorKey: 'name',
            header: 'Item Name',
        },
        {
            accessorKey: 'category',
            header: 'Category',
        },
        {
            accessorKey: 'stockQty',
            header: 'In Stock',
        },
        {
            accessorKey: 'minThreshold',
            header: 'Min. Threshold',
        },
        {
            accessorKey: 'unit',
            header: 'Unit',
        },
        {
            accessorKey: 'price',
            header: 'Price',
        },
        {
            accessorKey: 'isForSale',
            header: 'For Sale',
            enableSorting: false,
        },
        {
            id: 'status',
            header: 'Status',
            enableSorting: false,
        },
        {
            id: 'actions',
            header: 'Actions',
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

        // Stats and categories
        stats,
        lowStockItems,
        apiCategories,
        categoryOptions,
        itemsPerCategory,

        // Refresh actions
        refresh,
        refreshStats,
        refreshCategories,
    }
}
