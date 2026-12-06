<template>
    <UModal
        v-model:open="open"
        :ui="{
            content:
                'rounded-[28px] max-w-5xl max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden',
        }"
    >
        <UButton
            block
            size="lg"
            color="success"
            icon="i-lucide-check"
            class="mt-4 rounded-2xl"
            :disabled="!cartLines.length"
        >
            Checkout
        </UButton>

        <template #content>
            <div
                class="relative flex min-h-0 flex-1 flex-col rounded-[28px] border border-green-100 bg-white/90 p-6 shadow-xl backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/90"
            >
                <div class="flex items-start gap-4">
                    <div
                        class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-green-500 via-emerald-600 to-teal-600 text-white shadow-[0_10px_30px_rgba(16,185,129,0.35)]"
                    >
                        <UIcon name="i-lucide-shopping-cart" class="size-5" />
                    </div>

                    <div>
                        <h2
                            class="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                        >
                            Complete Sale
                        </h2>

                        <p
                            class="mt-0.5 text-sm text-slate-500 dark:text-slate-400"
                        >
                            Review the order and record the student's details.
                            Stock is deducted on submission.
                        </p>
                    </div>
                </div>

                <div class="mt-5 min-h-0 flex-1 overflow-y-auto pr-1">
                    <div class="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
                        <CheckoutSaleDetails
                            v-model:receipt-number="receiptNumber"
                            v-model:student-id-number="studentIdNumber"
                            v-model:student-name="studentName"
                            v-model:purchase-date="purchaseDate"
                            v-model:notes="notes"
                            :field-errors="fieldErrors"
                        />

                        <CheckoutOrderSummary
                            :cart-lines="cartLines"
                            :cart-total="cartTotal"
                            :cart-total-qty="cartTotalQty"
                        />
                    </div>
                </div>

                <UAlert
                    v-if="checkoutError"
                    color="error"
                    variant="soft"
                    icon="i-lucide-alert-circle"
                    :title="checkoutError"
                    class="mt-4 shrink-0"
                />

                <div
                    class="mt-4 flex shrink-0 justify-end gap-3 border-t border-green-100 pt-4 dark:border-slate-700"
                >
                    <UButton
                        color="neutral"
                        variant="outline"
                        :disabled="submitting"
                        @click="open = false"
                    >
                        Cancel
                    </UButton>

                    <UButton
                        color="success"
                        icon="i-lucide-check"
                        :loading="submitting"
                        :disabled="cartLines.length === 0"
                        @click="onComplete"
                    >
                        Complete Sale
                    </UButton>
                </div>
            </div>
        </template>
    </UModal>
</template>

<script lang="ts" setup>
import type { CartLine, Receipt } from '#shared/types/cashier'
import CheckoutSaleDetails from '~/components/CheckoutSaleDetails.vue'
import CheckoutOrderSummary from '~/components/CheckoutOrderSummary.vue'

const props = defineProps<{
    cartLines: CartLine[]
    cartTotal: number
}>()

const emit = defineEmits<{
    completed: [receipt: Receipt]
}>()

const open = defineModel<boolean>('open', { default: false })
const notes = defineModel<string>('notes', { default: '' })

const {
    receiptNumber,
    studentIdNumber,
    studentName,
    purchaseDate,
    submitting,
    checkoutError,
    fieldErrors,
    submitSale,
} = useCheckout({
    cartLines: () => props.cartLines,
    cartTotal: () => props.cartTotal,
    open,
    notes,
})

const cartTotalQty = computed(() =>
    props.cartLines.reduce((sum, line) => sum + line.qty, 0)
)

async function onComplete() {
    const receipt = await submitSale()
    if (receipt) {
        emit('completed', receipt)
    }
}
</script>
