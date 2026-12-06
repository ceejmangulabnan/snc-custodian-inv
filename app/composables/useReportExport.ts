import type { Ref } from 'vue'
import type {
    ReportRange,
    SalesReportDetailRow,
    SalesReportQuery,
    SalesReportResponse,
} from '#shared/types/report'
import {
    formatDateTime,
    formatGeneratedAt,
    toDateInput,
} from '~/utils/report-format'

export type PdfOrientation = 'landscape' | 'portrait'
export type PdfExportMode = 'download' | 'preview'

interface UseReportExportOptions {
    buildQuery: (exportAll?: boolean) => SalesReportQuery
    appliedRange: Ref<ReportRange>
}

/**
 * Handles report downloads and the html2canvas/jsPDF capture workflow. Kept
 * separate from useSalesReport so querying/table state stays focused.
 */
export function useReportExport({
    buildQuery,
    appliedRange,
}: UseReportExportOptions) {
    const strapi = useStrapi()
    const toast = useToast()

    const exportPending = ref(false)
    const pdfRows = ref<SalesReportDetailRow[]>([])
    const pdfPending = ref(false)
    const pdfOrientation = ref<PdfOrientation>('portrait')
    const generatedAt = ref('—')

    function refreshGeneratedAt() {
        generatedAt.value = formatGeneratedAt()
    }

    onMounted(refreshGeneratedAt)

    const pdfUnits = computed(() =>
        pdfRows.value.reduce(
            (sum, row) =>
                sum +
                row.lines.reduce(
                    (lineSum, line) => lineSum + line.qtyPulled,
                    0
                ),
            0
        )
    )
    const pdfTotal = computed(() =>
        pdfRows.value.reduce((sum, row) => sum + (row.total ?? 0), 0)
    )

    function exportFilename(extension: string): string {
        const start = toDateInput(new Date(appliedRange.value.start))
        const end = toDateInput(new Date(appliedRange.value.end))
        return `sales-report-${start}-to-${end}.${extension}`
    }

    async function exportCsv() {
        exportPending.value = true
        try {
            const response = await strapi.get<SalesReportResponse>(
                '/reports/sales',
                { ...buildQuery(true) }
            )
            const rows = response.detail.rows.map((row) => {
                const lines = row.lines
                    .map((line) => `${line.qtyPulled} × ${line.name}`)
                    .join('; ')

                return [
                    row.receiptNumber ?? '',
                    formatDateTime(row.effectiveDate),
                    row.studentName ?? '',
                    row.studentIdNumber ?? '',
                    lines,
                    row.lines.reduce((sum, line) => sum + line.qtyPulled, 0),
                    row.total ?? '',
                    row.notes ?? '',
                ]
            })

            downloadCsv(exportFilename('csv'), [
                'Receipt #',
                'Purchase Date',
                'Student',
                'Student ID',
                'Items',
                'Units',
                'Total',
                'Notes',
            ], rows)

            toast.add({
                title: 'Report exported',
                description: `${rows.length} sale${rows.length === 1 ? '' : 's'} written to CSV.`,
                color: 'success',
            })
        } catch (exportError) {
            toast.add({
                title: 'Could not export report',
                description:
                    (exportError as Error).message || 'Please try again.',
                color: 'error',
            })
        } finally {
            exportPending.value = false
        }
    }

    async function exportPdf(
        element: HTMLElement | null,
        mode: PdfExportMode = 'download'
    ) {
        if (!element) {
            toast.add({
                title: 'Could not generate PDF',
                description: 'The report layout is not ready yet.',
                color: 'error',
            })
            return
        }

        refreshGeneratedAt()

        // Open the tab synchronously so the browser does not block the popup
        // after the async fetch/capture work finishes.
        const previewWindow =
            mode === 'preview' ? window.open('', '_blank') : null
        if (mode === 'preview' && !previewWindow) {
            toast.add({
                title: 'Could not open preview',
                description: 'Allow pop-ups for this site and try again.',
                color: 'error',
            })
            return
        }

        pdfPending.value = true
        try {
            // Like CSV, the PDF includes every sale in the selected range,
            // not just the current detail-table page.
            const response = await strapi.get<SalesReportResponse>(
                '/reports/sales',
                { ...buildQuery(true) }
            )
            pdfRows.value = response.detail.rows
            await nextTick()

            // The report header includes the brand logo; wait for it so the
            // capture never paints a placeholder box.
            await Promise.all(
                Array.from(element.querySelectorAll('img')).map((image) =>
                    image.complete
                        ? Promise.resolve()
                        : new Promise<void>((resolve) => {
                              image.addEventListener('load', () => resolve(), {
                                  once: true,
                              })
                              image.addEventListener('error', () => resolve(), {
                                  once: true,
                              })
                          })
                )
            )

            const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
                import('html2canvas-pro'),
                import('jspdf'),
            ])

            // Cap the capture scale so long reports never exceed canvas limits.
            const scale = Math.min(
                2,
                30_000 / Math.max(element.scrollHeight, 1)
            )
            const canvas = await html2canvas(element, {
                scale,
                backgroundColor: '#ffffff',
                useCORS: true,
                logging: false,
                windowWidth: Math.max(element.scrollWidth, 800),
                windowHeight: element.scrollHeight,
            })

            const pdf = new jsPDF({
                orientation: pdfOrientation.value,
                unit: 'mm',
                format: 'a4',
                compress: true,
            })

            const margin = 8
            const pageWidth = pdf.internal.pageSize.getWidth()
            const pageHeight = pdf.internal.pageSize.getHeight()
            const contentWidth = pageWidth - margin * 2
            const contentHeight = pageHeight - margin * 2
            const fullHeight = (canvas.height * contentWidth) / canvas.width

            let offset = 0
            let pages = 0

            while (offset < fullHeight) {
                const sliceHeight = Math.min(contentHeight, fullHeight - offset)
                const sourceY = Math.round(
                    (offset / fullHeight) * canvas.height
                )
                const sourceHeight = Math.min(
                    canvas.height - sourceY,
                    Math.ceil((sliceHeight / fullHeight) * canvas.height)
                )

                const pageCanvas = document.createElement('canvas')
                pageCanvas.width = canvas.width
                pageCanvas.height = sourceHeight
                const context = pageCanvas.getContext('2d')
                if (!context) {
                    throw new Error('Canvas is not available')
                }

                context.fillStyle = '#ffffff'
                context.fillRect(0, 0, pageCanvas.width, pageCanvas.height)
                context.drawImage(
                    canvas,
                    0,
                    sourceY,
                    canvas.width,
                    sourceHeight,
                    0,
                    0,
                    canvas.width,
                    sourceHeight
                )

                if (pages > 0) {
                    pdf.addPage()
                }

                pdf.addImage(
                    pageCanvas.toDataURL('image/jpeg', 0.92),
                    'JPEG',
                    margin,
                    margin,
                    contentWidth,
                    sliceHeight,
                    undefined,
                    'FAST'
                )

                offset += sliceHeight
                pages += 1
            }

            if (previewWindow) {
                const url = URL.createObjectURL(pdf.output('blob'))
                previewWindow.location.href = url
                previewWindow.focus()
                window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
            } else {
                pdf.save(exportFilename('pdf'))
            }

            toast.add({
                title: previewWindow ? 'PDF preview opened' : 'PDF generated',
                description: `${pages} page${pages === 1 ? '' : 's'} ${previewWindow ? 'ready' : 'saved'}.`,
                color: 'success',
            })
        } catch (pdfError) {
            previewWindow?.close()
            toast.add({
                title: 'Could not generate PDF',
                description:
                    (pdfError as Error).message || 'Please try again.',
                color: 'error',
            })
        } finally {
            pdfPending.value = false
        }
    }

    return {
        exportPending,
        pdfRows,
        pdfPending,
        pdfOrientation,
        generatedAt,
        pdfUnits,
        pdfTotal,
        exportCsv,
        exportPdf,
    }
}
