import type { Ref } from 'vue'
import type {
    CartLine,
    Receipt,
    SaleTransaction,
} from '#shared/types/cashier'

interface UseCheckoutOptions {
    cartLines: () => CartLine[]
    cartTotal: () => number
    open: Ref<boolean>
    notes: Ref<string>
}

/**
 * Owns the checkout form state, validation, and sale submission. The modal
 * component only renders the form and forwards the completed receipt.
 */
export function useCheckout({
    cartLines,
    cartTotal,
    open,
    notes,
}: UseCheckoutOptions) {
    const strapi = useStrapi()

    const receiptNumber = ref('')
    const studentIdNumber = ref('')
    const studentName = ref('')
    const purchaseDate = ref(nowLocalDateTime())

    const submitting = ref(false)
    const checkoutError = ref('')
    const fieldErrors = reactive({
        receiptNumber: undefined as string | undefined,
        studentIdNumber: undefined as string | undefined,
        studentName: undefined as string | undefined,
        purchaseDate: undefined as string | undefined,
    })

    function clearFieldErrors() {
        fieldErrors.receiptNumber = undefined
        fieldErrors.studentIdNumber = undefined
        fieldErrors.studentName = undefined
        fieldErrors.purchaseDate = undefined
    }

    function nowLocalDateTime(): string {
        const now = new Date()
        const offset = now.getTimezoneOffset() * 60 * 1000
        return new Date(now.getTime() - offset).toISOString().slice(0, 16)
    }

    function resetForm() {
        receiptNumber.value = ''
        studentIdNumber.value = ''
        studentName.value = ''
        purchaseDate.value = nowLocalDateTime()
        clearFieldErrors()
    }

    watch(open, (isOpen) => {
        if (isOpen) {
            checkoutError.value = ''
            clearFieldErrors()
            if (!purchaseDate.value) {
                purchaseDate.value = nowLocalDateTime()
            }
        }
    })

    function syncCheckoutError() {
        checkoutError.value =
            fieldErrors.receiptNumber ??
            fieldErrors.studentIdNumber ??
            fieldErrors.studentName ??
            fieldErrors.purchaseDate ??
            ''
    }

    watch(receiptNumber, () => {
        if (fieldErrors.receiptNumber) {
            fieldErrors.receiptNumber = undefined
            syncCheckoutError()
        }
    })

    watch(studentIdNumber, () => {
        if (fieldErrors.studentIdNumber) {
            fieldErrors.studentIdNumber = undefined
            syncCheckoutError()
        }
    })

    watch(studentName, () => {
        if (fieldErrors.studentName) {
            fieldErrors.studentName = undefined
            syncCheckoutError()
        }
    })

    watch(purchaseDate, () => {
        if (fieldErrors.purchaseDate) {
            fieldErrors.purchaseDate = undefined
            syncCheckoutError()
        }
    })

    /*
    |--------------------------------------------------------------------------
    | Checkout
    |--------------------------------------------------------------------------
    */

    function lineTotal(line: CartLine): number {
        return (line.item.price ?? 0) * line.qty
    }

    async function submitSale(): Promise<Receipt | null> {
        if (submitting.value) {
            return null
        }

        const lines = cartLines()

        if (lines.length === 0) {
            checkoutError.value = 'Your cart is empty.'
            return null
        }

        const receipt = receiptNumber.value.trim()
        const studentId = studentIdNumber.value.trim()
        const student = studentName.value.trim()
        const purchaseDateTime = purchaseDate.value.trim()

        clearFieldErrors()

        if (!receipt) {
            fieldErrors.receiptNumber = 'Receipt number is required.'
        }

        if (!studentId) {
            fieldErrors.studentIdNumber = 'Student ID number is required.'
        }

        if (!student) {
            fieldErrors.studentName = 'Student name is required.'
        }

        // datetime-local values have no timezone, so Date.parse reads them in
        // the user's local time before converting to the ISO string sent to
        // Strapi.
        const purchaseTimestamp = Date.parse(purchaseDateTime)
        if (!purchaseDateTime || Number.isNaN(purchaseTimestamp)) {
            fieldErrors.purchaseDate =
                'A valid purchase date and time is required.'
        }

        const firstError =
            fieldErrors.receiptNumber ??
            fieldErrors.studentIdNumber ??
            fieldErrors.studentName ??
            fieldErrors.purchaseDate

        if (firstError) {
            checkoutError.value = firstError
            return null
        }

        const purchaseDateValue = new Date(purchaseTimestamp).toISOString()
        const trimmedNotes = notes.value.trim() || undefined

        checkoutError.value = ''
        submitting.value = true

        try {
            const response = await strapi.post<{ data: SaleTransaction }>(
                '/cashier/issue',
                {
                    items: lines.map((line) => ({
                        item: line.item.id,
                        qtyPulled: line.qty,
                    })),
                    notes: trimmedNotes,
                    receiptNumber: receipt,
                    studentIdNumber: studentId,
                    studentName: student,
                    purchaseDate: purchaseDateValue,
                }
            )

            const transaction = response?.data
            const result: Receipt = {
                id: transaction?.id ?? 0,
                total: cartTotal(),
                notes: trimmedNotes,
                receiptNumber: transaction?.receiptNumber ?? receipt,
                studentIdNumber:
                    transaction?.studentIdNumber ?? studentId,
                studentName: transaction?.studentName ?? student,
                purchaseDate:
                    transaction?.purchaseDate ?? purchaseDateValue,
                lines: lines.map((line) => ({
                    itemId: line.item.id,
                    name: line.item.name,
                    qty: line.qty,
                    lineTotal: lineTotal(line),
                })),
            }

            open.value = false
            resetForm()
            return result
        } catch (err) {
            checkoutError.value =
                (err as Error).message ??
                'Failed to complete sale. Please try again.'
            return null
        } finally {
            submitting.value = false
        }
    }

    return {
        receiptNumber,
        studentIdNumber,
        studentName,
        purchaseDate,
        submitting,
        checkoutError,
        fieldErrors,
        submitSale,
    }
}
