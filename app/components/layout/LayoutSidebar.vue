<template>
    <!-- Sidebar -->
    <aside
        class="fixed inset-y-0 left-0 z-50 border-r border-white/10 bg-[#0f172a]/95 shadow-2xl backdrop-blur-2xl transition-all duration-300"
        :class="[
            sidebarCollapsed ? 'w-20' : 'w-72',
            mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
            printFriendly ? 'print:hidden' : '',
        ]"
    >
        <div class="flex h-full flex-col">
            <!-- Sidebar header -->
            <div
                class="flex h-[88px] items-center border-b border-white/10 px-4"
            >
                <div
                    class="flex w-full items-center"
                    :class="sidebarCollapsed ? 'justify-center' : 'gap-3'"
                >
                    <div
                        class="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5"
                    >
                        <AppLogo :size="36" />
                    </div>

                    <div v-if="!sidebarCollapsed" class="min-w-0">
                        <h1
                            class="text-wrap leading-none text-base font-semibold tracking-tight text-white"
                        >
                            SNC Custodian System
                        </h1>

                        <p class="truncate text-xs text-slate-400">
                            School Property &amp; Inventory
                        </p>
                    </div>
                </div>
            </div>

            <!-- Desktop collapse button -->
            <div class="hidden px-4 py-3 lg:block">
                <UButton
                    block
                    color="neutral"
                    variant="soft"
                    :icon="
                        isCollapsed
                            ? 'i-lucide-panel-right-open'
                            : 'i-lucide-panel-left-close'
                    "
                    @click="emit('toggle')"
                >
                    <span v-if="!isCollapsed"> Collapse Sidebar </span>
                </UButton>
            </div>

            <!-- Dashboard link -->
            <div v-if="dashboardLink" class="px-4 pb-3 pt-3 lg:pt-0">
                <UTooltip
                    :text="dashboardLink.tooltip"
                    :disabled="!sidebarCollapsed"
                    :delay-duration="0"
                >
                    <UButton
                        block
                        :icon="dashboardLink.icon"
                        :to="dashboardLink.to"
                        class="bg-gradient-to-br from-green-500 via-green-600 to-teal-600 text-white shadow-lg shadow-green-500/30 hover:from-green-600 hover:via-green-700 hover:to-teal-700"
                        @click="emit('close')"
                    >
                        <span v-if="!sidebarCollapsed">
                            {{ dashboardLink.label }}
                        </span>
                    </UButton>
                </UTooltip>
            </div>

            <!-- Navigation links -->
            <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-2">
                <UTooltip
                    v-for="item in links"
                    :key="item.to"
                    :text="sidebarCollapsed ? item.label : ''"
                    :disabled="!sidebarCollapsed"
                    :delay-duration="0"
                >
                    <NuxtLink
                        :to="item.to"
                        class="group relative flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition-all"
                        :class="[
                            isActive(item.to)
                                ? 'bg-white/10 text-white shadow-lg backdrop-blur'
                                : 'text-slate-400 hover:bg-white/5 hover:text-white',
                            sidebarCollapsed ? 'justify-center' : '',
                        ]"
                        @click="emit('close')"
                    >
                        <!-- Active indicator -->
                        <span
                            v-if="isActive(item.to) && !sidebarCollapsed"
                            class="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-green-400"
                        />

                        <!-- Navigation icon -->
                        <div
                            class="flex size-9 shrink-0 items-center justify-center rounded-xl transition"
                            :class="
                                isActive(item.to)
                                    ? 'bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg shadow-green-500/30'
                                    : 'bg-white/5 text-slate-400 group-hover:bg-white/10 group-hover:text-white'
                            "
                        >
                            <UIcon :name="item.icon" class="size-4" />
                        </div>

                        <!-- Navigation label -->
                        <span v-if="!sidebarCollapsed" class="truncate">
                            {{ item.label }}
                        </span>
                    </NuxtLink>
                </UTooltip>
            </nav>

            <!-- User information -->
            <div class="border-t border-white/10 p-4">
                <div
                    class="rounded-3xl border border-white/10 bg-white/5 p-4 text-white backdrop-blur-xl"
                    :class="sidebarCollapsed ? 'px-2' : ''"
                >
                    <div
                        class="flex items-center"
                        :class="sidebarCollapsed ? 'justify-center' : 'gap-3'"
                    >
                        <div
                            class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-green-500/20 text-green-300"
                        >
                            <UIcon name="i-lucide-user" class="size-5" />
                        </div>

                        <div v-if="!sidebarCollapsed" class="min-w-0 flex-1">
                            <p class="truncate text-sm font-semibold">
                                {{ displayName }}
                            </p>

                            <p
                                class="truncate text-xs capitalize text-slate-400"
                            >
                                {{ displayRole }}
                            </p>
                        </div>
                    </div>

                    <UButton
                        color="error"
                        variant="soft"
                        icon="i-lucide-log-out"
                        class="mt-4"
                        :block="!sidebarCollapsed"
                        :aria-label="sidebarCollapsed ? 'Logout' : undefined"
                        @click="emit('logout')"
                    >
                        <span v-if="!sidebarCollapsed"> Logout </span>
                    </UButton>
                </div>
            </div>
        </div>
    </aside>
</template>

<script setup lang="ts">
import type {
    DashboardLink,
    NavigationLink,
} from '#shared/types/navigation'

defineProps<{
    links: NavigationLink[]
    sidebarCollapsed: boolean
    mobileOpen: boolean
    isCollapsed: boolean
    dashboardLink?: DashboardLink | null
    displayName?: string
    displayRole?: string
    printFriendly?: boolean
}>()

const emit = defineEmits<{
    toggle: []
    close: []
    logout: []
}>()

const route = useRoute()

const isActive = (path: string): boolean => {
    if (path === '/' || path === '/admin') {
        return route.path === path
    }

    return route.path === path || route.path.startsWith(`${path}/`)
}
</script>
