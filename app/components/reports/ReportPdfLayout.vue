<template>
    <!-- Off-screen, fixed-width layout captured by html2canvas-pro -->
    <div
        ref="root"
        aria-hidden="true"
        class="pointer-events-none"
        :style="{
            position: 'fixed',
            left: '-10000px',
            top: '0',
            zIndex: -1,
            width: pdfOrientation === 'portrait' ? '794px' : '1123px',
            padding: '32px',
            background: '#ffffff',
            color: '#1f2937',
            fontFamily: 'Arial, Helvetica, sans-serif',
        }"
    >
        <div
            style="
                display: flex;
                align-items: flex-start;
                justify-content: space-between;
                border-bottom: 2px solid #142b47;
                padding-bottom: 14px;
            "
        >
            <div>
                <div style="display: flex; align-items: center; gap: 10px">
                    <img
                        src="/logo.png"
                        alt=""
                        style="
                            width: 36px;
                            height: 36px;
                            object-fit: contain;
                        "
                    />
                    <div>
                        <div
                            style="
                                font-size: 11px;
                                font-weight: 700;
                                letter-spacing: 0.12em;
                                color: #142b47;
                            "
                        >
                            SNC CUSTODIAN SYSTEM
                        </div>
                        <div
                            style="
                                font-size: 10px;
                                color: #6b7280;
                                margin-top: 2px;
                            "
                        >
                            School Property &amp; Inventory
                        </div>
                    </div>
                </div>
                <div
                    style="
                        font-size: 20px;
                        font-weight: 700;
                        color: #142b47;
                        margin-top: 10px;
                    "
                >
                    Custodian Sales Report
                </div>
            </div>

            <div
                style="
                    display: grid;
                    grid-template-columns: auto auto;
                    gap: 4px 16px;
                    font-size: 9px;
                    color: #374151;
                "
            >
                <div style="color: #6b7280; text-transform: uppercase">
                    Report ID
                </div>
                <div style="font-weight: 700; color: #142b47">
                    {{ reportId }}
                </div>
                <div style="color: #6b7280; text-transform: uppercase">
                    Generated
                </div>
                <div>{{ generatedAt }}</div>
                <div style="color: #6b7280; text-transform: uppercase">
                    Period
                </div>
                <div style="font-weight: 700">{{ appliedRange.label }}</div>
                <div style="color: #6b7280; text-transform: uppercase">
                    Prepared By
                </div>
                <div
                    style="
                        border-bottom: 1px solid #6b7280;
                        min-width: 90px;
                    "
                >
                    &nbsp;
                </div>
            </div>
        </div>

        <div style="display: flex; gap: 8px; margin-top: 18px">
            <div
                v-for="stat in stats"
                :key="`pdf-stat-${stat.label}`"
                style="
                    flex: 1;
                    border: 1px solid #cbd5e1;
                    background: #f8fafc;
                    padding: 8px 10px;
                "
            >
                <div
                    style="
                        font-size: 8px;
                        color: #6b7280;
                        text-transform: uppercase;
                        letter-spacing: 0.05em;
                    "
                >
                    {{ stat.label }}
                </div>
                <div
                    style="
                        font-size: 15px;
                        font-weight: 700;
                        color: #142b47;
                        margin-top: 4px;
                        font-variant-numeric: tabular-nums;
                    "
                >
                    {{ stat.value }}
                </div>
                <div
                    v-if="stat.subtitle"
                    style="font-size: 8px; color: #6b7280; margin-top: 2px"
                >
                    {{ stat.subtitle }}
                </div>
            </div>
        </div>

        <h2
            style="
                font-size: 12px;
                font-weight: 700;
                color: #142b47;
                margin: 20px 0 6px;
            "
        >
            Sale Details
        </h2>
        <table style="width: 100%; border-collapse: collapse; font-size: 9px">
            <thead>
                <tr
                    style="
                        border-bottom: 2px solid #142b47;
                        text-align: left;
                    "
                >
                    <th style="padding: 5px 6px 5px 0">Receipt #</th>
                    <th style="padding: 5px 6px">Date</th>
                    <th style="padding: 5px 6px">Student</th>
                    <th style="padding: 5px 6px">Items</th>
                    <th style="padding: 5px 6px; text-align: right">Units</th>
                    <th style="padding: 5px 6px; text-align: right">Total</th>
                    <th style="padding: 5px 0; width: 90px">Notes</th>
                </tr>
            </thead>
            <tbody>
                <tr
                    v-for="row in pdfRows"
                    :key="`pdf-row-${row.documentId}`"
                    style="border-bottom: 1px solid #d1d5db"
                >
                    <td
                        style="
                            padding: 5px 6px 5px 0;
                            white-space: nowrap;
                            font-variant-numeric: tabular-nums;
                        "
                    >
                        {{ row.receiptNumber || '—' }}
                    </td>
                    <td style="padding: 5px 6px; white-space: nowrap">
                        {{ formatDateTime(row.effectiveDate) }}
                    </td>
                    <td style="padding: 5px 6px">
                        {{ row.studentName || row.studentIdNumber || '—' }}
                    </td>
                    <td style="padding: 5px 6px; word-break: break-word">
                        {{ itemBreakdown(row) }}
                    </td>
                    <td
                        style="
                            padding: 5px 6px;
                            text-align: right;
                            white-space: nowrap;
                            font-variant-numeric: tabular-nums;
                        "
                    >
                        {{
                            row.lines.reduce(
                                (sum, line) => sum + line.qtyPulled,
                                0
                            )
                        }}
                    </td>
                    <td
                        style="
                            padding: 5px 6px;
                            text-align: right;
                            white-space: nowrap;
                            font-variant-numeric: tabular-nums;
                        "
                    >
                        {{ formatMoney(row.total) }}
                    </td>
                    <td
                        style="
                            padding: 5px 0;
                            max-width: 90px;
                            overflow: hidden;
                            text-overflow: ellipsis;
                            white-space: nowrap;
                        "
                    >
                        {{ row.notes || '—' }}
                    </td>
                </tr>
                <tr v-if="!pdfRows.length">
                    <td colspan="7" style="padding: 8px 0; color: #6b7280">
                        No completed sales in this period.
                    </td>
                </tr>
            </tbody>
            <tfoot>
                <tr style="border-top: 2px solid #142b47">
                    <td
                        colspan="4"
                        style="
                            padding: 6px 6px 6px 0;
                            font-size: 8px;
                            font-weight: 700;
                            text-transform: uppercase;
                            color: #142b47;
                        "
                    >
                        Report total
                    </td>
                    <td
                        style="
                            padding: 6px;
                            text-align: right;
                            font-weight: 700;
                            font-variant-numeric: tabular-nums;
                        "
                    >
                        {{ pdfUnits }}
                    </td>
                    <td
                        style="
                            padding: 6px 6px 6px 0;
                            text-align: right;
                            font-weight: 700;
                            white-space: nowrap;
                            color: #142b47;
                            font-variant-numeric: tabular-nums;
                        "
                    >
                        {{ formatMoney(pdfTotal) }}
                    </td>
                    <td style="padding: 6px 0" />
                </tr>
            </tfoot>
        </table>

        <div
            style="
                border-top: 2px solid #142b47;
                margin-top: 20px;
                padding-top: 12px;
            "
        >
            <p style="font-size: 9px; line-height: 1.5; color: #374151">
                <strong style="color: #142b47"
                    >CUSTODIAN CERTIFICATION.</strong
                >
                This is to certify that the entries in this Custodian Sales
                Report were recorded from completed sales for the stated
                reporting period and reflect the inventory items, quantities,
                and amounts on file with the Property Custodian.
            </p>
            <div style="display: flex; gap: 24px; margin-top: 28px">
                <div style="flex: 1">
                    <div
                        style="
                            height: 24px;
                            border-bottom: 1px solid #6b7280;
                        "
                    />
                    <div style="font-size: 8px; margin-top: 4px">
                        Prepared by: Property Custodian
                    </div>
                </div>
                <div style="flex: 1">
                    <div
                        style="
                            height: 24px;
                            border-bottom: 1px solid #6b7280;
                        "
                    />
                    <div style="font-size: 8px; margin-top: 4px">
                        Verified by: Finance / Administrator
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import type {
    ReportRange,
    SalesReportDetailRow,
    SalesReportStat,
} from '#shared/types/report'
import type { PdfOrientation } from '~/composables/useReportExport'
import {
    formatDateTime,
    formatMoney,
    itemBreakdown,
} from '~/utils/report-format'

defineProps<{
    pdfRows: SalesReportDetailRow[]
    stats: SalesReportStat[]
    reportId: string
    generatedAt: string
    appliedRange: ReportRange
    pdfOrientation: PdfOrientation
    pdfUnits: number
    pdfTotal: number
}>()

const root = ref<HTMLElement | null>(null)

defineExpose({ root })
</script>
