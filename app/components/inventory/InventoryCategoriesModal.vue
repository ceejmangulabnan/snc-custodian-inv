<template>
    <UModal
        :open="open"
        :ui="{ content: 'rounded-[28px]' }"
        @update:open="emit('update:open', $event)"
    >
        <template #content>
            <div
                class="relative overflow-hidden rounded-[28px] border border-green-100 bg-white/90 p-6 shadow-xl backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/90"
            >
                <div class="flex items-start gap-4">
                    <div
                        class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-amber-500 to-orange-600 text-white shadow-[0_10px_30px_rgba(245,158,11,0.35)]"
                    >
                        <UIcon name="i-lucide-tags" class="size-5" />
                    </div>

                    <div>
                        <h2
                            class="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                        >
                            Manage Categories
                        </h2>

                        <p
                            class="mt-0.5 text-sm text-slate-500 dark:text-slate-400"
                        >
                            Add, rename, or remove item categories.
                        </p>
                    </div>
                </div>

                <UAlert
                    v-if="error"
                    color="error"
                    variant="soft"
                    icon="i-lucide-alert-circle"
                    :title="error"
                    class="mt-5"
                />

                <!-- Add category -->
                <div class="mt-6 flex gap-2">
                    <UInput
                        v-model="newCategoryName"
                        icon="i-lucide-plus"
                        placeholder="New category name..."
                        class="flex-1"
                        @keydown.enter="addCategory"
                    />

                    <UButton
                        color="success"
                        icon="i-lucide-plus"
                        :loading="savingCategory"
                        @click="addCategory"
                    >
                        Add
                    </UButton>
                </div>

                <!-- Category list -->
                <ul
                    v-if="categories.length"
                    class="mt-4 divide-y divide-green-100 overflow-hidden rounded-2xl border border-green-100 dark:divide-slate-700 dark:border-slate-700"
                >
                    <li
                        v-for="cat in categories"
                        :key="cat.id"
                        class="flex items-center gap-3 px-4 py-3"
                    >
                        <UIcon
                            name="i-lucide-tag"
                            class="size-4 shrink-0 text-amber-500"
                        />

                        <template v-if="categoryEditingId === cat.id">
                            <UInput
                                v-model="categoryEditingName"
                                size="sm"
                                class="flex-1"
                                @keydown.enter="saveCategoryRename(cat)"
                                @keydown.esc="cancelCategoryEdit"
                            />

                            <UButton
                                size="sm"
                                color="success"
                                variant="soft"
                                icon="i-lucide-check"
                                :loading="savingCategory"
                                @click="saveCategoryRename(cat)"
                            />
                        </template>

                        <template v-else>
                            <span
                                class="min-w-0 flex-1 truncate text-sm font-medium text-slate-800 dark:text-slate-200"
                            >
                                {{ cat.name }}
                            </span>

                            <span
                                class="shrink-0 text-xs text-slate-500 dark:text-slate-400"
                            >
                                {{ itemCountFor(cat.name) }} items
                            </span>

                            <UButton
                                size="sm"
                                color="neutral"
                                variant="ghost"
                                icon="i-lucide-pen"
                                aria-label="Rename category"
                                @click="startCategoryEdit(cat)"
                            />

                            <UButton
                                size="sm"
                                color="error"
                                variant="ghost"
                                icon="i-lucide-trash"
                                aria-label="Delete category"
                                @click="openCategoryDelete(cat)"
                            />
                        </template>
                    </li>
                </ul>

                <div
                    v-else
                    class="mt-4 rounded-2xl border border-dashed border-green-200 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400"
                >
                    No categories yet. Add one above.
                </div>
            </div>
        </template>
    </UModal>

    <!-- Delete category modal -->
    <UModal
        v-model:open="categoryDeleteOpen"
        :ui="{ content: 'rounded-[28px]' }"
    >
        <template #content>
            <div
                class="relative overflow-hidden rounded-[28px] border border-red-100 bg-white/90 p-6 shadow-xl backdrop-blur-xl dark:border-red-900/50 dark:bg-slate-900/90"
            >
                <div class="flex items-start gap-4">
                    <div
                        class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-red-500 via-red-600 to-rose-600 text-white shadow-[0_10px_30px_rgba(239,68,68,0.35)]"
                    >
                        <UIcon name="i-lucide-trash" class="size-5" />
                    </div>

                    <div>
                        <h2
                            class="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                        >
                            Delete Category
                        </h2>

                        <p
                            class="mt-0.5 text-sm text-slate-500 dark:text-slate-400"
                        >
                            Delete
                            <span
                                class="font-medium text-slate-700 dark:text-slate-300"
                            >
                                {{ categoryToDelete?.name }}
                            </span>
                            ?
                        </p>
                    </div>
                </div>

                <div
                    v-if="categoryToDelete"
                    class="mt-6 rounded-2xl border border-red-100 bg-red-50/60 p-4 text-sm text-slate-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-slate-300"
                >
                    {{ itemCountFor(categoryToDelete.name) }} item(s) in this
                    category will become
                    <span class="font-semibold">Uncategorized</span>.
                </div>

                <UAlert
                    v-if="categoryDeleteError"
                    color="error"
                    variant="soft"
                    icon="i-lucide-alert-circle"
                    :title="categoryDeleteError"
                    class="mt-5"
                />

                <div class="mt-6 flex justify-end gap-3">
                    <UButton
                        color="neutral"
                        variant="outline"
                        @click="categoryDeleteOpen = false"
                    >
                        Cancel
                    </UButton>

                    <UButton
                        color="error"
                        icon="i-lucide-trash"
                        :loading="deletingCategory"
                        @click="confirmCategoryDelete"
                    >
                        Delete
                    </UButton>
                </div>
            </div>
        </template>
    </UModal>
