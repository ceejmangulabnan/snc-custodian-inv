<template>
    <div
        class="min-h-screen bg-[#f4f8f6] text-slate-900 dark:bg-slate-950 dark:text-white"
        :class="printFriendly ? 'print:bg-white print:text-black' : ''"
    >
        <!-- Mobile sidebar overlay -->
        <div
            v-if="mobileOpen"
            class="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
            @click="closeMobileSidebar"
        />

        <LayoutSidebar
            :links="links"
            :sidebar-collapsed="sidebarCollapsed"
            :mobile-open="mobileOpen"
            :is-collapsed="isCollapsed"
            :dashboard-link="dashboardLink"
            :display-name="displayName"
            :display-role="displayRole"
            :print-friendly="printFriendly"
            @toggle="toggleSidebar"
            @close="closeMobileSidebar"
            @logout="openLogoutModal"
        />

        <!-- Mobile header -->
        <header
            class="sticky top-0 z-30 border-b border-green-100 bg-[#f4f8f6]/85 px-4 py-3 backdrop-blur-2xl lg:hidden dark:border-slate-700 dark:bg-slate-950/85"
            :class="printFriendly ? 'print:hidden' : ''"
        >
            <div class="flex items-center justify-between">
                <div class="flex min-w-0 items-center gap-3">
                    <div
                        class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white p-1"
                    >
                        <AppLogo :size="30" />
                    </div>

                    <div class="min-w-0">
                        <p
                            class="truncate text-sm font-bold text-slate-900 dark:text-white"
                        >
                            {{ mobileBrand }}
                        </p>

                        <p
                            class="truncate text-xs text-slate-500 dark:text-slate-400"
                        >
                            {{ pageTitle }}
                        </p>
                    </div>
                </div>

                <div class="flex shrink-0 items-center gap-2">
                    <UColorModeButton
                        color="neutral"
                        variant="ghost"
                        aria-label="Toggle theme"
                    />

                    <UButton
                        color="error"
                        variant="ghost"
                        icon="i-lucide-log-out"
                        aria-label="Logout"
                        @click="openLogoutModal"
                    />

                    <UButton
                        color="neutral"
                        variant="ghost"
                        icon="i-lucide-menu"
                        aria-label="Open navigation menu"
                        @click="mobileOpen = true"
                    />
                </div>
            </div>
        </header>

        <!-- Main content -->
        <main
            class="min-h-screen transition-all duration-300"
            :class="[
                isCollapsed ? 'lg:pl-20' : 'lg:pl-72',
                printFriendly ? 'print:min-h-0 print:pl-0!' : '',
            ]"
        >
            <!-- Desktop page header -->
            <div
                v-if="!hideDesktopHeader"
                class="sticky top-0 z-20 hidden border-b border-green-100 bg-white/75 px-8 py-5 backdrop-blur-2xl lg:block dark:border-slate-700 dark:bg-slate-900/75"
                :class="printFriendly ? 'print:hidden' : ''"
            >
                <div class="flex items-center justify-between">
                    <div>
                        <h2
                            class="text-lg font-bold text-slate-900 dark:text-white"
                        >
                            {{ pageTitle }}
                        </h2>

                        <p class="text-xs text-slate-500 dark:text-slate-400">
                            School Property &amp; Inventory
                        </p>
                    </div>

                    <UColorModeButton
                        color="neutral"
                        variant="ghost"
                        aria-label="Toggle theme"
                    />
                </div>
            </div>

            <!-- Page content -->
            <div
                class="mx-auto px-4 sm:px-6 lg:px-8"
                :class="[
                    hideDesktopHeader ? 'py-2' : 'py-4 sm:py-6 lg:py-8',
                    printFriendly ? 'print:p-0!' : '',
                ]"
            >
                <slot />
            </div>
        </main>

        <LogoutConfirmModal
            v-model:open="logoutOpen"
            :brand="logoutBrand"
            :display-name="displayName"
            :display-role="displayRole"
            :pending="isLoggingOut"
            @confirm="confirmLogout"
        />
    </div>
</template>

<script setup lang="ts">
import type {
    DashboardLink,
    NavigationLink,
} from '#shared/types/navigation'
import LayoutSidebar from '~/components/layout/LayoutSidebar.vue'
import LogoutConfirmModal from '~/components/layout/LogoutConfirmModal.vue'

defineProps<{
    links: NavigationLink[]
    pageTitle: string
    mobileBrand: string
    logoutBrand: string
    dashboardLink?: DashboardLink | null
    hideDesktopHeader: boolean
    printFriendly?: boolean
}>()

const route = useRoute()

const logoutOpen = ref(false)
const isLoggingOut = ref(false)
const isCollapsed = ref(false)
const mobileOpen = ref(false)

const { fetch: refreshSession, session } = useUserSession()

/*
|--------------------------------------------------------------------------
| Sidebar
|--------------------------------------------------------------------------
*/

const sidebarCollapsed = computed(() => {
    // Always show the full sidebar when opened on mobile.
    if (mobileOpen.value) {
        return false
    }

    return isCollapsed.value
})

const toggleSidebar = () => {
    isCollapsed.value = !isCollapsed.value
}

const closeMobileSidebar = () => {
    mobileOpen.value = false
}

/*
|--------------------------------------------------------------------------
| User information
|--------------------------------------------------------------------------
*/

const displayName = computed(() => {
    return session.value?.user?.username
})

const displayRole = computed(() => {
    return session.value?.user?.role?.name
})

/*
|--------------------------------------------------------------------------
| Logout
|--------------------------------------------------------------------------
*/

const openLogoutModal = () => {
    mobileOpen.value = false
    logoutOpen.value = true
}

const confirmLogout = async () => {
    if (isLoggingOut.value) {
        return
    }

    isLoggingOut.value = true

    try {
        await $fetch('/api/auth/logout', { method: 'POST' })
        await refreshSession()
        await navigateTo('/auth/login')
        logoutOpen.value = false
    } catch (error) {
        console.error('Logout failed:', error)
    } finally {
        isLoggingOut.value = false
    }
}

/*
|--------------------------------------------------------------------------
| Route watcher
|--------------------------------------------------------------------------
*/

watch(
    () => route.fullPath,
    () => {
        mobileOpen.value = false
    }
)
</script>
