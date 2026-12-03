export type InventoryMode = 'admin' | 'custodian'

export interface InventoryItem {
    id: number
    sku: string
    name: string
    category: string
    stockQty: number
    minThreshold: number
    unit: string
    status: string
    isForSale: boolean
    price: number | null
}

/**
 * A normalized inventory row that keeps the Strapi identifiers needed for
 * edit/delete operations alongside the display fields.
 */
export interface InventoryRow extends InventoryItem {
    documentId: string
    categoryId: number | null
}

export interface StrapiInventoryItem {
    id: number
    documentId: string
    name: string
    sku: string
    stockQty: number
    minThreshold: number
    unit: string
    isForSale: boolean
    price: string | null
    category: {
        id: number
        name: string
    } | null
}

export interface InventoryCategory {
    id: number
    documentId: string
    name: string
}

export interface InventoryStats {
    totalItems: number
    totalUnits: number
    lowStockItems: number
    itemsPerCategory: Record<string, number>
}

export interface InventoryListResponse {
    data: StrapiInventoryItem[]
    meta: {
        pagination: {
            page: number
            pageSize: number
            pageCount: number
            total: number
        }
    }
}

export interface InventoryItemForm {
    name: string
    sku: string
    unit: string
    stockQty: number
    minThreshold: number
    categoryId: number
    isForSale: boolean
    price: number | null
}
