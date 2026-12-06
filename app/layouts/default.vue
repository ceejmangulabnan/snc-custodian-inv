<template>
    <AppShell
        :links="links"
        :page-title="pageTitle"
        :hide-desktop-header="hideDesktopHeader"
        :dashboard-link="dashboardLink"
        mobile-brand="SNC Custodian"
        logout-brand="SNC Custodian System"
    />
</template>

<script setup lang="ts">
import type {
    DashboardLink,
    NavigationLink,
} from '#shared/types/navigation'
import AppShell from '~/components/layout/AppShell.vue'

const route = useRoute()
const { session } = useUserSession()

/*
|--------------------------------------------------------------------------
| Navigation links
|--------------------------------------------------------------------------
*/

const links: NavigationLink[] = [
    {
        label: 'Dashboard',
        icon: 'i-lucide-layout-dashboard',
        to: '/',
    },
    {
        label: 'Inventory',
        icon: 'i-lucide-boxes',
        to: '/inventory',
    },
    {
        label: 'Transactions',
        icon: 'i-lucide-clipboard-list',
        to: '/transactions',
    },
]

/*
|--------------------------------------------------------------------------
| Navigation state
|--------------------------------------------------------------------------
*/

const pageTitle = computed(() => {
    if (route.path.startsWith('/admin')) {
        return 'Admin'
    }

    if (route.path === '/inventory') {
        return 'Inventory'
    }

    if (route.path === '/transactions') {
        return 'Transactions'
    }

    return 'Custodian Dashboard'
})

const hideDesktopHeader = computed(() => {
    return route.path.includes('/designer')
})

/*
|--------------------------------------------------------------------------
| User information
|--------------------------------------------------------------------------
*/

const isAdmin = computed(() => {
    return session.value?.user?.role?.name === 'Administrator'
})

const dashboardLink = computed<DashboardLink | null>(() => {
    if (!isAdmin.value) {
        return null
    }

    return {
        label: 'View Admin Dashboard',
        tooltip: 'Admin Dashboard',
        to: '/admin',
        icon: 'i-lucide-shield-check',
    }
})
</script>
