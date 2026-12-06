export type TransactionStatus = 'Pending' | 'Completed' | 'Voided'

export type TransactionType =
    | 'SALE'
    | 'DEPARTMENT_SUPPLY'
    | 'DEPARTMENT_BORROW'

export type TransactionMode = 'admin' | 'custodian'

export interface RecentTransaction {
    id: number
    createdAt: string
    orderStatus: TransactionStatus
    custodian: {
        id: number
        username: string
    } | null
}

export interface TransactionItem {
    id: number
    qtyPulled: number
    item: {
        id: number
        name: string
        sku: string
    }
}

export interface RecentTransactionRow {
    id: number
    date: string
    createdAt?: string
    orderStatus: TransactionStatus
    custodian: { id: number; username: string } | null
    receiptNumber?: string | null
    purchaseDate?: string | null
    studentName?: string | null
    studentIdNumber?: string | null
    notes?: string | null
    type?: string
    items?: TransactionItem[]
}

export interface StrapiTransactionItem {
    id: number
    qtyPulled: number
    item: {
        id: number
        name: string
        sku: string
        unit: string
        stockQty: number
    } | null
}

export interface StrapiTransaction {
    id: number
    documentId: string
    type?: TransactionType | null
    orderStatus: TransactionStatus
    notes?: string | null
    departmentName?: string | null
    borrowerName?: string | null
    returnDate?: string | null
    isReturned?: boolean | null
    receiptNumber?: string | null
    studentIdNumber?: string | null
    studentName?: string | null
    purchaseDate?: string | null
    total?: number | string | null
    custodian: {
        id: number
        username: string
        email?: string
    } | null
    items: StrapiTransactionItem[]
    createdAt: string
    updatedAt?: string
}

export interface TransactionRow {
    id: number
    date: string
    custodian: string
    itemCount: number
    totalQty: number
    status: TransactionStatus
    notes: string
}

export interface TransactionStats {
    total: number
    pending: number
    completed: number
    voided: number
}

export interface TransactionListResponse {
    data: StrapiTransaction[]
    meta: {
        pagination: {
            page: number
            pageSize: number
            pageCount: number
            total: number
        }
    }
}

export interface TransactionDetailField {
    label: string
    value: string
    mono?: boolean
}
