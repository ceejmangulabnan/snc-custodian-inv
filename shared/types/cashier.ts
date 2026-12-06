export interface SaleItem {
    id: number
    name: string
    sku: string
    stockQty: number
    minThreshold: number
    unit: string
    price: number | null
}

export interface SaleTransaction {
    id: number
    documentId: string
    orderStatus: 'Pending' | 'Completed' | 'Voided'
    notes?: string | null
    receiptNumber?: string | null
    studentIdNumber?: string | null
    studentName?: string | null
    purchaseDate?: string | null
}

export interface ReceiptLine {
    itemId: number
    name: string
    qty: number
    lineTotal: number
}

export interface Receipt {
    id: number
    total: number
    notes?: string
    receiptNumber?: string
    studentIdNumber?: string
    studentName?: string
    purchaseDate?: string
    lines: ReceiptLine[]
}

export interface CartLine {
    item: SaleItem
    qty: number
}

export interface CartExposed {
    cartQty: (itemId: number) => number
    addToCart: (item: SaleItem) => void
}

export interface PaginationMeta {
    page: number
    pageSize: number
    total: number
    pageCount: number
}

export interface ItemListResponse {
    data: SaleItem[]
    meta: {
        pagination: PaginationMeta
    }
}
