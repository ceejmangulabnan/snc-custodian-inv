import type { SalesReportDetailRow } from '#shared/types/report'

export function toDateInput(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${date.getFullYear()}-${month}-${day}`
}

export function toMonthInput(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0')
    return `${date.getFullYear()}-${month}`
}

export function parseDateInput(value: string, endOfDay: boolean): Date {
    const [year, month, day] = value.split('-').map(Number)
    if (!year || !month || !day) {
        const today = new Date()
        return endOfDay
            ? new Date(
                  today.getFullYear(),
                  today.getMonth(),
                  today.getDate(),
                  23,
                  59,
                  59,
                  999
              )
            : new Date(today.getFullYear(), today.getMonth(), today.getDate())
    }

    return endOfDay
        ? new Date(year, month - 1, day, 23, 59, 59, 999)
        : new Date(year, month - 1, day)
}

export function formatMoney(value: number | null | undefined): string {
    if (value == null) {
        return '—'
    }
    return '₱' + value.toFixed(2)
}

export function formatDateTime(iso: string | null | undefined): string {
    if (!iso || Number.isNaN(Date.parse(iso))) {
        return '—'
    }

    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date(iso))
}

export function formatGeneratedAt(): string {
    return new Intl.DateTimeFormat('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date())
}

export function reportDateKey(iso: string, tzOffsetMinutes: number): string {
    const local = new Date(Date.parse(iso) + tzOffsetMinutes * 60_000)
    return local.toISOString().slice(0, 10).replace(/-/g, '')
}

export function itemSummary(row: SalesReportDetailRow): string {
    return (
        row.lines
            .map((line) => `${line.qtyPulled} × ${line.name}`)
            .join(', ') || '—'
    )
}

export function itemBreakdown(row: SalesReportDetailRow): string {
    return (
        row.lines
            .map(
                (line) =>
                    `${line.qtyPulled} × ${line.name} @ ${formatMoney(line.unitPrice)} = ${formatMoney(line.lineTotal)}`
            )
            .join('; ') || '—'
    )
}
