<template>
    <!-- Sticky report toolbar -->
    <div
        class="sticky top-[64px] z-30 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur print:hidden lg:top-[89px] dark:border-slate-700 dark:bg-slate-900/95"
    >
        <div
            class="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between"
        >
            <form
                class="flex flex-wrap items-end gap-3"
                @submit.prevent="emit('apply')"
            >
                <div>
                    <p
                        class="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400"
                    >
                        Period
                    </p>

                    <div
                        class="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800"
                    >
                        <UButton
                            v-for="mode in periodModes"
                            :key="mode.value"
                            type="button"
                            size="sm"
                            :color="
                                periodMode === mode.value
                                    ? 'primary'
                                    : 'neutral'
                            "
                            :variant="
                                periodMode === mode.value ? 'solid' : 'ghost'
                            "
                            class="rounded-md px-3"
                            @click="periodMode = mode.value"
                        >
                            {{ mode.label }}
                        </UButton>
                    </div>
                </div>

                <div v-if="periodMode === 'monthly'">
                    <label
                        for="report-month"
                        class="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400"
                    >
                        Month
                    </label>

                    <UInput
                        id="report-month"
                        v-model="month"
                        type="month"
                        size="sm"
                        class="w-40"
                    />
                </div>

                <div v-else-if="periodMode === 'yearly'">
                    <label
                        for="report-year"
                        class="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400"
                    >
                        Year
                    </label>

                    <USelect
                        id="report-year"
                        v-model="year"
                        :items="yearOptions"
                        size="sm"
                        class="w-32"
                    />
                </div>

                <template v-else>
                    <div>
                        <label
                            for="report-start"
                            class="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400"
                        >
                            From
                        </label>

                        <UInput
                            id="report-start"
                            v-model="manualStart"
                            type="date"
                            size="sm"
                            class="w-40"
                        />
                    </div>

                    <div>
                        <label
                            for="report-end"
                            class="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400"
                        >
                            To
                        </label>

                        <UInput
                            id="report-end"
                            v-model="manualEnd"
                            type="date"
                            size="sm"
                            class="w-40"
                        />
                    </div>
                </template>

                <UButton
                    type="submit"
                    icon="i-lucide-check"
                    color="primary"
                    size="sm"
                    :disabled="invalidRange"
                    :loading="pending"
                >
                    Apply period
                </UButton>
            </form>

            <div class="flex flex-wrap items-end gap-2">
                <div>
                    <p
                        class="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400"
                    >
                        Orientation
                    </p>

                    <USelect
                        v-model="pdfOrientation"
                        :items="pdfOrientations"
                        size="sm"
                        class="w-32"
                        aria-label="PDF orientation"
                    />
                </div>

                <UButton
                    icon="i-lucide-rotate-cw"
                    color="neutral"
                    variant="outline"
                    size="sm"
                    :loading="pending"
                    aria-label="Refresh report"
                    @click="emit('refresh')"
                />

                <UButton
                    icon="i-lucide-download"
                    color="neutral"
                    variant="outline"
                    size="sm"
                    :loading="exportPending"
                    @click="emit('export-csv')"
                >
                    Export CSV
                </UButton>

                <UButton
                    icon="i-lucide-eye"
                    color="neutral"
                    variant="outline"
                    size="sm"
                    :loading="pdfPending"
                    @click="emit('preview-pdf')"
                >
                    Preview Report
                </UButton>

                <UButton
                    icon="i-lucide-file-text"
                    color="primary"
                    size="sm"
                    :loading="pdfPending"
                    @click="emit('export-pdf')"
                >
                    Export PDF
                </UButton>
            </div>
        </div>

        <div
            class="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400"
        >
            <span>
                Showing
                <span class="font-semibold text-slate-700 dark:text-slate-200">
                    {{ appliedRange.label }}
                </span>
            </span>
            <span aria-hidden="true">·</span>
            <template v-if="periodDirty">
                <span class="font-medium text-amber-600">
                    Unapplied changes — select Apply period to refresh.
                </span>
                <span aria-hidden="true">·</span>
            </template>
            <span>
                Dates use purchase date when available, otherwise the
                transaction date.
            </span>
            <span v-if="invalidRange" class="font-medium text-red-600">
                The start date must be on or before the end date.
            </span>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { ReportRange } from '#shared/types/report'
import type { ReportPeriodMode } from '~/composables/useSalesReport'
import type { PdfOrientation } from '~/composables/useReportExport'

defineProps<{
    yearOptions: number[]
    appliedRange: ReportRange
    periodDirty: boolean
    invalidRange: boolean
    pending: boolean
    exportPending: boolean
    pdfPending: boolean
}>()

const periodMode = defineModel<ReportPeriodMode>('periodMode', {
    required: true,
})
const month = defineModel<string>('month', { required: true })
const year = defineModel<number>('year', { required: true })
const manualStart = defineModel<string>('manualStart', { required: true })
const manualEnd = defineModel<string>('manualEnd', { required: true })
const pdfOrientation = defineModel<PdfOrientation>('pdfOrientation', {
    required: true,
})

const emit = defineEmits<{
    apply: []
    refresh: []
    'export-csv': []
    'preview-pdf': []
    'export-pdf': []
}>()

const periodModes = [
    { label: 'Monthly', value: 'monthly' },
    { label: 'Yearly', value: 'yearly' },
    { label: 'Manual', value: 'manual' },
] as const

const pdfOrientations = [
    { label: 'Portrait', value: 'portrait' },
    { label: 'Landscape', value: 'landscape' },
]
</script>
