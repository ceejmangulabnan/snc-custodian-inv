<template>
    <div>
        <div class="mx-auto max-w-[1200px] space-y-6">
            <ReportToolbar
                v-model:period-mode="periodMode"
                v-model:month="month"
                v-model:year="year"
                v-model:manual-start="manualStart"
                v-model:manual-end="manualEnd"
                v-model:pdf-orientation="pdfOrientation"
                :year-options="yearOptions"
                :applied-range="appliedRange"
                :period-dirty="periodDirty"
                :invalid-range="invalidRange"
                :pending="pending"
                :export-pending="exportPending"
                :pdf-pending="pdfPending"
                @apply="applyPeriod"
                @refresh="refresh()"
                @export-csv="exportCsv"
                @preview-pdf="onPreviewReport"
                @export-pdf="onExportPdf"
            />

            <!-- Fetch error -->
            <UAlert
                v-if="fetchError"
                color="error"
                variant="soft"
                icon="i-lucide-triangle-alert"
                title="Could not load sales report"
                :description="fetchError"
                :actions="[
                    {
                        label: 'Retry',
                        icon: 'i-lucide-refresh-cw',
                        color: 'error',
                        variant: 'outline',
                        onClick: () => refresh(),
                    },
                ]"
            />

            <div
                v-else-if="pending && !report"
                class="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
            >
                <UIcon
                    name="i-lucide-loader-circle"
                    class="mr-2 size-5 animate-spin"
                />
                Building report…
            </div>

            <ReportScreen
                v-else-if="report"
                v-model:search="search"
                v-model:sorting="sorting"
                v-model:pagination="pagination"
                v-model:page="page"
                v-model:page-size="pageSize"
                :report="report"
                :stats="stats"
                :report-id="reportId"
                :generated-at="generatedAt"
                :applied-range="appliedRange"
                :detail-columns="detailColumns"
                :visible-units="visibleUnits"
                :visible-total="visibleTotal"
                :page-size-options="pageSizeOptions"
                :pending="pending"
            />
        </div>

        <ReportPdfLayout
            v-if="report"
            ref="pdfLayout"
            :pdf-rows="pdfRows"
            :stats="stats"
            :report-id="reportId"
            :generated-at="generatedAt"
            :applied-range="appliedRange"
            :pdf-orientation="pdfOrientation"
            :pdf-units="pdfUnits"
            :pdf-total="pdfTotal"
        />
    </div>
</template>

<script setup lang="ts">
import ReportToolbar from '~/components/reports/ReportToolbar.vue'
import ReportScreen from '~/components/reports/ReportScreen.vue'
import ReportPdfLayout from '~/components/reports/ReportPdfLayout.vue'

const {
    periodMode,
    month,
    year,
    yearOptions,
    manualStart,
    manualEnd,
    appliedRange,
    periodDirty,
    invalidRange,
    search,
    sorting,
    pagination,
    page,
    pageSize,
    pageSizeOptions,
    report,
    fetchError,
    pending,
    stats,
    reportId,
    detailColumns,
    visibleUnits,
    visibleTotal,
    buildQuery,
    applyPeriod,
    refresh,
} = useSalesReport()

const {
    exportPending,
    pdfRows,
    pdfPending,
    pdfOrientation,
    generatedAt,
    pdfUnits,
    pdfTotal,
    exportCsv,
    exportPdf,
} = useReportExport({ buildQuery, appliedRange })

const pdfLayout = ref<InstanceType<typeof ReportPdfLayout> | null>(null)

async function onExportPdf() {
    await exportPdf(pdfLayout.value?.root ?? null)
}

async function onPreviewReport() {
    await exportPdf(pdfLayout.value?.root ?? null, 'preview')
}
</script>
