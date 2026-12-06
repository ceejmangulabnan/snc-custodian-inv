<template>
    <!-- Delete user modal -->
    <UModal v-model:open="open" :ui="{ content: 'rounded-[28px]' }">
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
                            Delete User
                        </h2>

                        <p
                            class="mt-0.5 text-sm text-slate-500 dark:text-slate-400"
                        >
                            Are you sure you want to delete
                            <span
                                class="font-medium text-slate-700 dark:text-slate-300"
                            >
                                {{ user?.username }}
                            </span>
                            ? This action cannot be undone.
                        </p>
                    </div>
                </div>

                <UAlert
                    v-if="deleteError"
                    color="error"
                    variant="soft"
                    icon="i-lucide-alert-circle"
                    :title="deleteError"
                    class="mt-5"
                />

                <div
                    v-if="user"
                    class="mt-6 flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50/60 p-4 dark:border-red-900/50 dark:bg-red-950/30"
                >
                    <UIcon
                        name="i-lucide-user"
                        class="size-5 text-red-500"
                    />

                    <div class="min-w-0">
                        <p
                            class="truncate text-sm font-semibold text-slate-800 dark:text-slate-200"
                        >
                            {{ user.email || 'No email' }}
                        </p>

                        <p class="text-xs text-slate-500 dark:text-slate-400">
                            ID {{ user.id }} ·
                            {{ user.role?.name ?? 'No role' }}
                        </p>
                    </div>
                </div>

                <div class="mt-6 flex justify-end gap-3">
                    <UButton
                        color="neutral"
                        variant="outline"
                        @click="open = false"
                    >
                        Cancel
                    </UButton>

                    <UButton
                        color="error"
                        icon="i-lucide-trash"
                        :loading="deleting"
                        @click="emit('confirm')"
                    >
                        Delete
                    </UButton>
                </div>
            </div>
        </template>
    </UModal>
</template>

<script setup lang="ts">
import type { StrapiUser } from '#shared/types/user'

defineProps<{
    user: StrapiUser | null
    deleting: boolean
    deleteError: string
}>()

const open = defineModel<boolean>('open', { required: true })

const emit = defineEmits<{
    confirm: []
}>()
</script>
