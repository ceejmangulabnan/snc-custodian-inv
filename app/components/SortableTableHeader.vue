<template>
    <UButton
        color="neutral"
        variant="ghost"
        size="sm"
        class="-mx-2.5"
        :label="label"
        :icon="icon"
        @click="toggleSorting"
    />
</template>

<script setup lang="ts">
interface SortableColumn {
    getIsSorted: () => false | 'asc' | 'desc'
    toggleSorting: (desc?: boolean, isMulti?: boolean) => void
}

const props = defineProps<{
    column: SortableColumn
    label: string
}>()

const icon = computed(() => {
    const sorted = props.column.getIsSorted()

    if (sorted === 'asc') {
        return 'i-lucide-arrow-up-narrow-wide'
    }

    if (sorted === 'desc') {
        return 'i-lucide-arrow-down-wide-narrow'
    }

    return 'i-lucide-arrow-up-down'
})

function toggleSorting(event: MouseEvent) {
    props.column.toggleSorting(
        props.column.getIsSorted() === 'asc',
        event.shiftKey
    )
}
</script>
