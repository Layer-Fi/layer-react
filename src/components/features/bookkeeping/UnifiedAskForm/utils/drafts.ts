import { type AskFormPage } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askForm'
import { type AskFormAnswer, type AskFormAnswers } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormAnswer'
import { AskFormNextKind } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormNext'
import { toStepAnswer } from '@features/bookkeeping/UnifiedAskForm/utils/answers'
import { isPageComplete, isRowComplete } from '@features/bookkeeping/UnifiedAskForm/utils/completion'
import { type UnifiedAskFormValues } from '@features/bookkeeping/UnifiedAskForm/utils/formValues'
import { getPageNext } from '@features/bookkeeping/UnifiedAskForm/utils/routing'
import { isSheetStep } from '@features/bookkeeping/UnifiedAskForm/utils/steps'

/** What a draft can hold: the API keeps per-transaction rows only, and only finished ones. */
export const toDraftAnswers = (
  pages: ReadonlyArray<AskFormPage>,
  values: UnifiedAskFormValues,
  transactionIds: ReadonlyArray<string>,
): AskFormAnswers | null => {
  const entries = pages.flatMap(page => page.steps.filter(isSheetStep).flatMap((step): [string, AskFormAnswer][] => {
    const stepValues = values.pages[page.id]?.[step.id]
    if (!stepValues) return []

    const rows = stepValues.rows.filter(row => isRowComplete(step, row))
    const answer = toStepAnswer(step, { ...stepValues, rows }, transactionIds)

    return answer ? [[step.id, answer]] : []
  }))

  return entries.length > 0 ? Object.fromEntries(entries) : null
}

/** The pages a draft already answers, from the entry page to the first one it leaves unfinished. */
export const getDraftPath = (
  entryPageId: string,
  pagesById: ReadonlyMap<string, AskFormPage>,
  values: UnifiedAskFormValues,
  transactionIds: ReadonlyArray<string>,
) => {
  const path: AskFormPage[] = []

  for (let page = pagesById.get(entryPageId); page && !path.includes(page);) {
    path.push(page)
    const next = getPageNext(page, values)
    if (!isPageComplete(page, values, transactionIds) || next.kind !== AskFormNextKind.Page) break
    page = pagesById.get(next.pageId)
  }

  return path
}
