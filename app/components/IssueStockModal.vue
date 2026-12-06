<template>
    <UModal
        :open="open"
        :ui="{ content: 'rounded-[28px] max-w-4xl' }"
        @update:open="$emit('update:open', $event)"
    >
        <template #content>
            <div
                class="relative flex min-h-0 flex-col overflow-hidden rounded-[28px] border border-green-100 bg-white/90 p-6 shadow-xl backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/90"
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
                            Issue Stock
                        </h2>

                        <p
                            class="mt-0.5 text-sm text-slate-500 dark:text-slate-400"
                        >
                            Add items and issue them now. Stock is deducted on
                            submission.
                        </p>
                    </div>
                </div>

                <div
                    class="mt-5 flex min-h-0 flex-1 flex-col gap-4 lg:flex-row lg:gap-0"
                >
                    <IssueStockCatalog
                        v-model:search="issueSearch"
                        :items="filteredIssueCatalog"
                        :loading="loadingCatalog"
                        :cart="issueCart"
                        @add="addToCart"
                    />

                    <!-- Divider -->
                    <div
                        class="hidden w-px bg-green-100 dark:bg-slate-700 lg:block"
                    />

                    <IssueStockDetails
                        v-model:issue-type="issueType"
                        v-model:department-name="issueDepartmentName"
                        v-model:borrower-name="issueBorrowerName"
                        v-model:return-date="issueReturnDate"
                        v-model:notes="issueNotes"
                        :transaction-type-options="transactionTypeOptions"
                        :field-errors="fieldErrors"
                        :cart-lines="cartLines"
                        :cart-total-qty="cartTotalQty"
                        :cart="issueCart"
                        :issue-error="issueError"
                        @clear="clearCart"
                        @remove="removeFromCart"
                        @update-qty="setCartQty"
                    />
                </div>

                <div
                    class="flex shrink-0 justify-end gap-3 border-t border-green-100 pt-4 dark:border-slate-700"
                >
                    <UButton
                        color="neutral"
                        variant="outline"
                        @click="$emit('update:open', false)"
                    >
                        Cancel
                    </UButton>

                    <UButton
                        color="warning"
                        icon="i-lucide-send"
                        :loading="requesting"
                        :disabled="cartLines.length === 0"
                        @click="onRequest"
                    >
                        Request Approval
                    </UButton>

                    <UButton
                        color="success"
                        icon="i-lucide-shopping-cart"
                        :loading="issuing"
                        :disabled="cartLines.length === 0"
                        @click="onIssue"
                    >
                        Issue Stock
                    </UButton>
                </div>
            </div>
        </template>
    </UModal>
</template>

<script setup lang="ts">
import IssueStockCatalog from '~/components/IssueStockCatalog.vue'
import IssueStockDetails from '~/components/IssueStockDetails.vue'

const props = defineProps<{
    open: boolean
}>()

const emit = defineEmits<{
    'update:open': [value: boolean]
    submitted: []
}>()

const {
    transactionTypeOptions,
    issuing,
    requesting,
    issueError,
    issueNotes,
    issueSearch,
    loadingCatalog,
    issueCart,
    issueType,
    issueDepartmentName,
    issueBorrowerName,
    issueReturnDate,
    fieldErrors,
    filteredIssueCatalog,
    cartLines,
    cartTotalQty,
    addToCart,
    removeFromCart,
    clearCart,
    setCartQty,
    submitIssue,
    submitRequest,
} = useIssueStock(() => props.open)

async function onIssue() {
    if (await submitIssue()) {
        emit('update:open', false)
        emit('submitted')
    }
}

async function onRequest() {
    if (await submitRequest()) {
        emit('update:open', false)
        emit('submitted')
    }
}
</script>
