<template>
    <!-- Create / Edit user modal -->
    <UModal v-model:open="open" :ui="{ content: 'rounded-[28px]' }">
        <template #content>
            <div
                class="relative overflow-hidden rounded-[28px] border border-green-100 bg-white/90 p-6 shadow-xl backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/90"
            >
                <div class="flex items-start gap-4">
                    <div
                        class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-green-500 via-green-600 to-teal-600 text-white shadow-[0_10px_30px_rgba(16,185,129,0.35)]"
                    >
                        <UIcon
                            :name="
                                isEditing
                                    ? 'i-lucide-pen'
                                    : 'i-lucide-user-plus'
                            "
                            class="size-5"
                        />
                    </div>

                    <div>
                        <h2
                            class="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                        >
                            {{ isEditing ? 'Edit User' : 'Add User' }}
                        </h2>

                        <p
                            class="mt-0.5 text-sm text-slate-500 dark:text-slate-400"
                        >
                            <template v-if="isEditing">
                                Editing
                                <span
                                    class="font-medium text-slate-700 dark:text-slate-300"
                                >
                                    {{ selectedUser?.username }}
                                </span>
                            </template>
                            <template v-else>
                                Create a new user account.
                            </template>
                        </p>
                    </div>
                </div>

                <UAlert
                    v-if="formError"
                    color="error"
                    variant="soft"
                    icon="i-lucide-alert-circle"
                    :title="formError"
                    class="mt-5"
                />

                <UForm class="mt-6 space-y-4" :state="formState">
                    <UFormField label="Username">
                        <UInput
                            v-model="username"
                            icon="i-lucide-user"
                            placeholder="Enter username"
                            class="w-full"
                        />
                    </UFormField>

                    <UFormField label="Email">
                        <UInput
                            v-model="email"
                            icon="i-lucide-mail"
                            placeholder="user@example.com"
                            class="w-full"
                        />
                    </UFormField>

                    <UFormField
                        :label="
                            isEditing ? 'New Password (optional)' : 'Password'
                        "
                    >
                        <UInput
                            v-model="password"
                            type="password"
                            icon="i-lucide-lock"
                            placeholder="Min. 6 characters"
                            class="w-full"
                        />
                    </UFormField>

                    <UFormField label="Role">
                        <USelect
                            v-model="roleId"
                            :items="roleOptions"
                            icon="i-lucide-shield"
                            class="w-full"
                        />
                    </UFormField>

                    <div class="grid grid-cols-2 gap-8">
                        <UFormField
                            label="Confirmed"
                            orientation="horizontal"
                            class="flex items-center"
                        >
                            <USwitch v-model="confirmed" />
                        </UFormField>

                        <UFormField
                            v-if="isEditing"
                            label="Blocked"
                            orientation="horizontal"
                            class="flex items-center"
                        >
                            <USwitch v-model="blocked" />
                        </UFormField>
                    </div>
                </UForm>

                <div class="mt-6 flex justify-end gap-3">
                    <UButton
                        color="neutral"
                        variant="outline"
                        @click="open = false"
                    >
                        Cancel
                    </UButton>

                    <UButton
                        color="success"
                        icon="i-lucide-check"
                        :loading="saving"
                        @click="emit('save')"
                    >
                        {{ isEditing ? 'Save' : 'Create User' }}
                    </UButton>
                </div>
            </div>
        </template>
    </UModal>
</template>

<script setup lang="ts">
import type { StrapiUser, UserForm } from '#shared/types/user'

defineProps<{
    isEditing: boolean
    selectedUser: StrapiUser | null
    roleOptions: { label: string; value: number }[]
    saving: boolean
    formError: string
}>()

const open = defineModel<boolean>('open', { required: true })
const username = defineModel<string>('username', { required: true })
const email = defineModel<string>('email', { required: true })
const password = defineModel<string>('password', { required: true })
const roleId = defineModel<number | undefined>('roleId', { required: true })
const confirmed = defineModel<boolean>('confirmed', { required: true })
const blocked = defineModel<boolean>('blocked', { required: true })

const emit = defineEmits<{
    save: []
}>()

const formState = computed<UserForm>(() => ({
    username: username.value,
    email: email.value,
    password: password.value,
    roleId: roleId.value,
    confirmed: confirmed.value,
    blocked: blocked.value,
}))
</script>
