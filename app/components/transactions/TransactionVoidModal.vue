<template>
    <UModal
        :open="open"
        :ui="{ content: 'rounded-[28px]' }"
        @update:open="emit('update:open', $event)"
    >
        <template #content>
            <div
                class="relative overflow-hidden rounded-[28px] border border-red-100 bg-white/90 p-6 shadow-xl backdrop-blur-xl dark:border-red-900/50 dark:bg-slate-900/90"
            >
                <div class="flex items-start gap-4">
                    <div
                        class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-red-500 via-red-600 to-rose-600 text-white shadow-[0_10px_30px_rgba(239,68,68,0.35)]"
                    >
                        <UIcon name="i-lucide-ban" class="size-5" />
                    </div>

                    <div>
                        <h2
                            class="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                        >
                            Void Transaction
                        </h2>

                        <p
                            class="mt-0.5 text-sm text-slate-500 dark:text-slate-400"
                        >
                            Void transaction
                            <span
                                class="font-medium text-slate-700 dark:text-slate-300"
                            >
                                #{{ transaction?.id }}
                            </span>
                            ? No stock will be issued. This cannot be undone.
                        </p>
                    </div>
                </div>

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
                        color="error"
                        icon="i-lucide-ban"
                        :loading="voiding"
                        @click="confirmVoid"
                    >
                        Void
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
    voided: []
}>()

const strapi = useStrapi()
const toast = useToast()

const voiding = ref(false)
const error = ref('')

watch(
    () => props.open,
    (isOpen) => {
        if (isOpen) {
            error.value = ''
        }
    }
)

async function confirmVoid() {
    if (voiding.value || !props.transaction) return

    const target = props.transaction
    voiding.value = true
    error.value = ''

    try {
        await strapi.post(`/transactions/${target.documentId}/void`)
        emit('update:open', false)
        toast.add({
            title: 'Transaction voided',
            description: `Transaction #${target.id} was voided`,
        })
        emit('voided')
    } catch (err) {
        error.value =
            (err as Error).message ??
            'Failed to void transaction. Please try again.'
    } finally {
        voiding.value = false
    }
}
</script>
