<template>
    <!-- Table header -->
    <div
        class="flex flex-col gap-4 border-b border-green-100 p-5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-700"
    >
        <div class="flex items-center gap-3">
            <div
                class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-600 dark:text-red-400"
            >
                <UIcon name="i-lucide-scroll-text" class="size-5" />
            </div>

            <div>
                <h2
                    class="text-base font-semibold text-slate-900 dark:text-white"
                >
                    Activity Log
                </h2>

                <p class="text-xs text-slate-500 dark:text-slate-400">
                    {{ filteredCount }} of {{ totalCount }} events
                </p>
            </div>
        </div>

        <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
            <UInput
                v-model="search"
                icon="i-lucide-search"
                placeholder="Search user, action, target..."
                size="lg"
                class="w-full sm:w-72"
            />

            <UButton
                v-if="hasActiveFilters"
                color="neutral"
                variant="ghost"
                icon="i-lucide-x"
                size="lg"
                @click="emit('clear')"
            >
                Clear Filters
            </UButton>
        </div>
    </div>

    <!-- Filters -->
    <div
        class="grid grid-cols-1 gap-2 gap-x-4 border-b border-green-100 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 dark:border-slate-700"
    >
        <UFormField label="Date">
            <UInput v-model="dateFilter" type="date" class="w-full" />
        </UFormField>

        <UFormField label="User">
            <USelect v-model="userFilter" :items="userOptions" class="w-full" />
        </UFormField>

        <UFormField label="Action">
            <USelect
                v-model="actionFilter"
                :items="actionOptions"
                class="w-full"
            />
        </UFormField>

        <UFormField label="Target">
            <UInput
                v-model="targetFilter"
                icon="i-lucide-search"
                placeholder="Search target..."
                class="w-full"
            />
        </UFormField>

        <UFormField label="Category">
            <USelect
                v-model="category"
                :items="categoryOptions"
                class="w-full"
            />
        </UFormField>
    </div>
</template>

<script setup lang="ts">
interface FilterOption {
    label: string
    value: string
}

defineProps<{
    filteredCount: number
    totalCount: number
    hasActiveFilters: boolean
    userOptions: FilterOption[]
    actionOptions: FilterOption[]
    categoryOptions: FilterOption[]
}>()

const search = defineModel<string>('search', { required: true })
const dateFilter = defineModel<string>('dateFilter', { required: true })
const userFilter = defineModel<string>('userFilter', { required: true })
const actionFilter = defineModel<string>('actionFilter', { required: true })
const category = defineModel<string>('category', { required: true })
const targetFilter = defineModel<string>('targetFilter', { required: true })

const emit = defineEmits<{
    clear: []
}>()
</script>
