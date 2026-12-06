<template>
    <!-- Stats -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div
            v-for="stat in stats"
            :key="stat.label"
            class="group relative overflow-hidden rounded-3xl border border-green-100 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
            <div class="relative flex items-center justify-between">
                <div>
                    <p
                        class="text-sm font-medium text-slate-500 dark:text-slate-400"
                    >
                        {{ stat.label }}
                    </p>

                    <p
                        class="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
                    >
                        {{ stat.value }}
                    </p>
                </div>

                <div
                    class="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg"
                    :class="stat.tint"
                >
                    <UIcon :name="stat.icon" class="size-6" />
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
defineProps<{
    stats: {
        label: string
        value: number
        icon: string
        tint: string
    }[]
}>()
</script>
