<template>
    <UModal
        :open="open"
        :ui="{ content: 'rounded-[28px]' }"
        @update:open="emit('update:open', $event)"
    >
        <template #content>
            <div
                class="relative overflow-hidden rounded-[28px] border border-green-100 bg-white/90 p-6 shadow-xl backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/90"
            >
                <div class="flex items-start gap-4">
                    <div
                        class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-green-500 via-green-600 to-teal-600 text-white shadow-[0_10px_30px_rgba(16,185,129,0.35)]"
                    >
                        <UIcon name="i-lucide-circle-check" class="size-5" />
                    </div>

                    <div>
                        <h2
                            class="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                        >
                            Complete Transaction
                        </h2>

                        <p
                            class="mt-0.5 text-sm text-slate-500 dark:text-slate-400"
                        >
                            Issue the stock and mark transaction
                            <span
                                class="font-medium text-slate-700 dark:text-slate-300"
                            >
                                #{{ transaction?.id }}
                            </span>
                            as completed.
                        </p>
                    </div>
                </div>

                <ul
                    class="mt-6 divide-y divide-green-100 overflow-hidden rounded-2xl border border-green-100 dark:divide-slate-700 dark:border-slate-700"
                >
                    <li
                        v-for="line in transaction?.items ?? []"
                        :key="line.id"
                        class="flex items-center gap-3 px-4 py-3"
                    >
                        <div class="min-w-0 flex-1">
                            <p
                                class="truncate text-sm font-medium text-slate-800 dark:text-slate-200"
                            >
                                {{ line.item?.name ?? 'Deleted item' }}
                            </p>

                            <p
                                class="text-xs"
                                :class="
                                    line.item &&
                                    line.qtyPulled > line.item.stockQty
                                        ? 'font-medium text-red-600 dark:text-red-400'
                                        : 'text-slate-500 dark:text-slate-400'
                                "
                            >
                                {{
                                    line.item
                                        ? `${line.item.stockQty} available`
                                        : 'item no longer exists'
                                }}
                            </p>
                        </div>

                        <span
                            class="shrink-0 text-sm font-semibold text-slate-700 dark:text-slate-200"
                        >
                            {{ line.qtyPulled }} requested
                        </span>
                    </li>
                </ul>

                <UAlert
                    v-if="error"
                    color="error"
                    variant="soft"
                    icon="i-lucide-alert-circle"
                    :title="error"
                    class="mt-5"
                />

                <div class="mt-6 flex justify-end gap-3">
                    <UButton
                        color="neutral"
                        variant="outline"
                        @click="emit('update:open', false)"
                    >
                        Cancel
                    </UButton>

                    <UButton
                        color="success"
                        icon="i-lucide-check"
                        :loading="completing"
                        @click="confirmComplete"
                    >
                        Complete
                    </UButton>
                </div>
            </div>
        </template>
    </UModal>
</template>

<script setup lang="ts">
import type { StrapiTransaction } from '#shared/types/transaction'

const props = defineProps<{
    open: boolean
    transaction: StrapiTransaction | null
}>()

const emit = defineEmits<{
    'update:open': [value: boolean]
    completed: []
}>()

const strapi = useStrapi()
const toast = useToast()

const completing = ref(false)
const error = ref('')

watch(
    () => props.open,
    (isOpen) => {
        if (isOpen) {
            error.value = ''
        }
    }
)

async function confirmComplete() {
    if (completing.value || !props.transaction) return

    const target = props.transaction
    completing.value = true
    error.value = ''

    try {
        await strapi.post(`/transactions/${target.documentId}/complete`)
        emit('update:open', false)
        toast.add({
            title: 'Transaction completed',
            description: `Stock issued for transaction #${target.id}`,
        })
        emit('completed')
    } catch (err) {
        error.value =
            (err as Error).message ??
            'Failed to complete transaction. Please try again.'
    } finally {
        completing.value = false
    }
}
</script>
