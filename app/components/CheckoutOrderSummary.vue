<template>
    <!-- Right column: order summary -->
    <div class="flex min-h-0 flex-col gap-3">
        <p
            class="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400"
        >
            Order Summary
        </p>

        <div
            v-if="cartLines.length"
            class="overflow-hidden rounded-2xl border border-green-100 dark:border-slate-700"
        >
            <div
                class="flex items-center justify-between border-b border-green-100 bg-green-50/60 px-4 py-2.5 dark:border-slate-700 dark:bg-slate-800/60"
            >
                <p
                    class="text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                    Cart · {{ cartLines.length }} item{{
                        cartLines.length === 1 ? '' : 's'
                    }}
                    · {{ cartTotalQty }} unit{{
                        cartTotalQty === 1 ? '' : 's'
                    }}
                </p>
            </div>

            <ul
                class="max-h-64 divide-y divide-green-100 overflow-y-auto dark:divide-slate-700"
            >
                <li
                    v-for="line in cartLines"
                    :key="line.item.id"
                    class="flex items-center gap-3 px-4 py-2.5"
                >
                    <div class="min-w-0 flex-1">
                        <p
                            class="text-wrap text-sm font-medium text-slate-800 dark:text-slate-200"
                        >
                            {{ line.item.name }}
                        </p>

                        <p class="text-xs text-slate-500 dark:text-slate-400">
                            {{ line.qty }}
                            {{ line.item.unit }} ×
                            {{ formatPrice(line.item.price) }}
                        </p>
                    </div>

                    <span
                        class="shrink-0 text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-300"
                    >
                        {{ formatPrice(lineTotal(line)) }}
                    </span>
                </li>
            </ul>
        </div>

        <div
            v-else
            class="rounded-xl border-2 border-dashed border-slate-200 py-6 text-center dark:border-slate-700"
        >
            <p class="text-sm text-slate-400 dark:text-slate-500">
                No items in cart yet.
            </p>
        </div>

        <div
            class="flex items-center justify-between rounded-2xl border border-green-100 bg-green-50/60 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/60"
        >
            <p class="text-sm font-medium text-slate-600 dark:text-slate-300">
                Total
            </p>

            <p
                class="text-lg font-bold tabular-nums text-slate-900 dark:text-white"
            >
                {{ formatPrice(cartTotal) }}
            </p>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { CartLine } from '#shared/types/cashier'

defineProps<{
    cartLines: CartLine[]
    cartTotal: number
    cartTotalQty: number
}>()

function formatPrice(value: number | null | undefined): string {
    if (value == null) {
        return '—'
    }

    return '₱' + value.toFixed(2)
}

function lineTotal(line: CartLine): number {
    return (line.item.price ?? 0) * line.qty
}
</script>
