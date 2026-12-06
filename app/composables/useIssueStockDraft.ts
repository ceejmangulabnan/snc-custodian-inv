import type { Ref } from 'vue'
import type { DepartmentTransactionType } from '~/composables/useIssueStock'

interface IssueStockDraftState {
    isOpen: () => boolean
    issueCart: Ref<Record<number, number>>
    issueCartOrder: Ref<number[]>
    issueNotes: Ref<string>
    issueType: Ref<DepartmentTransactionType>
    issueDepartmentName: Ref<string>
    issueBorrowerName: Ref<string>
    issueReturnDate: Ref<string>
}

const DRAFT_KEY = 'snc_issue_stock_draft'
const DRAFT_TTL_MS = 24 * 60 * 60 * 1000

/**
 * Persists the issue-stock cart and details to localStorage, and restores a
 * draft that is less than a day old when the modal reopens.
 */
export function useIssueStockDraft({
    isOpen,
    issueCart,
    issueCartOrder,
    issueNotes,
    issueType,
    issueDepartmentName,
    issueBorrowerName,
    issueReturnDate,
}: IssueStockDraftState) {
    function saveDraft() {
        const data = {
            cart: issueCart.value,
            cartOrder: issueCartOrder.value,
            notes: issueNotes.value,
            type: issueType.value,
            departmentName: issueDepartmentName.value,
            borrowerName: issueBorrowerName.value,
            returnDate: issueReturnDate.value,
            savedAt: Date.now(),
        }
        localStorage.setItem(DRAFT_KEY, JSON.stringify(data))
    }

    function loadDraft(): boolean {
        try {
            const raw = localStorage.getItem(DRAFT_KEY)
            if (!raw) return false
            const data = JSON.parse(raw) as {
                cart: Record<number, number>
                cartOrder: number[]
                notes: string
                type?: DepartmentTransactionType
                departmentName?: string
                borrowerName?: string
                returnDate?: string
                savedAt: number
            }
            if (Date.now() - data.savedAt > DRAFT_TTL_MS) {
                localStorage.removeItem(DRAFT_KEY)
                return false
            }
            if (Object.keys(data.cart).length === 0) return false
            issueCart.value = data.cart
            issueCartOrder.value = data.cartOrder
            issueNotes.value = data.notes ?? ''
            issueType.value = data.type ?? 'DEPARTMENT_SUPPLY'
            issueDepartmentName.value = data.departmentName ?? ''
            issueBorrowerName.value = data.borrowerName ?? ''
            issueReturnDate.value = data.returnDate ?? ''
            return true
        } catch {
            localStorage.removeItem(DRAFT_KEY)
            return false
        }
    }

    function clearDraft() {
        localStorage.removeItem(DRAFT_KEY)
    }

    watch(
        [
            issueCart,
            issueCartOrder,
            issueNotes,
            issueType,
            issueDepartmentName,
            issueBorrowerName,
            issueReturnDate,
        ],
        () => {
            if (!isOpen()) return
            if (issueCartOrder.value.length === 0) {
                clearDraft()
                return
            }
            saveDraft()
        },
        { deep: true }
    )

    return {
        loadDraft,
        clearDraft,
    }
}
