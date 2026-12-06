<template>
    <UModal
        :open="open"
        :ui="{ content: 'rounded-[28px]' }"
        @update:open="emit('update:open', $event)"
    >
        <template #content>
            <div
                class="relative flex min-h-0 flex-col overflow-hidden rounded-[28px] border border-green-100 bg-white/90 p-6 shadow-xl backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/90"
            >
                <div class="flex items-start justify-between gap-4">
                    <div class="flex items-start gap-4">
                        <div
                            class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-amber-500 to-orange-600 text-white shadow-[0_10px_30px_rgba(245,158,11,0.35)]"
                        >
                            <UIcon
                                name="i-lucide-clipboard-list"
                                class="size-5"
                            />
                        </div>

                        <div>
                            <h2
                                class="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                            >
                                Transaction #{{ transaction?.id }}
                            </h2>

                            <p
                                class="mt-0.5 text-sm text-slate-500 dark:text-slate-400"
                            >
                                {{ transactionTypeLabel(transaction?.type) }}
                                · Recorded by
                                {{
                                    transaction?.custodian?.username ?? 'Unknown'
                                }}
                                on
                                {{
                                    transaction
                                        ? formatTransactionDate(
                                              transaction.createdAt
                                          )
                                        : ''
                                }}
                            </p>
                        </div>
                    </div>

                    <UBadge
                        v-if="transaction"
                        :color="transactionStatusColor(transaction.orderStatus)"
                        variant="subtle"
                        :icon="transactionStatusIcon(transaction.orderStatus)"
                    >
                        {{ transaction.orderStatus }}
                    </UBadge>
                </div>

                <div class="mt-4 min-h-0 flex-1 overflow-y-auto pr-1">
                    <div
                        v-if="transaction && detailFields.length"
                        class="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-green-100 bg-green-50/40 p-4 sm:grid-cols-2 dark:border-slate-700/80 dark:bg-slate-800/40"
                    >
                        <div v-for="field in detailFields" :key="field.label">
                            <p
                                class="text-xs font-medium text-slate-500 dark:text-slate-400"
                            >
                                {{ field.label }}
                            </p>

                            <p
                                class="mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-200"
                                :class="{
                                    'font-mono': field.mono,
                                }"
                            >
                                {{ field.value }}
                            </p>
                        </div>
                    </div>

                    <p
                        v-if="transaction?.notes"
                        class="mt-4 rounded-2xl border border-green-100 bg-green-50/60 p-4 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300"
                    >
                        {{ transaction.notes }}
                    </p>

                    <div class="mt-6">
                        <div
                            class="flex flex-wrap items-center justify-between gap-2"
                        >
                            <h3
                                class="text-sm font-semibold text-slate-700 dark:text-slate-200"
                            >
                                Line Items
                            </h3>

                            <span
                                class="text-xs text-slate-500 dark:text-slate-400"
                            >
                                {{ detailTotalQty }} unit{{
                                    detailTotalQty === 1 ? '' : 's'
                                }}
                                across
                                {{ transaction?.items?.length ?? 0 }}
                                line{{
                                    (transaction?.items?.length ?? 0) === 1
                                        ? ''
                                        : 's'
                                }}
                            </span>
                        </div>

                        <p
                            v-if="
                                !transaction?.items ||
                                transaction.items.length === 0
                            "
                            class="mt-3 rounded-2xl border-2 border-dashed border-green-100 py-6 text-center text-sm text-slate-400 dark:border-slate-700 dark:text-slate-500"
                        >
                            No line items recorded.
                        </p>

                        <ul
                            v-else
                            class="mt-3 divide-y divide-green-100 overflow-hidden rounded-2xl border border-green-100 dark:divide-slate-700 dark:border-slate-700"
                        >
                            <li
                                v-for="line in transaction.items"
                                :key="line.id"
                                class="flex items-center gap-3 px-4 py-3"
                            >
                                <div
                                    class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400"
                                >
                                    <UIcon
                                        name="i-lucide-package"
                                        class="size-4"
                                    />
                                </div>

                                <div class="min-w-0 flex-1">
                                    <p
                                        class="truncate text-sm font-medium text-slate-800 dark:text-slate-200"
                                    >
                                        {{ line.item?.name ?? 'Deleted item' }}
                                    </p>

                                    <p
                                        class="text-xs text-slate-500 dark:text-slate-400"
                                    >
                                        {{
                                            line.item?.sku ?? 'SKU unavailable'
                                        }}
                                    </p>
                                </div>

                                <span
                                    class="shrink-0 text-sm font-semibold text-slate-700 dark:text-slate-200"
                                >
                                    {{ line.qtyPulled }}
                                    {{ line.item?.unit ?? '' }}
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div class="mt-6 flex shrink-0 justify-end">
                    <UButton
                        color="neutral"
                        variant="outline"
                        @click="emit('update:open', false)"
                    >
                        Close
                    </UButton>
                </div>
            </div>
        </template>
    </UModal>
</template>

<script setup lang="ts">
import type {
    StrapiTransaction,
    TransactionDetailField,
} from '#shared/types/transaction'

const props = defineProps<{
    open: boolean
    transaction: StrapiTransaction | null
}>()

const emit = defineEmits<{
    'update:open': [value: boolean]
}>()

const detailFields = computed<TransactionDetailField[]>(() => {
    const transaction = props.transaction
    if (!transaction) return []

    const fields: TransactionDetailField[] = []

    if (transaction.departmentName) {
        fields.push({
            label: 'Department',
            value: transaction.departmentName,
        })
    }

    if (transaction.borrowerName) {
        fields.push({
            label: 'Borrower / Recipient',
            value: transaction.borrowerName,
        })
    }

    if (transaction.returnDate) {
        fields.push({
            label: 'Expected Return',
            value: formatTransactionDate(transaction.returnDate),
        })
        fields.push({
            label: 'Return Status',
            value: transaction.isReturned ? 'Returned' : 'Not yet returned',
        })
    }

    if (transaction.receiptNumber) {
        fields.push({
            label: 'Receipt Number',
            value: transaction.receiptNumber,
            mono: true,
        })
    }

    if (transaction.studentName) {
        fields.push({
            label: 'Student Name',
            value: transaction.studentName,
        })
    }

    if (transaction.studentIdNumber) {
        fields.push({
            label: 'Student ID Number',
            value: transaction.studentIdNumber,
            mono: true,
        })
    }

    if (transaction.purchaseDate) {
        fields.push({
            label: 'Purchase Date',
            value: formatTransactionDate(transaction.purchaseDate),
        })
    }

    if (transaction.total != null) {
        fields.push({
            label: 'Total',
            value: formatTransactionTotal(transaction.total),
        })
    }

    if (transaction.updatedAt) {
        fields.push({
            label: 'Last Updated',
            value: formatTransactionDate(transaction.updatedAt),
        })
    }

    return fields
})

const detailTotalQty = computed(() =>
    (props.transaction?.items ?? []).reduce(
        (sum, line) => sum + line.qtyPulled,
        0
    )
)
</script>
