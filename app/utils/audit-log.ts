import type {
    AuditLogAction,
    AuditLogCategory,
} from '#shared/types/audit-log'

export type AuditBadgeColor =
    | 'info'
    | 'success'
    | 'warning'
    | 'error'
    | 'neutral'

export function formatAuditTimestamp(iso: string): string {
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
    }).format(new Date(iso))
}

export function auditDateKey(iso: string): string {
    const date = new Date(iso)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

export function auditCategoryColor(value: AuditLogCategory): AuditBadgeColor {
    switch (value) {
        case 'Auth':
            return 'info'
        case 'Inventory':
            return 'success'
        case 'Transaction':
            return 'warning'
        case 'User':
            return 'error'
        default:
            return 'neutral'
    }
}

export function auditActionColor(value: AuditLogAction): AuditBadgeColor {
    switch (value) {
        case 'Login':
        case 'Logout':
            return 'info'
        case 'Stock In':
        case 'Transaction Completed':
            return 'success'
        case 'Stock Out':
        case 'Threshold Reached':
            return 'warning'
        case 'Transaction Voided':
        case 'Item Deleted':
        case 'User Deleted':
            return 'error'
        default:
            return 'neutral'
    }
}
