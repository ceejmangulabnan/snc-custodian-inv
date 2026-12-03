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
                        <UIcon name="i-lucide-trash" class="size-5" />
                    </div>

                    <div>
                        <h2
                            class="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                        >
                            Delete Item
                        </h2>

                        <p
                            class="mt-0.5 text-sm text-slate-500 dark:text-slate-400"
                        >
                            Are you sure you want to delete
                            <span
                                class="font-medium text-slate-700 dark:text-slate-300"
                            >
                                {{ item?.name }}
                            </span>
                            ? This action cannot be undone.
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
                        icon="i-lucide-trash"
                        :loading="deleting"
                        @click="confirmDelete"
                    >
                        Delete
                    </UButton>
                </div>
            </div>
        </template>
    </UModal>
</template>

<script setup lang="ts">
import type { InventoryRow } from '#shared/types/inventory'

const props = defineProps<{
    open: boolean
    item: InventoryRow | null
}>()

const emit = defineEmits<{
    'update:open': [value: boolean]
    deleted: []
}>()

const strapi = useStrapi()
const toast = useToast()

const deleting = ref(false)
const error = ref('')

watch(
    () => props.open,
    (isOpen) => {
        if (isOpen) {
            error.value = ''
        }
    }
)

async function confirmDelete() {
    if (deleting.value || !props.item) return

    deleting.value = true
    error.value = ''

    try {
        await strapi.delete(`/items/${props.item.documentId}`)
        toast.add({
            title: 'Item deleted successfully',
            description: `${props.item.name} was removed from inventory`,
        })
        emit('update:open', false)
        emit('deleted')
    } catch (err) {
        error.value =
            (err as Error).message ?? 'Failed to delete item. Please try again.'
    } finally {
        deleting.value = false
    }
}
</script>
