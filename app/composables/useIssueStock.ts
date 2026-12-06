export interface RequestableItem {
    id: number
    name: string
    sku: string
    stockQty: number
    unit: string
}

export type DepartmentTransactionType =
    | 'DEPARTMENT_SUPPLY'
    | 'DEPARTMENT_BORROW'

export interface IssueCartLine {
    itemId: number
    name: string
    unit: string
    stockQty: number
    qty: number
}

/**
 * Owns the issue-stock modal state: catalog, cart, persisted draft, form
 * validation, and the request/issue submissions. The component keeps only the
 * layout and modal open/submitted events.
 */
export function useIssueStock(isOpen: () => boolean) {
    const strapi = useStrapi()
    const toast = useToast()

    const transactionTypeOptions: {
        label: string
        value: DepartmentTransactionType
    }[] = [
        { label: 'Department supply', value: 'DEPARTMENT_SUPPLY' },
        { label: 'Department borrow', value: 'DEPARTMENT_BORROW' },
    ]

    const issuing = ref(false)
    const requesting = ref(false)
    const issueError = ref('')
    const issueNotes = ref('')
    const issueSearch = ref('')
    const loadingCatalog = ref(false)
    const issueCatalog = ref<RequestableItem[]>([])
    const issueCart = ref<Record<number, number>>({})
    const issueCartOrder = ref<number[]>([])
    const issueType = ref<DepartmentTransactionType>('DEPARTMENT_SUPPLY')
    const issueDepartmentName = ref('')
    const issueBorrowerName = ref('')
    const issueReturnDate = ref('')
    const fieldErrors = reactive({
        departmentName: undefined as string | undefined,
        borrowerName: undefined as string | undefined,
        returnDate: undefined as string | undefined,
    })

    function clearFieldErrors() {
        fieldErrors.departmentName = undefined
        fieldErrors.borrowerName = undefined
        fieldErrors.returnDate = undefined
    }

    watch(issueDepartmentName, () => {
        if (fieldErrors.departmentName) {
            fieldErrors.departmentName = undefined
        }
    })

    watch(issueBorrowerName, () => {
        if (fieldErrors.borrowerName) {
            fieldErrors.borrowerName = undefined
        }
    })

    watch(issueReturnDate, () => {
        if (fieldErrors.returnDate) {
            fieldErrors.returnDate = undefined
        }
    })

    watch(issueType, () => {
        if (fieldErrors.returnDate && issueType.value !== 'DEPARTMENT_BORROW') {
            fieldErrors.returnDate = undefined
        }
    })

    /*
    |--------------------------------------------------------------------------
    | Draft persistence
    |--------------------------------------------------------------------------
    */

    const { loadDraft, clearDraft } = useIssueStockDraft({
        isOpen,
        issueCart,
        issueCartOrder,
        issueNotes,
        issueType,
        issueDepartmentName,
        issueBorrowerName,
        issueReturnDate,
    })

    /*
    |--------------------------------------------------------------------------
    | Catalog
    |--------------------------------------------------------------------------
    */

    async function loadIssueCatalog() {
        loadingCatalog.value = true
        issueError.value = ''
        try {
            const response = await strapi.get<{ data: RequestableItem[] }>(
                '/items',
                {
                    sort: 'name:asc',
                    'pagination[pageSize]': 100,
                    populate: 'category',
                }
            )
            issueCatalog.value = response.data
        } catch (err) {
            issueError.value =
                (err as Error).message ??
                'Failed to load items. Please try again.'
        } finally {
            loadingCatalog.value = false
        }
    }

    watch(isOpen, (open) => {
        if (!open) return
        issueError.value = ''
        issueSearch.value = ''

        const restored = loadDraft()
        if (!restored) {
            issueNotes.value = ''
            issueCart.value = {}
            issueCartOrder.value = []
            issueType.value = 'DEPARTMENT_SUPPLY'
            issueDepartmentName.value = ''
            issueBorrowerName.value = ''
            issueReturnDate.value = ''
        }
        clearFieldErrors()

        if (issueCatalog.value.length === 0) {
            loadIssueCatalog()
        }
    })

    const filteredIssueCatalog = computed(() => {
        const query = issueSearch.value.trim().toLowerCase()
        if (!query) return issueCatalog.value
        return issueCatalog.value.filter(
            (item) =>
                item.name.toLowerCase().includes(query) ||
                item.sku.toLowerCase().includes(query)
        )
    })

    /*
    |--------------------------------------------------------------------------
    | Cart
    |--------------------------------------------------------------------------
    */

    function cartQty(itemId: number): number {
        return issueCart.value[itemId] ?? 0
    }

    function addToCart(item: RequestableItem) {
        const current = cartQty(item.id)
        if (current >= item.stockQty) return

        issueCart.value = {
            ...issueCart.value,
            [item.id]: current + 1,
        }
        if (current === 0) {
            issueCartOrder.value = [...issueCartOrder.value, item.id]
        }
    }

    function removeFromCart(itemId: number) {
        issueCart.value = Object.fromEntries(
            Object.entries(issueCart.value).filter(
                ([id]) => Number(id) !== itemId
            )
        )
        issueCartOrder.value = issueCartOrder.value.filter(
            (id) => id !== itemId
        )
    }

    function clearCart() {
        issueCart.value = {}
        issueCartOrder.value = []
        issueNotes.value = ''
        clearDraft()
    }

    function setCartQty(itemId: number, qty: number | undefined) {
        issueCart.value = {
            ...issueCart.value,
            [itemId]: qty ?? 0,
        }
    }

    const cartLines = computed<IssueCartLine[]>(() => {
        const byId = new Map(
            issueCatalog.value.map((item) => [item.id, item])
        )

        return issueCartOrder.value
            .map((itemId) => byId.get(itemId))
            .filter((item): item is RequestableItem => item !== undefined)
            .map((item) => ({
                itemId: item.id,
                name: item.name,
                unit: item.unit,
                stockQty: item.stockQty,
                qty: Math.min(cartQty(item.id), item.stockQty),
            }))
            .filter((line) => line.qty > 0)
    })

    const cartTotalQty = computed(() =>
        cartLines.value.reduce((sum, line) => sum + line.qty, 0)
    )

    /*
    |--------------------------------------------------------------------------
    | Submit
    |--------------------------------------------------------------------------
    */

    function validateTransactionDetails(): {
        type: DepartmentTransactionType
        departmentName: string
        borrowerName: string
        returnDate?: string
    } | null {
        clearFieldErrors()

        const departmentName = issueDepartmentName.value.trim()
        const borrowerName = issueBorrowerName.value.trim()

        if (!departmentName) {
            fieldErrors.departmentName = 'Department name is required.'
        }

        if (!borrowerName) {
            fieldErrors.borrowerName =
                'Borrower or recipient name is required.'
        }

        let returnDate: string | undefined
        if (issueType.value === 'DEPARTMENT_BORROW') {
            const rawReturnDate = issueReturnDate.value.trim()
            const timestamp = Date.parse(rawReturnDate)

            if (!rawReturnDate || Number.isNaN(timestamp)) {
                fieldErrors.returnDate =
                    'A valid expected return date is required for borrowed items.'
            } else {
                returnDate = new Date(timestamp).toISOString()
            }
        }

        const firstError =
            fieldErrors.departmentName ??
            fieldErrors.borrowerName ??
            fieldErrors.returnDate

        if (firstError) {
            issueError.value = firstError
            return null
        }

        return {
            type: issueType.value,
            departmentName,
            borrowerName,
            ...(returnDate ? { returnDate } : {}),
        }
    }

    function validateCart(): IssueCartLine[] | null {
        const lines = cartLines.value
        if (lines.length === 0) {
            issueError.value = 'Add at least one item to the cart.'
            return null
        }

        for (const line of lines) {
            if (line.qty < 1 || line.qty > line.stockQty) {
                issueError.value = `Quantity for "${line.name}" must be between 1 and ${line.stockQty}.`
                return null
            }
        }

        return lines
    }

    async function submitIssue(): Promise<boolean> {
        if (issuing.value) return false

        const lines = validateCart()
        if (!lines) return false

        const details = validateTransactionDetails()
        if (!details) return false

        issuing.value = true
        issueError.value = ''

        try {
            await strapi.post('/transactions/issue', {
                ...details,
                items: lines.map((line) => ({
                    item: line.itemId,
                    qtyPulled: line.qty,
                })),
                notes: issueNotes.value.trim() || undefined,
            })
            clearDraft()
            toast.add({
                title: 'Stock issued',
                description: `${cartTotalQty.value} unit(s) issued across ${lines.length} item(s).`,
            })
            return true
        } catch (err) {
            issueError.value =
                (err as Error).message ??
                'Failed to issue stock. Please try again.'
            return false
        } finally {
            issuing.value = false
        }
    }

    async function submitRequest(): Promise<boolean> {
        if (requesting.value) return false

        const lines = validateCart()
        if (!lines) return false

        const details = validateTransactionDetails()
        if (!details) return false

        requesting.value = true
        issueError.value = ''

        try {
            await strapi.post('/transactions/request', {
                ...details,
                items: lines.map((line) => ({
                    item: line.itemId,
                    qtyPulled: line.qty,
                })),
                notes: issueNotes.value.trim() || undefined,
            })
            clearDraft()
            toast.add({
                title: 'Request submitted',
                description: `Order for ${cartTotalQty.value} unit(s) across ${lines.length} item(s) submitted for approval.`,
            })
            return true
        } catch (err) {
            issueError.value =
                (err as Error).message ??
                'Failed to submit request. Please try again.'
            return false
        } finally {
            requesting.value = false
        }
    }

    return {
        transactionTypeOptions,
        issuing,
        requesting,
        issueError,
        issueNotes,
        issueSearch,
        loadingCatalog,
        issueCatalog,
        issueCart,
        issueType,
        issueDepartmentName,
        issueBorrowerName,
        issueReturnDate,
        fieldErrors,
        filteredIssueCatalog,
        cartLines,
        cartTotalQty,
        cartQty,
        addToCart,
        removeFromCart,
        clearCart,
        setCartQty,
        submitIssue,
        submitRequest,
    }
}
