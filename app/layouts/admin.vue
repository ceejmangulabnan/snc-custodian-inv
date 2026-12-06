<template>
    <AppShell
        :links="links"
        :page-title="pageTitle"
        :hide-desktop-header="hideDesktopHeader"
        :dashboard-link="dashboardLink"
        mobile-brand="SNC Custodian System"
        logout-brand="SNC Custodian"
        print-friendly
    />
</template>

<script setup lang="ts">
import type {
    DashboardLink,
    NavigationLink,
} from '#shared/types/navigation'
import AppShell from '~/components/layout/AppShell.vue'

const route = useRoute()

/*
|--------------------------------------------------------------------------
| Navigation links
|--------------------------------------------------------------------------
*/

const links: NavigationLink[] = [
    {
        label: 'Dashboard',
        icon: 'i-lucide-layout-dashboard',
        to: '/admin',
    },
    {
        label: 'Inventory',
        icon: 'i-lucide-boxes',
        to: '/admin/inventory',
    },
    {
        label: 'Transactions',
        icon: 'i-lucide-clipboard-list',
        to: '/admin/transactions',
    },
    {
        label: 'Reports',
        icon: 'i-lucide-chart-no-axes-column',
        to: '/admin/reports',
    },
    {
        label: 'User Management',
        icon: 'i-lucide-users',
        to: '/admin/users',
    },
    {
        label: 'Audit Logs',
        icon: 'i-lucide-history',
        to: '/admin/logs',
    },
]

const dashboardLink: DashboardLink = {
    label: 'View Custodian Dashboard',
    tooltip: 'Custodian Dashboard',
    to: '/',
    icon: 'i-lucide-arrow-left-right',
}

/*
|--------------------------------------------------------------------------
| Navigation state
|--------------------------------------------------------------------------
*/

const isActive = (path: string): boolean => {
    if (path === '/admin') {
        return route.path === '/admin'
    }

    return route.path === path || route.path.startsWith(`${path}/`)
}

const pageTitle = computed(() => {
    const active = links.find((link) => isActive(link.to))

    return active?.label ?? 'Dashboard'
})

const hideDesktopHeader = computed(() => {
    return route.path.includes('/designer')
})
</script>
