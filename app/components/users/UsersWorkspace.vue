<template>
    <div class="space-y-6">
        <!-- Page header -->
        <div class="flex w-full gap-4 items-start justify-between">
            <div class="flex items-start gap-4">
                <div
                    class="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 to-indigo-600 text-white shadow-[0_10px_30px_rgba(59,130,246,0.35)]"
                >
                    <UIcon name="i-lucide-users" class="size-7" />
                </div>

                <div>
                    <h1
                        class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
                    >
                        Manage Users
                    </h1>

                    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Create, update, and manage user accounts.
                    </p>
                </div>
            </div>

            <div class="flex items-center justify-end gap-3">
                <UButton
                    color="primary"
                    size="lg"
                    icon="i-lucide-plus"
                    class="rounded-2xl px-2.5! shadow-lg shadow-blue-500/20 sm:px-3!"
                    @click="openCreate"
                >
                    <span class="hidden lg:inline">Add User</span>
                </UButton>
            </div>
        </div>

        <div
            v-if="pending"
            class="flex items-center justify-center rounded-3xl border border-green-100 bg-white p-12 dark:border-slate-700 dark:bg-slate-900"
        >
            <span class="text-sm text-slate-500 dark:text-slate-400">
                Loading users...
            </span>
        </div>

        <UAlert
            v-else-if="error"
            color="error"
            variant="soft"
            icon="i-lucide-alert-circle"
            title="Failed to load users"
            :description="error.message"
        />

        <div
            v-else
            class="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900"
        >
            <UTable
                :data="users ?? []"
                :columns="userColumns"
                :empty="'No users found.'"
                class="flex-1"
            >
                <template #role-cell="{ row }">
                    <UBadge
                        :color="
                            row.original.role?.name === 'Administrator'
                                ? 'success'
                                : 'neutral'
                        "
                        variant="subtle"
                    >
                        {{ row.original.role?.name ?? '—' }}
                    </UBadge>
                </template>

                <template #actions-cell="{ row }">
                    <UDropdownMenu
                        :items="getActionItems(row.original)"
                        :ui="{
                            content: 'w-48',
                            itemLeadingIcon: 'size-4',
                        }"
                    >
                        <UButton
                            icon="i-lucide-ellipsis-vertical"
                            color="neutral"
                            variant="ghost"
                        />
                    </UDropdownMenu>
                </template>
            </UTable>
        </div>

        <UserFormModal
            v-model:open="formOpen"
            v-model:username="form.username"
            v-model:email="form.email"
            v-model:password="form.password"
            v-model:role-id="form.roleId"
            v-model:confirmed="form.confirmed"
            v-model:blocked="form.blocked"
            :is-editing="isEditing"
            :selected-user="selectedUser"
            :role-options="roleOptions"
            :saving="saving"
            :form-error="formError"
            @save="saveUser"
        />

        <UserDeleteModal
            v-model:open="deleteOpen"
            :user="userToDelete"
            :deleting="deleting"
            :delete-error="deleteError"
            @confirm="confirmDelete"
        />
    </div>
</template>

<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { StrapiUser } from '#shared/types/user'
import UserFormModal from '~/components/users/UserFormModal.vue'
import UserDeleteModal from '~/components/users/UserDeleteModal.vue'

const strapi = useStrapi()

const {
    data: users,
    pending,
    error,
    refresh: refreshUsers,
} = await useAsyncData('users', () =>
    strapi.get<StrapiUser[]>('/users', { populate: 'role' })
)

const { data: roles } = await useAsyncData('user-roles', () =>
    strapi.get<{ roles: { id: number; name: string; type: string }[] }>(
        '/users-permissions/roles'
    )
)

const roleOptions = computed(() =>
    (roles.value?.roles ?? []).map((role) => ({
        label: role.name,
        value: role.id,
    }))
)

const userColumns: TableColumn<StrapiUser>[] = [
    { accessorKey: 'id', header: 'ID', enableSorting: false },
    { accessorKey: 'username', header: 'Username' },
    { accessorKey: 'email', header: 'Email' },
    { id: 'role', header: 'Role', enableSorting: false },
    {
        id: 'actions',
        header: 'Actions',
        meta: {
            class: {
                td: 'text-right pr-4',
                th: 'text-right pr-4',
            },
        },
    },
]

const {
    formOpen,
    selectedUser,
    saving,
    formError,
    isEditing,
    form,
    openCreate,
    saveUser,
    deleteOpen,
    userToDelete,
    deleting,
    deleteError,
    confirmDelete,
    getActionItems,
} = useAdminUsers({ refreshUsers })
</script>
