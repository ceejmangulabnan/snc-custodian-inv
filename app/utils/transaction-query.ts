import type { SortingState } from '@tanstack/vue-table'

interface TransactionQueryState {
    search: string
    status: string
    sorting: SortingState
    pageIndex: number
    pageSize: number
}

const searchableFields: string[][] = [
    ['type'],
    ['orderStatus'],
    ['notes'],
    ['departmentName'],
    ['borrowerName'],
    ['receiptNumber'],
    ['studentIdNumber'],
    ['studentName'],
    ['purchaseDate'],
    ['returnDate'],
    ['isReturned'],
    ['total'],
    ['createdAt'],
    ['updatedAt'],
    ['custodian', 'username'],
    ['custodian', 'email'],
    ['items', 'item', 'name'],
    ['items', 'item', 'sku'],
    ['items', 'item', 'unit'],
    ['items', 'qtyPulled'],
    ['items', 'unitPrice'],
    ['items', 'lineTotal'],
]

const sortFieldMap: Record<string, string> = {
    id: 'id',
    date: 'createdAt',
    status: 'orderStatus',
    custodian: 'custodian.username',
}

/**
 * Builds the Strapi query for the transaction list. Search values are matched
 * with `$containsi` across every displayed/detail field, plus a normalized
 * transaction type and an exact numeric ID match.
 */
export function buildTransactionQuery({
    search,
    status,
    sorting,
    pageIndex,
    pageSize,
}: TransactionQueryState): Record<string, unknown> {
    const params: Record<string, unknown> = {
        'populate[custodian]': 'true',
        'populate[items][populate][item]': 'true',
        'pagination[page]': pageIndex + 1,
        'pagination[pageSize]': pageSize,
    }

    const query = search.trim()
    if (query) {
        let filterIndex = 0

        for (const path of searchableFields) {
            const key = path.map((part) => `[${part}]`).join('')
            params[`filters[$or][${filterIndex}]${key}[$containsi]`] = query
            filterIndex += 1
        }

        // Let "department supply" match the DEPARTMENT_SUPPLY enum value.
        const typeQuery = query.replace(/\s+/g, '_')
        if (typeQuery !== query) {
            params[`filters[$or][${filterIndex}][type][$containsi]`] = typeQuery
            filterIndex += 1
        }

        const maybeId = Number(query)
        if (Number.isInteger(maybeId) && maybeId > 0) {
            params[`filters[$or][${filterIndex}][id][$eq]`] = maybeId
        }
    }

    if (status !== 'all') {
        params['filters[orderStatus][$eq]'] = status
    }

    const sort = sorting.length
        ? sorting
              .map((s) => {
                  const field = sortFieldMap[s.id] ?? s.id
                  return `${field}${s.desc ? ':desc' : ''}`
              })
              .join(',')
        : 'createdAt:desc'

    params.sort = sort

    return params
}
