import { type AskFormPage } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askForm'
import { type AskFormAnswer, type AskFormAnswers } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormAnswer'
import { AskFormNextKind } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormNext'
import { toStepAnswer } from '@features/bookkeeping/UnifiedAskForm/utils/answers'
import { isPageComplete, isRowComplete } from '@features/bookkeeping/UnifiedAskForm/utils/completion'
import { type AskFormStepValues, type UnifiedAskFormValues } from '@features/bookkeeping/UnifiedAskForm/utils/formValues'
import { getPageNext } from '@features/bookkeeping/UnifiedAskForm/utils/routing'
import { type AskFormStepFields, isSheetStep } from '@features/bookkeeping/UnifiedAskForm/utils/steps'

const toFinishedRowsAnswer = (step: AskFormStepFields, stepValues: AskFormStepValues, transactionIds: ReadonlyArray<string>) => {
  const rows = stepValues.rows.filter(row => isRowComplete(step, row))

  return toStepAnswer(step, { ...stepValues, rows }, transactionIds)
}

/** What a draft can hold: the API keeps per-transaction rows only, and only finished ones. */
export const toTaskDraft = (
  taskId: string,
  pages: ReadonlyArray<AskFormPage>,
  values: UnifiedAskFormValues,
  transactionIds: ReadonlyArray<string>,
): { taskId: string, answers: AskFormAnswers } | null => {
  const answers: Record<string, AskFormAnswer> = {}

  for (const page of pages) {
    for (const step of page.steps.filter(isSheetStep)) {
      const stepValues = values.pages[page.id]?.[step.id]
      const answer = stepValues ? toFinishedRowsAnswer(step, stepValues, transactionIds) : null
      if (answer) answers[step.id] = answer
    }
  }

  if (Object.keys(answers).length === 0) return null

  return { taskId, answers }
}

/** The pages a draft already answers, from the entry page to the first one it leaves unfinished. */
export const getDraftPath = (
  entryPageId: string,
  pagesById: ReadonlyMap<string, AskFormPage>,
  values: UnifiedAskFormValues,
  transactionIds: ReadonlyArray<string>,
) => {
  const path: AskFormPage[] = []
  let page = pagesById.get(entryPageId)

  while (page && !path.includes(page)) {
    path.push(page)
    if (!isPageComplete(page, values, transactionIds)) break

    const next = getPageNext(page, values)
    page = next.kind === AskFormNextKind.Page ? pagesById.get(next.pageId) : undefined
  }

  return path
}
