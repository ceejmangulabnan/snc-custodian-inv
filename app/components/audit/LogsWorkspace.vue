<template>
    <div class="space-y-6">
        <!-- Page header -->
        <div class="flex w-full gap-4 items-start justify-between">
            <div class="flex items-start gap-4">
                <div
                    class="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-[0_10px_30px_rgba(239,68,68,0.35)]"
                >
                    <UIcon name="i-lucide-history" class="size-7" />
                </div>

                <div>
                    <h1
                        class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
                    >
                        Audit Logs
                    </h1>

                    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Track stock movement and user actions.
                    </p>
                </div>
            </div>

            <div class="flex items-center justify-end gap-3">
                <UButton
                    icon="i-lucide-rotate-cw"
                    color="neutral"
                    variant="subtle"
                    size="lg"
                    :loading="pending"
                    class="rounded-2xl px-2.5 sm:px-3"
                    @click="
                        (e) => {
                            e.preventDefault()
                            refresh()
                        }
                    "
                />
            </div>
        </div>

        <LogsStats :stats="stats" />

        <!-- Loading state -->
        <div
            v-if="pending"
            class="flex items-center justify-center rounded-3xl border border-green-100 bg-white p-12 dark:border-slate-700 dark:bg-slate-900"
        >
            <span class="text-sm text-slate-500 dark:text-slate-400">
                Loading audit logs...
            </span>
        </div>

        <template v-else>
            <!-- Sample data notice -->
            <UAlert
                v-if="usingSampleData"
                color="info"
                variant="soft"
                icon="i-lucide-database"
                title="Showing sample data"
                description="No backend audit entries recorded yet, so premade sample entries are shown instead."
                :actions="[
                    {
                        label: 'Retry',
                        icon: 'i-lucide-refresh-cw',
                        color: 'info',
                        variant: 'outline',
                        onClick: () => refresh(),
                    },
                ]"
            />

            <!-- Audit log table -->
            <div
                class="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900"
            >
                <LogsFilters
                    v-model:search="search"
                    v-model:date-filter="dateFilter"
                    v-model:user-filter="userFilter"
                    v-model:action-filter="actionFilter"
                    v-model:category="category"
                    v-model:target-filter="targetFilter"
                    :filtered-count="filteredLogs.length"
                    :total-count="logs.length"
                    :has-active-filters="hasActiveFilters"
                    :user-options="userOptions"
                    :action-options="actionOptions"
                    :category-options="categoryOptions"
                    @clear="clearFilters"
                />

                <!-- Table -->
                <UTable
                    v-model:global-filter="search"
                    v-model:sorting="sorting"
                    :data="filteredLogs"
                    :columns="columns"
                    :empty="'No log entries match your filters.'"
                    class="flex-1"
                >
                    <template #timestamp-cell="{ row }">
                        <span
                            class="text-sm text-slate-700 dark:text-slate-200"
                        >
                            {{ formatAuditTimestamp(row.original.timestamp) }}
                        </span>
                    </template>

                    <template #action-cell="{ row }">
                        <UBadge
                            :color="auditActionColor(row.original.action)"
                            variant="subtle"
                        >
                            {{ row.original.action }}
                        </UBadge>
                    </template>

                    <template #category-cell="{ row }">
                        <UBadge
                            :color="auditCategoryColor(row.original.category)"
                            variant="soft"
                        >
                            {{ row.original.category }}
                        </UBadge>
                    </template>
                </UTable>

                <!-- Table footer -->
                <div
                    class="flex items-center justify-between border-t border-green-100 px-5 py-4 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400"
                >
                    <p>Newest events first</p>

                    <p>Updated just now</p>
                </div>
            </div>
        </template>
    </div>
</template>

<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type {
    AuditLogAction,
    AuditLogCategory,
    AuditLogEntry,
} from '#shared/types/audit-log'
import { sampleAuditLogs as sampleAuditLogsData } from '#shared/data/audit-logs'
import LogsStats from '~/components/audit/LogsStats.vue'
import LogsFilters from '~/components/audit/LogsFilters.vue'
import {
    auditActionColor,
    auditCategoryColor,
    formatAuditTimestamp,
} from '~/utils/audit-log'

interface StrapiAuditLog {
    id: number
    action: AuditLogAction
    target?: string | null
    category: AuditLogCategory
    user: {
        id: number
        username: string
    } | null
    createdAt: string
}

const strapi = useStrapi()

const {
    data: logsResponse,
    error: fetchError,
    pending,
    refresh,
} = await useAsyncData('fetchAuditLogs', () =>
    strapi.get<{ data: StrapiAuditLog[] }>('/audit-logs', {
        populate: 'user',
        sort: 'createdAt:desc',
        'pagination[pageSize]': 100,
    })
)

const usingSampleData = computed(() => {
    return !!fetchError.value || !logsResponse.value?.data?.length
})

const logs = computed<AuditLogEntry[]>(() => {
    if (usingSampleData.value) {
        return sampleAuditLogsData
    }

    return (logsResponse.value?.data ?? []).map((log) => ({
        id: log.id,
        timestamp: log.createdAt,
        user: log.user?.username ?? 'system',
        action: log.action,
        target: log.target ?? '',
        category: log.category,
    }))
})

const {
    search,
    dateFilter,
    userFilter,
    actionFilter,
    category,
    targetFilter,
    sorting,
    categoryOptions,
    userOptions,
    actionOptions,
    hasActiveFilters,
    clearFilters,
    filteredLogs,
} = useAuditLogFilters(logs)

const countByCategory = (name: AuditLogCategory) =>
    logs.value.filter((log) => log.category === name).length

const stats = computed(() => [
    {
        label: 'Total Events',
        value: logs.value.length,
        icon: 'i-lucide-history',
        tint: 'from-red-500 to-rose-600',
    },
    {
        label: 'Auth Events',
        value: countByCategory('Auth'),
        icon: 'i-lucide-shield-check',
        tint: 'from-blue-500 to-indigo-600',
    },
    {
        label: 'Inventory Events',
        value: countByCategory('Inventory'),
        icon: 'i-lucide-boxes',
        tint: 'from-green-500 via-green-600 to-teal-600',
    },
    {
        label: 'Transaction Events',
        value: countByCategory('Transaction'),
        icon: 'i-lucide-clipboard-list',
        tint: 'from-amber-500 to-orange-600',
    },
])

const columns: TableColumn<AuditLogEntry>[] = [
    {
        accessorKey: 'id',
        header: 'ID',
        enableSorting: false,
    },
    {
        accessorKey: 'timestamp',
        header: 'Date / Time',
    },
    {
        accessorKey: 'user',
        header: 'User',
    },
    {
        id: 'action',
        header: 'Action',
        enableSorting: false,
    },
    {
        accessorKey: 'target',
        header: 'Target',
    },
    {
        id: 'category',
        header: 'Category',
        enableSorting: false,
    },
]
</script>
