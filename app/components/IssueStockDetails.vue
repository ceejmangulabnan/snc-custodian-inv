<template>
    <!-- Right column: details + cart + notes -->
    <div
        class="flex shrink flex-col gap-4 overflow-y-auto border-t border-green-100 py-4 px-2 lg:min-h-0 lg:w-md lg:flex-1 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0 dark:border-slate-700"
    >
        <div class="space-y-3">
            <p
                class="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400"
            >
                Transaction Details
            </p>

            <UFormField label="Type" required>
                <USelect
                    v-model="issueType"
                    :items="transactionTypeOptions"
                    class="w-full"
                />
            </UFormField>

            <UFormField
                label="Department"
                required
                :error="fieldErrors.departmentName"
            >
                <UInput
                    v-model="departmentName"
                    class="w-full"
                    icon="i-lucide-building-2"
                    placeholder="e.g. Registrar's Office"
                    autocomplete="off"
                />
            </UFormField>

            <UFormField
                label="Borrower / Recipient"
                required
                :error="fieldErrors.borrowerName"
            >
                <UInput
                    v-model="borrowerName"
                    class="w-full"
                    icon="i-lucide-user"
                    placeholder="Full name"
                    autocomplete="off"
                />
            </UFormField>

            <UFormField
                v-if="issueType === 'DEPARTMENT_BORROW'"
                label="Expected Return Date & Time"
                required
                :error="fieldErrors.returnDate"
            >
                <UInput
                    v-model="returnDate"
                    type="datetime-local"
                    class="w-full"
                />
            </UFormField>
        </div>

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

                <UButton
                    color="neutral"
                    variant="ghost"
                    size="xs"
                    icon="i-lucide-trash-2"
                    @click="emit('clear')"
                >
                    Clear
                </UButton>
            </div>

            <ul
                class="max-h-60 overflow-y-auto divide-y divide-green-100 dark:divide-slate-700"
            >
                <li
                    v-for="line in cartLines"
                    :key="line.itemId"
                    class="flex items-center gap-3 px-4 py-2.5"
                >
                    <div class="min-w-0 flex-1">
                        <p
                            class="truncate text-sm font-medium text-slate-800 dark:text-slate-200"
                        >
                            {{ line.name }}
                        </p>

                        <p class="text-xs text-slate-500 dark:text-slate-400">
                            {{ line.unit }} · up to
                            {{ line.stockQty }}
                        </p>
                    </div>

                    <UInputNumber
                        :model-value="cart[line.itemId] ?? line.qty"
                        :min="1"
                        :max="line.stockQty"
                        :step="1"
                        class="w-24 shrink-0"
                        @update:model-value="
                            emit('update-qty', line.itemId, $event)
                        "
                    />

                    <UButton
                        icon="i-lucide-x"
                        color="error"
                        variant="ghost"
                        size="sm"
                        @click="emit('remove', line.itemId)"
                    />
                </li>
            </ul>
        </div>

        <div
            v-else
            class="py-6 text-center border-dashed border-muted border-2 rounded-xl"
        >
            <p class="text-sm text-slate-400 dark:text-slate-500">
                No items in cart yet.
            </p>
        </div>

        <div class="w-full">
            <label
                class="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
                Notes (optional)
            </label>

            <UTextarea
                v-model="notes"
                class="w-full"
                placeholder="Who is this for, or what is it for?"
                :rows="2"
                :maxrows="4"
            />
        </div>

        <div v-if="cartLines.length > 0" class="flex justify-center">
            <UButton
                color="neutral"
                variant="ghost"
                size="sm"
                icon="i-lucide-trash-2"
                @click="emit('clear')"
            >
                Clear Order
            </UButton>
        </div>

        <UAlert
            v-if="issueError"
            color="error"
            variant="soft"
            icon="i-lucide-alert-circle"
            :title="issueError"
        />
    </div>
</template>

<script setup lang="ts">
import type {
    DepartmentTransactionType,
    IssueCartLine,
} from '~/composables/useIssueStock'

defineProps<{
    transactionTypeOptions: {
        label: string
        value: DepartmentTransactionType
    }[]
    fieldErrors: {
        departmentName?: string
        borrowerName?: string
        returnDate?: string
    }
    cartLines: IssueCartLine[]
    cartTotalQty: number
    cart: Record<number, number>
    issueError: string
}>()

const issueType = defineModel<DepartmentTransactionType>('issueType', {
    required: true,
})
const departmentName = defineModel<string>('departmentName', {
    required: true,
})
const borrowerName = defineModel<string>('borrowerName', { required: true })
const returnDate = defineModel<string>('returnDate', { required: true })
const notes = defineModel<string>('notes', { required: true })

const emit = defineEmits<{
    clear: []
    remove: [itemId: number]
    'update-qty': [itemId: number, qty: number | undefined]
}>()
</script>
