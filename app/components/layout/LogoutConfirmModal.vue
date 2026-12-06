<template>
    <!-- Logout confirmation modal -->
    <UModal v-model:open="open" :ui="{ content: 'rounded-[28px]' }">
        <template #content>
            <div
                class="relative overflow-hidden rounded-[28px] bg-white/90 shadow-[0_20px_80px_rgba(15,23,42,0.18)] backdrop-blur-2xl dark:bg-slate-900/90"
            >
                <!-- BACKGROUND EFFECT -->
                <div
                    class="absolute inset-0 bg-gradient-to-br from-red-50/70 via-white to-green-50/40 dark:from-red-950/30 dark:via-slate-900 dark:to-green-950/30"
                />

                <!-- TOP DECOR -->
                <div
                    class="absolute right-0 top-0 h-40 w-40 rounded-full bg-red-500/10 blur-3xl"
                />
                <div
                    class="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-green-500/10 blur-3xl"
                />

                <div class="relative p-7">
                    <!-- ICON -->
                    <div
                        class="mx-auto flex size-20 items-center justify-center rounded-[28px] bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-[0_10px_40px_rgba(239,68,68,0.35)]"
                    >
                        <UIcon name="i-lucide-log-out" class="size-10" />
                    </div>

                    <!-- CONTENT -->
                    <div class="mt-5 text-center">
                        <h2
                            class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
                        >
                            Logout Session?
                        </h2>

                        <p
                            class="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400"
                        >
                            You are about to sign out from the
                            <span
                                class="font-semibold text-slate-700 dark:text-slate-200"
                            >
                                {{ brand }} </span
                            >.
                            <br />
                            You can login again anytime.
                        </p>
                    </div>

                    <!-- USER CARD -->
                    <div
                        class="mt-6 rounded-3xl border border-green-100 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-slate-700 dark:bg-slate-800/70"
                    >
                        <div class="flex items-center gap-3">
                            <div
                                class="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg shadow-green-500/20"
                            >
                                <UIcon
                                    name="i-lucide-user"
                                    class="size-5"
                                />
                            </div>

                            <div class="min-w-0 flex-1 text-left">
                                <p
                                    class="truncate text-sm font-semibold text-slate-900 dark:text-white"
                                >
                                    {{ displayName }}
                                </p>

                                <p
                                    class="truncate text-xs capitalize text-slate-500 dark:text-slate-400"
                                >
                                    {{ displayRole }}
                                </p>
                            </div>
                        </div>
                    </div>

                    <!-- ACTIONS -->
                    <div class="mt-7 flex gap-3">
                        <UButton
                            block
                            color="neutral"
                            variant="soft"
                            size="lg"
                            class="rounded-2xl"
                            :disabled="pending"
                            @click="open = false"
                        >
                            Stay Logged In
                        </UButton>

                        <UButton
                            block
                            color="error"
                            size="lg"
                            icon="i-lucide-log-out"
                            class="rounded-2xl shadow-lg shadow-red-500/20"
                            :loading="pending"
                            @click="emit('confirm')"
                        >
                            Logout
                        </UButton>
                    </div>
                </div>
            </div>
        </template>
    </UModal>
</template>

<script setup lang="ts">
defineProps<{
    brand: string
    displayName?: string
    displayRole?: string
    pending: boolean
}>()

const open = defineModel<boolean>('open', { required: true })

const emit = defineEmits<{
    confirm: []
}>()
</script>