</template>

<script setup lang="ts">
import type { InventoryCategory } from '#shared/types/inventory'

const props = defineProps<{
    open: boolean
    categories: InventoryCategory[]
    itemsPerCategory: Record<string, number>
}>()

const emit = defineEmits<{
    'update:open': [value: boolean]
    changed: []
}>()

const strapi = useStrapi()
const toast = useToast()

const newCategoryName = ref('')
const savingCategory = ref(false)
const error = ref('')

const categoryEditingId = ref<number | null>(null)
const categoryEditingName = ref('')

const categoryDeleteOpen = ref(false)
const categoryToDelete = ref<InventoryCategory | null>(null)
const deletingCategory = ref(false)
const categoryDeleteError = ref('')

const itemCountFor = (name: string) => props.itemsPerCategory?.[name] ?? 0

watch(
    () => props.open,
    (isOpen) => {
        if (isOpen) {
            error.value = ''
        }
    }
)

async function addCategory() {
    if (savingCategory.value) return

    error.value = ''

    const name = newCategoryName.value.trim()
    if (!name) {
        error.value = 'Category name is required.'
        return
    }

    savingCategory.value = true

    try {
        await strapi.post('/categories', { data: { name } })
        newCategoryName.value = ''
        emit('changed')
        toast.add({
            title: 'Category added',
            description: `${name} was added`,
        })
    } catch (err) {
        error.value =
            (err as Error).message ??
            'Failed to add category. Please try again.'
    } finally {
        savingCategory.value = false
    }
}

function startCategoryEdit(cat: InventoryCategory) {
    categoryEditingId.value = cat.id
    categoryEditingName.value = cat.name
    error.value = ''
}

function cancelCategoryEdit() {
    categoryEditingId.value = null
    categoryEditingName.value = ''
}

async function saveCategoryRename(cat: InventoryCategory) {
    if (savingCategory.value) return

    error.value = ''

    const name = categoryEditingName.value.trim()
    if (!name) {
        error.value = 'Category name is required.'
        return
    }

    savingCategory.value = true

    try {
        await strapi.put(`/categories/${cat.documentId}`, {
            data: { name },
        })
        cancelCategoryEdit()
        emit('changed')
        toast.add({
            title: 'Category renamed',
            description: `${cat.name} was renamed to ${name}`,
        })
    } catch (err) {
        error.value =
            (err as Error).message ??
            'Failed to rename category. Please try again.'
    } finally {
        savingCategory.value = false
    }
}

function openCategoryDelete(cat: InventoryCategory) {
    categoryToDelete.value = cat
    categoryDeleteError.value = ''
    categoryDeleteOpen.value = true
}

async function confirmCategoryDelete() {
    if (deletingCategory.value || !categoryToDelete.value) return

    deletingCategory.value = true
    categoryDeleteError.value = ''

    try {
        await strapi.delete(`/categories/${categoryToDelete.value.documentId}`)
        toast.add({
            title: 'Category deleted',
            description: `${categoryToDelete.value.name} was deleted`,
        })
        categoryDeleteOpen.value = false
        emit('changed')
    } catch (err) {
        categoryDeleteError.value =
            (err as Error).message ??
            'Failed to delete category. Please try again.'
    } finally {
        deletingCategory.value = false
    }
}
</script>
