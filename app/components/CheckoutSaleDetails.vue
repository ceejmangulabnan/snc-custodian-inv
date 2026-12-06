<template>
    <!-- Left column: sale details -->
    <div class="space-y-3">
        <p
            class="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400"
        >
            Sale Details
        </p>

        <UFormField
            label="Receipt Number"
            required
            :error="fieldErrors.receiptNumber"
        >
            <UInput
                v-model="receiptNumber"
                class="w-full"
                icon="i-lucide-receipt-text"
                placeholder="e.g. OR-000123"
                autocomplete="off"
            />
        </UFormField>

        <UFormField
            label="Student ID Number"
            required
            :error="fieldErrors.studentIdNumber"
        >
            <UInput
                v-model="studentIdNumber"
                class="w-full"
                icon="i-lucide-id-card"
                placeholder="e.g. 26-000123"
                autocomplete="off"
            />
        </UFormField>

        <UFormField
            label="Student Name"
            required
            :error="fieldErrors.studentName"
        >
            <UInput
                v-model="studentName"
                class="w-full"
                icon="i-lucide-user"
                placeholder="Full name"
                autocomplete="off"
            />
        </UFormField>

        <UFormField
            label="Purchase Date & Time"
            required
            :error="fieldErrors.purchaseDate"
        >
            <UInput
                v-model="purchaseDate"
                type="datetime-local"
                class="w-full"
            />
        </UFormField>

        <UFormField label="Notes (optional)">
            <UTextarea
                v-model="notes"
                class="w-full"
                placeholder="Who is this for, or what is it for?"
                :rows="2"
                :maxrows="4"
            />
        </UFormField>
    </div>
</template>

<script setup lang="ts">
defineProps<{
    fieldErrors: {
        receiptNumber?: string
        studentIdNumber?: string
        studentName?: string
        purchaseDate?: string
    }
}>()

const receiptNumber = defineModel<string>('receiptNumber', { required: true })
const studentIdNumber = defineModel<string>('studentIdNumber', {
    required: true,
})
const studentName = defineModel<string>('studentName', { required: true })
const purchaseDate = defineModel<string>('purchaseDate', { required: true })
const notes = defineModel<string>('notes', { required: true })
</script>
