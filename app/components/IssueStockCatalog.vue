<template>
    <!-- Left column: search + catalog -->
    <div class="flex min-h-0 min-w-0 flex-1 flex-col lg:min-h-0 px-2">
        <UInput
            v-model="search"
            icon="i-lucide-search"
            placeholder="Search items..."
            class="mb-2"
        />

        <div class="my-3 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
            <p
                v-if="loading"
                class="py-8 text-center text-sm text-slate-400 dark:text-slate-500"
            >
                Loading items...
            </p>

            <p
                v-else-if="items.length === 0"
                class="py-8 text-center text-sm text-slate-400 dark:text-slate-500"
            >
                No items match your search.
            </p>

            <div
                v-for="item in items"
                :key="item.id"
                class="flex items-center gap-3 rounded-2xl border border-green-100 px-4 py-3 dark:border-slate-700"
            >
                <div class="min-w-0 flex-1">
                    <p
                        class="truncate text-sm font-medium text-slate-800 dark:text-slate-200"
                    >
                        {{ item.name }}
                    </p>

                    <p class="text-xs text-slate-500 dark:text-slate-400">
                        {{ item.sku }}
                    </p>
                </div>

                <span
                    class="shrink-0 text-xs"
                    :class="
                        item.stockQty <= 0
                            ? 'font-medium text-red-600 dark:text-red-400'
                            : 'text-slate-500 dark:text-slate-400'
                    "
                >
                    {{ item.stockQty }}
                    {{ item.unit }} available
                </span>

                <UButton
                    icon="i-lucide-plus"
                    color="success"
                    variant="soft"
                    size="sm"
                    :disabled="
                        item.stockQty <= 0 ||
                        (cart[item.id] ?? 0) >= item.stockQty
                    "
                    @click="emit('add', item)"
                >
                    Add
                </UButton>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { RequestableItem } from '~/composables/useIssueStock'

defineProps<{
    items: RequestableItem[]
    loading: boolean
    cart: Record<number, number>
}>()

const search = defineModel<string>('search', { required: true })

const emit = defineEmits<{
    add: [item: RequestableItem]
}>()
</script>
