import type { DropdownMenuItem } from '@nuxt/ui/runtime/components/DropdownMenu.vue.js'
import type { StrapiUser, UserForm } from '#shared/types/user'

interface UseAdminUsersOptions {
    refreshUsers: () => Promise<unknown>
}

const emptyForm = (): UserForm => ({
    username: '',
    email: '',
    password: '',
    roleId: undefined,
    confirmed: false,
    blocked: false,
})

/**
 * Owns the create/edit/delete user modal flows. The page supplies table data
 * and a refresh callback so the composable does not register async data.
 */
export function useAdminUsers({ refreshUsers }: UseAdminUsersOptions) {
    const strapi = useStrapi()
    const toast = useToast()
    const { session } = useUserSession()

    function isCurrentUser(user: StrapiUser) {
        return user.id === session.value?.user?.id
    }

    /*
    |--------------------------------------------------------------------------
    | Create / Edit
    |--------------------------------------------------------------------------
    */

    const formOpen = ref(false)
    const selectedUser = ref<StrapiUser | null>(null)
    const saving = ref(false)
    const formError = ref('')

    const isEditing = computed(() => !!selectedUser.value)

    const form = ref<UserForm>(emptyForm())

    function resetForm() {
        form.value = emptyForm()
        formError.value = ''
    }

    function openCreate() {
        selectedUser.value = null
        resetForm()
        formOpen.value = true
    }

    function openEdit(user: StrapiUser) {
        selectedUser.value = user
        form.value = {
            username: user.username ?? '',
            email: user.email ?? '',
            password: '',
            roleId: user.role?.id ?? undefined,
            confirmed: user.confirmed ?? false,
            blocked: user.blocked ?? false,
        }
        formError.value = ''
        formOpen.value = true
    }

    async function saveUser() {
        if (saving.value) return

        formError.value = ''

        if (!form.value.username.trim() || !form.value.email.trim()) {
            formError.value = 'Username and email are required.'
            return
        }

        if (!isEditing.value && form.value.password.length < 6) {
            formError.value = 'Password must be at least 6 characters.'
            return
        }

        if (!form.value.roleId) {
            formError.value = 'Please select a role.'
            return
        }

        saving.value = true

        try {
            if (isEditing.value) {
                const body: Record<string, unknown> = {
                    username: form.value.username.trim(),
                    email: form.value.email.trim(),
                    role: form.value.roleId,
                    confirmed: form.value.confirmed,
                    blocked: form.value.blocked,
                }

                if (form.value.password) {
                    body.password = form.value.password
                }

                await strapi.put(`/users/${selectedUser.value?.id}`, body)
                toast.add({
                    title: 'User saved successfully',
                    description: `Changes saved for user: ${form.value.username.trim()}`,
                })
            } else {
                await strapi.post('/users', {
                    username: form.value.username.trim(),
                    email: form.value.email.trim(),
                    password: form.value.password,
                    role: form.value.roleId,
                    confirmed: form.value.confirmed,
                })
                toast.add({
                    title: 'User created successfully',
                    description: `User ${form.value.username.trim()} was created`,
                })
            }

            formOpen.value = false
            await refreshUsers()
        } catch (err) {
            formError.value =
                (err as Error).message ??
                'Failed to save user. Please try again.'
        } finally {
            saving.value = false
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Delete
    |--------------------------------------------------------------------------
    */

    const deleteOpen = ref(false)
    const userToDelete = ref<StrapiUser | null>(null)
    const deleting = ref(false)
    const deleteError = ref('')

    function openDelete(user: StrapiUser) {
        userToDelete.value = user
        deleteError.value = ''
        deleteOpen.value = true
    }

    async function confirmDelete() {
        if (deleting.value || !userToDelete.value) return

        deleting.value = true
        deleteError.value = ''

        try {
            await strapi.delete(`/users/${userToDelete.value.id}`)
            toast.add({
                title: 'User Deleted Successfully',
                description: `User ${userToDelete.value.username} was deleted successfully`,
            })
            deleteOpen.value = false
            await refreshUsers()
        } catch (err) {
            deleteError.value =
                (err as Error).message ??
                'Failed to delete user. Please try again.'
        } finally {
            deleting.value = false
        }
    }

    function getActionItems(user: StrapiUser): DropdownMenuItem[] {
        const items: DropdownMenuItem[] = [
            {
                label: 'Edit',
                icon: 'i-lucide-pen',
                class: 'flex gap-2 items-center',
                onSelect: () => openEdit(user),
            },
        ]

        if (!isCurrentUser(user)) {
            items.push({
                label: 'Delete',
                icon: 'i-lucide-trash',
                color: 'error',
                class: 'flex gap-2 items-center',
                onSelect: () => openDelete(user),
            })
        }

        return items
    }

    return {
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
    }
}
