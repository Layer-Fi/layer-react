import { type AskFormPage } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askForm'
import { type AskFormDraft } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormDraft'
import { AskFormNextKind } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormNext'
import { AskFormStepType } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormStep'
import { toAnswers } from '@features/bookkeeping/UnifiedAskForm/utils/answers'
import { isPageComplete } from '@features/bookkeeping/UnifiedAskForm/utils/completion'
import { type UnifiedAskFormValues } from '@features/bookkeeping/UnifiedAskForm/utils/formValues'
import { getPageNext } from '@features/bookkeeping/UnifiedAskForm/utils/routing'

/** Everything answered so far, with the pages visited. An ACTION step only counts as done on the submitted path. */
export const toTaskDraft = (
  taskId: string,
  pages: ReadonlyArray<AskFormPage>,
  values: UnifiedAskFormValues,
  transactionIds: ReadonlyArray<string>,
  pageHistory: ReadonlyArray<string>,
): AskFormDraft & { taskId: string } => {
  const answerablePages = pages.map(page => ({ ...page, steps: page.steps.filter(({ type }) => type !== AskFormStepType.Action) }))

  return { taskId, answers: toAnswers(answerablePages, values, transactionIds), pageHistory }
}

/**
 * The pages a draft reopens on: its saved path while every page on it is still in the form and finished up to the
 * last, otherwise the pages from the entry page to the first one the answers leave unfinished.
 */
export const getDraftPath = (
  entryPageId: string,
  pagesById: ReadonlyMap<string, AskFormPage>,
  values: UnifiedAskFormValues,
  transactionIds: ReadonlyArray<string>,
  pageHistory: ReadonlyArray<string>,
) => {
  const savedPath = pageHistory.flatMap((pageId) => {
    const page = pagesById.get(pageId)
    return page ? [page] : []
  })
  const isSavedPathResumable = savedPath.length === pageHistory.length
    && savedPath[0]?.id === entryPageId
    && savedPath.slice(0, -1).every(page => isPageComplete(page, values, transactionIds))

  if (isSavedPathResumable) return savedPath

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
