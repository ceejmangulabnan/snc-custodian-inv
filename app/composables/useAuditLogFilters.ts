import type { Ref } from 'vue'
import type { SortingState } from '@tanstack/vue-table'
import type { AuditLogEntry } from '#shared/types/audit-log'
import { auditDateKey } from '~/utils/audit-log'

/**
 * Owns the audit log filter controls and the client-side filtering that feeds
 * the table. The page supplies the already-normalised log list.
 */
export function useAuditLogFilters(logs: Ref<AuditLogEntry[]>) {
    const search = ref('')
    const dateFilter = ref('')
    const userFilter = ref('all')
    const actionFilter = ref('all')
    const category = ref('all')
    const targetFilter = ref('')
    const sorting = ref<SortingState>([])

    const categories = computed(() => {
        return [...new Set(logs.value.map((log) => log.category))].sort()
    })

    const categoryOptions = computed(() => [
        { label: 'All Categories', value: 'all' },
        ...categories.value.map((item) => ({ label: item, value: item })),
    ])

    const users = computed(() => {
        return [...new Set(logs.value.map((log) => log.user))].sort()
    })

    const userOptions = computed(() => [
        { label: 'All Users', value: 'all' },
        ...users.value.map((item) => ({ label: item, value: item })),
    ])

    const actions = computed(() => {
        return [...new Set(logs.value.map((log) => log.action))].sort()
    })

    const actionOptions = computed(() => [
        { label: 'All Actions', value: 'all' },
        ...actions.value.map((item) => ({ label: item, value: item })),
    ])

    const hasActiveFilters = computed(() => {
        return (
            search.value !== '' ||
            dateFilter.value !== '' ||
            userFilter.value !== 'all' ||
            actionFilter.value !== 'all' ||
            category.value !== 'all' ||
            targetFilter.value !== ''
        )
    })

    function clearFilters() {
        search.value = ''
        dateFilter.value = ''
        userFilter.value = 'all'
        actionFilter.value = 'all'
        category.value = 'all'
        targetFilter.value = ''
    }

    const filteredLogs = computed(() => {
        return logs.value.filter((log) => {
            if (
                dateFilter.value &&
                auditDateKey(log.timestamp) !== dateFilter.value
            ) {
                return false
            }

            if (userFilter.value !== 'all' && log.user !== userFilter.value) {
                return false
            }

            if (
                actionFilter.value !== 'all' &&
                log.action !== actionFilter.value
            ) {
                return false
            }

            if (category.value !== 'all' && log.category !== category.value) {
                return false
            }

            if (
                targetFilter.value &&
                !log.target
                    .toLowerCase()
                    .includes(targetFilter.value.toLowerCase())
            ) {
                return false
            }

            return true
        })
    })

    return {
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
    }
}
