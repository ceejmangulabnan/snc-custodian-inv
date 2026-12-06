import type {
    TransactionStatus,
    TransactionType,
} from '#shared/types/transaction'

export function formatTransactionDate(iso: string): string {
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date(iso))
}

export function formatTransactionTotal(
    value: number | string | null | undefined
): string {
    if (value == null) return '—'

    const amount = Number(value)
    return Number.isFinite(amount) ? `₱${amount.toFixed(2)}` : String(value)
}

export function transactionStatusColor(
    value: TransactionStatus
): 'neutral' | 'success' | 'error' {
    if (value === 'Completed') return 'success'
    if (value === 'Voided') return 'error'
    return 'neutral'
}

export function transactionStatusIcon(value: TransactionStatus): string {
    if (value === 'Completed') return 'i-lucide-circle-check'
    if (value === 'Voided') return 'i-lucide-ban'
    return 'i-lucide-hourglass'
}

export function transactionTypeLabel(type?: TransactionType | null): string {
    if (type === 'SALE') return 'Sale'
    if (type === 'DEPARTMENT_SUPPLY') return 'Department Supply'
    if (type === 'DEPARTMENT_BORROW') return 'Department Borrow'
    return 'Transaction'
}
